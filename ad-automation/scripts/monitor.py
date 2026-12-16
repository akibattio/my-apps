#!/usr/bin/env python3
"""広告運用 監視チェック（読み取りのみ・媒体へは一切書き込まない・CLAUDE.md §0）。

console/data.json（毎朝の取得結果）を各アカウントの基準(CLAUDE.md §2 / benchmarks)と
照合し、しきい値抵触をアラートとして集約する。出力先:
  1) logs/monitor.log        … 追記ログ
  2) console/data.json.alerts … コンソール表示用に反映
  3) 通知(任意)              … Google Chat / メール / Slack（環境変数で選択）

通知は「送信先が設定され、かつ --send 指定時」のみ実際に送る（既定はドライラン）。
自動変更・書き込みはしない。各アラートは「事実＋重要度＋承認レベル」を持つ。

使い方:
  python3 scripts/monitor.py            # 判定＋ログ＋console反映（送信なし＝ドライラン）
  python3 scripts/monitor.py --send     # 上記＋通知先へ送信（通知先が設定済みのとき）

通知先（.env・いずれか）:
  NOTIFY_CHANNEL = googlechat | email | slack | none(既定)
  googlechat: GOOGLE_CHAT_WEBHOOK_URL
  ※2026-07-30: GitHub Secret に GOOGLE_CHAT_WEBHOOK_URL 登録済み。CIの朝8:30/手動/push実行時にChatへ通知。
  slack:      SLACK_WEBHOOK_URL
  email:      SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, ALERT_FROM, ALERT_TO
"""
from __future__ import annotations
import os, re, sys, json, ssl, smtplib, statistics, urllib.request
from email.mime.text import MIMEText
from datetime import datetime, timezone, timedelta
from pathlib import Path
from adops_log import detail, err  # noqa: E402  記録に取引先の情報を出さない（adops_log.py）
import miss_rules as _mr  # noqa: E402  ミス・停止の見張り（#19）と CV ペース・配信終了日・検索語句（#9）

JST = timezone(timedelta(hours=9))
PROJ = Path(__file__).resolve().parent.parent
SEV_ORDER = {"critical": 0, "warn": 1, "info": 2}
SEV_JP = {"critical": "重度", "warn": "悪化", "info": "注意"}


def load_env(path=PROJ / ".env"):
    if not path.exists():
        return
    for ln in path.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^([A-Z0-9_]+)=(.*)$", ln.strip())
        if m and m.group(1) not in os.environ:
            os.environ[m.group(1)] = m.group(2).strip()


def check_account(a: dict) -> list[dict]:
    """1アカウントを基準照合してアラート配列を返す。"""
    b = a.get("bench") or {}
    out = []
    spend = a.get("spend") or 0
    cv = a.get("cv") or 0
    cpa = a.get("cpa") or 0
    ctr = a.get("ctr")
    roas = a.get("roas")
    tgt = b.get("targetCpa")
    warn_pct = b.get("cpaWarnPct", 0.20)
    sev_pct = b.get("cpaSeverePct", 0.50)
    daily = a.get("dailyBudget") or 0

    def add(sev, kind, fact, approve):
        out.append({"client": a.get("client"), "media": a.get("media"),
                    "severity": sev, "kind": kind, "fact": fact, "approve": approve})

    # 1) 無駄消化：CV0 で消化あり（日予算×3 を消化基準に）
    if cv == 0 and spend > 0:
        heavy = daily > 0 and spend > daily * 3
        add("critical" if heavy else "warn", "無駄消化",
            f"直近30日 CV0 で ¥{spend:,} 消化" + (f"（日予算×3=¥{daily*3:,}超）" if heavy else ""),
            "上長（計測確認・配信見直し）")

    # 2) CPA悪化（目標設定アカウントのみ）
    if tgt and cv > 0 and cpa:
        if cpa >= tgt * (1 + sev_pct):
            add("critical", "CPA重度悪化", f"CPA ¥{cpa:,}（目標¥{tgt:,}・+{round((cpa/tgt-1)*100)}%）", "上長（停止候補/入札）")
        elif cpa >= tgt * (1 + warn_pct):
            add("warn", "CPA悪化", f"CPA ¥{cpa:,}（目標¥{tgt:,}・+{round((cpa/tgt-1)*100)}%）", "担当（予算/入札調整）")

    # 3) ROAS悪化（目標設定時）
    if b.get("targetRoas") and roas is not None and roas < b["targetRoas"] * 0.8:
        add("warn", "ROAS悪化", f"ROAS {roas}（目標{b['targetRoas']}・-20%超）", "担当（配信/クリエイティブ見直し）")

    # 4) CTR低下（基準設定時）
    if b.get("ctrMin") and ctr is not None and ctr > 0 and ctr < b["ctrMin"]:
        add("info", "CTR低下", f"CTR {ctr}%（基準{b['ctrMin']}%未満）", "担当（クリエイティブ差替検討）")

    # 4b) CPC上限超過（クリック単価が目標上限を超える）
    cpc7 = (a.get("metrics") or {}).get("d7", {}).get("cpc")
    if b.get("cpcMax") and cpc7:
        if cpc7 > b["cpcMax"] * 1.3:
            add("warn", "CPC上限超過", f"CPC ¥{cpc7:,}（上限¥{b['cpcMax']:,}・+{round((cpc7 / b['cpcMax'] - 1) * 100)}%）", "担当（入札/KW見直し）")
        elif cpc7 > b["cpcMax"]:
            add("info", "CPC上限超え", f"CPC ¥{cpc7:,}（上限¥{b['cpcMax']:,}・+{round((cpc7 / b['cpcMax'] - 1) * 100)}%）", "担当（入札/KW確認）")

    # 5) 予算ペース逸脱（日予算がある場合の目安）
    if daily > 0:
        expected = daily * 30
        if spend < expected * b.get("pacingLow", 0.7):
            add("info", "消化ペース低", f"直近30日 ¥{spend:,}（想定¥{expected:,}の{round(spend/expected*100)}%）", "担当（配信状況確認）")
        elif spend > expected * b.get("pacingHigh", 1.1):
            add("info", "消化ペース高", f"直近30日 ¥{spend:,}（想定¥{expected:,}の{round(spend/expected*100)}%）", "担当（予算/入札確認）")

    # 6) トークン失効接近（Meta System User 60日）
    td = a.get("tokenDays")
    if isinstance(td, (int, float)) and td <= 14:
        add("warn", "トークン失効接近", f"残り{int(td)}日（Meta System User）", "接続担当（無期限トークンへ）")

    return out


def _median(xs):
    xs = [x for x in xs if x is not None]
    return statistics.median(xs) if xs else 0


def daily_checks(acct: dict, today, cadence=None) -> list[dict]:
    """日次時系列(data/daily.json)から急変を検知。クレーム直結＝インプ急停止・消化大幅増減、
    改善＝CPC高騰。当日は部分データのため除外し、完全日(昨日まで)で判定。過去35日を0埋め再構築。"""
    out = []
    days = acct.get("days") or []
    if len(days) < 10:  # データ不足/学習期間は対象外（早すぎる判定を避ける）
        return out
    bydate = {d["date"]: d for d in days}
    # 評価の基準日は「暦の昨日」ではなく「データの最新日」に合わせる（取得TZ差/遅延で暦とデータがズレるため）。
    # 最新データ日は当日＝部分データの可能性が高いので除外し、その前日を最新完全日(y)とする。
    latest = datetime.fromisoformat(sorted(bydate.keys())[-1]).date()
    end = latest - timedelta(days=1)   # 最新完全日
    cal = []
    for i in range(34, -1, -1):
        ds = (end - timedelta(days=i)).isoformat()
        d = bydate.get(ds)
        cal.append({"date": ds, "imp": (d["imp"] if d else 0), "clk": (d["clk"] if d else 0), "cost": (d["cost"] if d else 0)})
    y = cal[-1]                       # 最新完全日（部分データの当日は除外済み）

    def _is_wend(ds):
        return datetime.fromisoformat(ds).weekday() >= 5   # 土(5)・日(6)
    ywend = _is_wend(y["date"])
    # 基準は「同じ曜日区分(平日/土日)」の直近28日中央値 → 土日非配信クライアントでも誤検知しない
    sametype = [d for d in cal[-29:-1] if _is_wend(d["date"]) == ywend]
    imp_base = _median([d["imp"] for d in sametype])
    cost_base = _median([d["cost"] for d in sametype])
    active7 = sum(1 for d in cal[-8:-1] if d["imp"] > 0)
    active_days = sum(1 for d in cal if d["cost"] > 0)
    if cadence is None:
        cadence = "weekly" if active_days >= 21 else "daily"
    client, media = acct.get("client"), acct.get("media")

    def add(sev, kind, fact, approve):
        out.append({"client": client, "media": media, "severity": sev, "kind": kind, "fact": fact, "approve": approve})

    # ① インプ急停止（クレーム直結・頻度に関わらず毎日）
    #    直近まで配信ありで昨日が激減。長期停止アカ(直近7日ほぼ0)は"新規停止"でないので除外。
    if imp_base >= 100 and active7 >= 5 and y["imp"] < imp_base * 0.2:
        pct = round(y["imp"] / imp_base * 100) if imp_base else 0
        add("critical", "インプ急停止",
            f"{y['date']} 表示{y['imp']:,}（同曜日の中央値{int(imp_base):,}の{pct}%）",
            "接続/配信担当へ即確認（意図的停止でないか）")

    # ② 消化 大幅増減（クレーム直結）— 安定=週次(月曜/前週比±30%)、日次=前日中央値比±50%
    if cadence == "daily":
        if cost_base >= 1000 and y["cost"] == 0:
            add("critical", "消化急減", f"{y['date']} 消化¥0（同曜日の中央値¥{int(cost_base):,}）", "担当（配信停止を確認）")
        elif cost_base >= 1000:
            dev = y["cost"] / cost_base - 1
            if abs(dev) >= 0.5:
                add("critical", "消化" + ("急増" if dev > 0 else "急減"),
                    f"{y['date']} ¥{y['cost']:,}（同曜日中央値¥{int(cost_base):,}比 {'+' if dev > 0 else ''}{round(dev * 100)}%）",
                    "担当（予算/配信を確認）")
    elif end.weekday() == 6:  # weekly は「最新完全日=日曜」＝週明けに前週比
        this7 = sum(d["cost"] for d in cal[-7:])
        prev7 = sum(d["cost"] for d in cal[-14:-7])
        if prev7 >= 7000:
            dev = this7 / prev7 - 1
            if abs(dev) >= 0.3:
                add("critical", "消化" + ("増" if dev > 0 else "減") + "(週次)",
                    f"直近7日¥{this7:,}（前週¥{prev7:,}比 {'+' if dev > 0 else ''}{round(dev * 100)}%）",
                    "担当（予算/配信を確認）")

    # ③ CPC高騰（改善・頻度準拠：日次は毎日／週次は最新完全日が日曜）
    if cadence == "daily" or end.weekday() == 6:
        clk7 = sum(d["clk"] for d in cal[-7:]); cost7 = sum(d["cost"] for d in cal[-7:])
        clkB = sum(d["clk"] for d in cal[-21:-7]); costB = sum(d["cost"] for d in cal[-21:-7])
        if clk7 >= 20 and clkB >= 20 and costB > 0:
            cpc7 = cost7 / clk7; cpcB = costB / clkB
            if cpcB > 0 and cpc7 / cpcB - 1 >= 0.4:
                add("warn", "CPC高騰",
                    f"直近7日CPC¥{round(cpc7):,}（前14日¥{round(cpcB):,}比 +{round((cpc7 / cpcB - 1) * 100)}%）",
                    "担当（入札/KW見直し）")
    return out


def search_check(a: dict, cadence, today) -> list[dict]:
    """Google検索の診断(data/search_diag.json)：IS大幅低下・不要検索クエリ。改善・頻度準拠。"""
    out = []
    if not (cadence == "daily" or today.weekday() == 0):
        return out
    client = a.get("client")

    def add(sev, kind, fact, approve):
        out.append({"client": client, "media": "google", "severity": sev, "kind": kind, "fact": fact, "approve": approve})

    is7, isp = a.get("is7"), a.get("isPrev7")
    if is7 is not None and isp is not None and (isp - is7) >= 15:
        add("warn", "IS大幅低下", f"検索IS {isp}%→{is7}%（{round(is7 - isp)}pt）", "担当（予算/入札/競合を確認）")
    w = a.get("waste") or []
    if w and a.get("wasteTotal", 0) >= 10000:
        top = max(w, key=lambda x: x["cost"])
        add("info", "不要検索クエリ",
            f"CV0×費用超 {len(w)}件・計¥{a['wasteTotal']:,}（最大「{top['text']}」¥{top['cost']:,}）",
            "担当（除外KW追加を検討）")
    return out


MEDIA_JP = {"google": "Google", "meta": "Meta",
            "yahoo_search": "Yahoo!検索", "yahoo_display": "Yahoo!ディスプレイ", "microsoft": "Microsoft"}


def build_message(alerts: list[dict], period: str, generated: str, n_proposals: int = 0) -> str:
    # 数値の変化の注意(warn)は出さない（要対応=critical・提案=info のみ。コンソール表示と統一）。
    # ミス・停止（#19）は注意も出す（予算で制限・配信終了日など、見落とすと止まる物）。ミス・停止を先に並べる
    alerts = [x for x in alerts if x["severity"] != "warn" or _mr.group_of(x["kind"]) == "miss"]
    crit = [x for x in alerts if x["severity"] == "critical"]
    info = [x for x in alerts if x["severity"] == "info"]
    # 承認待ちの提案リマインド（滞留の抜け漏れ防止＝運用の制度化）
    prop_line = f"\n📋 承認待ちの提案 {n_proposals}件 — コンソールで承認/却下を" if n_proposals else ""
    head = f"🔔 広告運用アラート  {generated}\n対象:{period}"
    if not alerts:
        return head + "\n\n✅ 要対応なし（全アカウント基準内）" + prop_line

    def worst(items):
        return min(SEV_ORDER.get(i["severity"], 3) for i in items)

    def blocks_of(items_all):
        # クライアントごとにまとめる。クライアントは「最悪重要度→件数」で並べる
        by_client = {}
        for x in items_all:
            by_client.setdefault(x["client"], []).append(x)
        blocks = []
        for client in sorted(by_client, key=lambda c: (worst(by_client[c]), -len(by_client[c]))):
            items = sorted(by_client[client], key=lambda y: SEV_ORDER.get(y["severity"], 3))
            lines = [f"■ {client}"]
            for x in items:
                icon = "🔴" if x["severity"] == "critical" else "🟡" if x["severity"] == "warn" else "🟢"
                media = MEDIA_JP.get(x["media"], x["media"])
                lines.append(f"　{icon} {x['kind']}（{media}）")
                lines.append(f"　　{x['fact']}")
                if x.get("note"):
                    lines.append(f"　　📝 {x['note']}")
                if x.get("approve"):
                    lines.append(f"　　→ 対応: {x['approve']}")
            blocks.append("\n".join(lines))
        return blocks

    miss = [x for x in alerts if _mr.group_of(x["kind"]) == "miss"]
    perf = [x for x in alerts if _mr.group_of(x["kind"]) != "miss"]
    parts = []
    if miss:
        parts.append(f"━━ ミス・停止（先に確認）{len(miss)}件 ━━\n\n" + "\n\n".join(blocks_of(miss)))
    if perf:
        parts.append(f"━━ 数値の変化 {len(perf)}件 ━━\n\n" + "\n\n".join(blocks_of(perf)))
    return (f"{head}\n要対応 {len(crit)} ・ 提案 {len(info)}{prop_line}\n\n"
            + "\n\n".join(parts)
            + "\n\n※すべて下書き（未適用）。適用は承認後のみ。")


def notify(msg: str) -> str:
    ch = os.environ.get("NOTIFY_CHANNEL", "none").strip().lower()
    if ch in ("none", ""):
        return "通知先未設定（送信スキップ）"
    try:
        if ch == "googlechat":
            url = os.environ.get("GOOGLE_CHAT_WEBHOOK_URL", "").strip()
            if not url:
                return "Google Chat の Webhook 未設定（.env の GOOGLE_CHAT_WEBHOOK_URL・送信スキップ）"
            req = urllib.request.Request(url, data=json.dumps({"text": msg}).encode("utf-8"),
                                         headers={"Content-Type": "application/json"})
            urllib.request.urlopen(req, timeout=20)
            return "Google Chat へ送信"
        if ch == "slack":
            url = os.environ["SLACK_WEBHOOK_URL"].strip()
            req = urllib.request.Request(url, data=json.dumps({"text": msg}).encode("utf-8"),
                                         headers={"Content-Type": "application/json"})
            urllib.request.urlopen(req, timeout=20)
            return "Slack へ送信"
        if ch == "email":
            mm = MIMEText(msg, "plain", "utf-8")
            mm["Subject"] = "【広告運用】監視アラート"
            mm["From"] = os.environ["ALERT_FROM"].strip()
            mm["To"] = os.environ["ALERT_TO"].strip()
            host = os.environ["SMTP_HOST"].strip(); port = int(os.environ.get("SMTP_PORT", "587"))
            with smtplib.SMTP(host, port, timeout=30) as s:
                s.starttls(context=ssl.create_default_context())
                s.login(os.environ["SMTP_USER"].strip(), os.environ["SMTP_PASS"].strip())
                s.send_message(mm)
            return "メール送信"
        return f"未知の通知先: {ch}"
    except Exception as e:
        return f"送信失敗（{ch}）: {err(e)}"


# ---- アラートを減らす決まり（2026-11-25 秋葉さん判断：C＋D）----
# C：小さい口座・止まっている口座・始めたばかりの口座では、成果のアラートを出さない（接続・口座の異常は出す）。
#    少額の基準は直近30日の費用（既定 1万円・環境変数 ADOPS_ALERT_MIN_SPEND で変えられる）。
#    停止中＝直近7日の費用も表示も0。始めたばかり＝最初に費用が出た日から14日以内（日次の範囲内で判定）。
# D：運用者が画面で「7日・30日止める／悪化したらまた出す」にしたアラートは、Chat の通知から外す
#    （画面はコンソールが同じ決まりで隠す。決まりを変えるときは ad_ops_console.jsx の alertActive も合わせる）。
SYSTEM_KINDS = {"接続/トークン失効", "トークン失効接近", "口座の番号の桁", "口座の形の誤り", "口座が見当たらない",
                "口座の一覧を引けず", "口座の番号の桁の決まり"}
SEV_RANK_UI = {"critical": 0, "warning": 1, "info": 2}  # コンソールの呼び名（warn→warning）


def quiet_filter(alerts: list, data: dict, today) -> tuple[list, int]:
    """C の決まりで外すアラートを除いて返す。(残すアラート, 外した件数)"""
    try:
        min_spend = int(os.environ.get("ADOPS_ALERT_MIN_SPEND", "10000"))
    except ValueError:
        min_spend = 10000
    accts = {(a.get("client"), a.get("media")): a for a in data.get("accounts", [])}
    first_spend = {}
    dp = PROJ / "data" / "daily.json"
    if dp.exists():
        try:
            for x in json.loads(dp.read_text(encoding="utf-8")).get("accounts", []):
                days = [d.get("date") for d in (x.get("days") or []) if (d.get("cost") or 0) > 0]
                rng = [d.get("date") for d in (x.get("days") or [])]
                # 日次の範囲の初日から費用が出ているなら「以前から配信」＝始めたばかりではない
                if days and rng and min(days) > min(rng):
                    first_spend[(x.get("client"), x.get("media"))] = min(days)
        except Exception as e:
            print("daily.json（始めたばかりの判定）読めず:", err(e))
    keep, dropped = [], 0
    for x in alerts:
        a = accts.get((x.get("client"), x.get("media")))
        if x.get("kind") in SYSTEM_KINDS or a is None:
            keep.append(x); continue
        d7 = (a.get("metrics") or {}).get("d7") or {}
        paused = "spend" in d7 and not (d7.get("spend") or 0) and not (d7.get("imp") or 0)
        small = (a.get("spend") or 0) < min_spend
        fs = first_spend.get((x.get("client"), x.get("media")))
        new = bool(fs) and (today - datetime.fromisoformat(fs).date()).days < 14
        if paused or small or new:
            dropped += 1
        else:
            keep.append(x)
    return keep, dropped


def snooze_filter(alerts: list, ops: dict | None, now=None) -> tuple[list, int]:
    """D の決まりで、運用者が止めたアラートを除いて返す。(送るアラート, 止めた件数)"""
    if not ops:
        return alerts, 0
    now = now or datetime.now(timezone.utc)
    out, held = [], 0
    for x in alerts:
        sev = "warning" if x["severity"] == "warn" else x["severity"]
        op = ops.get(f"{x['client']}|{x['media']}|{x['kind']}") or {}
        st, hide = op.get("status"), False
        if st == "snooze" and op.get("until"):
            try:
                hide = datetime.fromisoformat(str(op["until"]).replace("Z", "+00:00")) > now
            except ValueError:
                hide = False
        elif st == "untilWorse":
            hide = SEV_RANK_UI.get(sev, 9) >= SEV_RANK_UI.get(op.get("sev"), -1)
        elif st == "ack":  # 以前の「確認済み」（期限なし）：重大・悪化はもう一度出す
            hide = sev == "info"
        if hide:
            held += 1
        else:
            out.append(x)
    return out, held


def stamp_since(alerts: list, seen: dict, now_label: str) -> tuple[list, dict]:
    """各アラートに since（最初に出た日時）を付ける。(付けたアラート, 次に残す一覧)。鍵は 社|媒体|種類（止めるときと同じ）"""
    nxt, out = {}, []
    for x in alerts:
        k = f"{x.get('client')}|{x.get('media')}|{x.get('kind')}"
        v = seen.get(k)
        since = v if isinstance(v, str) and len(v) <= 40 else now_label
        nxt[k] = since
        out.append(dict(x, since=since))
    return out, nxt


def main():
    send = "--send" in sys.argv
    load_env()
    data_path = PROJ / "console" / "data.json"
    if not data_path.exists():
        print("console/data.json が無い（先に取得を実行）"); raise SystemExit(1)
    data = json.loads(data_path.read_text(encoding="utf-8"))
    alerts = []
    for a in data.get("accounts", []):
        alerts += check_account(a)

    # 接続/トークン失効（build_console_data が記録）→ 媒体全体の重大アラート化（サイレント障害を防ぐ）
    _MJP = {"meta": "Meta広告", "google": "Google広告", "yahoo": "Yahoo!広告", "microsoft": "Microsoft広告", "console": "運用コンソール"}
    for ci in (data.get("connectionIssues") or []):
        mj = _MJP.get(ci.get("media"), ci.get("media") or "媒体")
        if ci.get("kind") == "id_shape":  # 番号の桁が媒体と合わない口座（build_console_data.py・media_accounts.py）
            alerts.append({
                "client": f"{mj}（口座の一覧）", "media": ci.get("media") or "",
                "severity": "critical", "kind": "口座の番号の桁",
                "fact": f"{mj}の口座のうち{ci.get('detail', '')}は、番号の桁が媒体と合わないので取りに行っていません（別の媒体の番号の入れ間違いの見込み）。このままだと、月次ではこの1件のために、この媒体の今月分が全社ともレポートに入りません（直したあと、月次を手でやり直す手番が要ります）。",
                "approve": "運用コンソールの「Yahoo!・Microsoft広告アカウントの追加」で番号を確かめ、違っていれば外して正しい番号で足し直す",
            })
            continue
        if ci.get("kind") == "form_skipped":  # 管理画面の追加分で、形の検査に落ちた行（media_accounts.py）
            alerts.append({
                "client": f"{mj}（口座の一覧）", "media": ci.get("media") or "",
                "severity": "critical", "kind": "口座の形の誤り",
                "fact": f"運用コンソールで足した{mj}の口座のうち{ci.get('detail', '')}は、項目の形の誤りか識別名の重複で使っていません。このままだと、月次ではこの1件のために、この媒体の今月分が全社ともレポートに入りません（直したあと、月次を手でやり直す手番が要ります）。",
                "approve": "運用コンソールの「Yahoo!・Microsoft広告アカウントの追加」で、その行の取引先名・識別名・番号を確かめ、直して足し直す",
            })
            continue
        if ci.get("kind") == "ms_missing":  # Microsoft の側に見当たらない口座（案A）
            alerts.append({
                "client": "Microsoft広告（口座の一覧）", "media": "microsoft",
                "severity": "critical", "kind": "口座が見当たらない",
                "fact": f"名簿の Microsoft広告の口座のうち{ci.get('detail', '')}が、Microsoft広告の側に見当たらないので取りに行っていません（番号の入れ間違いか、閲覧の権限が無い見込み）。このままだと、月次ではMicrosoft広告の今月分が全社ともレポートに入りません（直したあと、月次を手でやり直す手番が要ります）。",
                "approve": "運用コンソールの一覧で番号（顧客IDと口座ID）を確かめる。正しければ、Microsoft広告の側で、取得用のユーザーにその口座の閲覧の権限を付ける",
            })
            continue
        if ci.get("kind") == "ms_list_failed":  # 口座の一覧を引けなかった（案A・A-1：外さずに取りに行く）
            alerts.append({
                "client": "Microsoft広告（口座の一覧）", "media": "microsoft",
                "severity": "critical", "kind": "口座の一覧を引けず",
                "fact": "Microsoft広告の口座の一覧を引けなかったので、口座があるかを確かめずに取りに行きました。取得に失敗した口座があれば、月次ではMicrosoft広告の今月分が全社ともレポートに入りません（直したあと、月次を手でやり直す手番が要ります）。",
                "approve": "接続担当：Microsoft広告の接続（トークン・権限）を確かめる",
            })
            continue
        if ci.get("kind") == "id_shape_rules":  # 桁の決まりの3か所のずれ（check_id_shape_sync.py）
            alerts.append({
                "client": "運用コンソール（口座の番号の決まり）", "media": "",
                "severity": "critical", "kind": "口座の番号の桁の決まり",
                "fact": f"口座の番号の桁の決まりが、画面・保存の入口・取得の側でそろっていません（{ci.get('detail', '')}）。画面で足せる口座と、取りに行く口座が食い違うおそれがあります。",
                "approve": "接続担当：3か所の桁の決まりをそろえる（scripts/check_id_shape_sync.py で確かめる）",
            })
            continue
        alerts.append({
            "client": f"{mj}（媒体全体）", "media": ci.get("media") or "",
            "severity": "critical", "kind": "接続/トークン失効",
            "fact": f"{mj}のデータ取得に失敗（トークン失効の可能性）。この媒体の監視が停止しています。",
            "approve": "接続担当：トークンを再発行し GitHub Secret を更新",
        })

    # cadence(日次/週次) 決定：benchmarks(=console bench.cadence)優先、無ければ配信日数で自動
    bench_cad = {}
    for a in data.get("accounts", []):
        cd = (a.get("bench") or {}).get("cadence")
        if cd:
            bench_cad[a.get("client")] = cd
    tdy = datetime.now(JST).date()
    cadence_map = {}

    # 日次時系列による急変検知（クレーム直結：インプ急停止・消化大幅増減／改善：CPC高騰）
    daily_path = PROJ / "data" / "daily.json"
    if daily_path.exists():
        try:
            dj = json.loads(daily_path.read_text(encoding="utf-8"))
            for acct in dj.get("accounts", []):
                name = acct.get("client")
                active_days = sum(1 for d in (acct.get("days") or []) if d.get("cost", 0) > 0)
                cad = bench_cad.get(name) or ("weekly" if active_days >= 21 else "daily")
                cadence_map[name] = cad
                alerts += daily_checks(acct, tdy, cad)
                alerts += _mr.cv_pace_alerts(acct, tdy)  # #9 CVペース低下・計測切れの疑い
        except Exception as e:
            print("daily.json 判定失敗:", err(e))

    # Google検索の診断（改善：IS大幅低下・不要検索クエリ）
    sd_path = PROJ / "data" / "search_diag.json"
    if sd_path.exists():
        try:
            sd = json.loads(sd_path.read_text(encoding="utf-8"))
            for a in sd.get("accounts", []):
                cad = cadence_map.get(a.get("client")) or bench_cad.get(a.get("client")) or "daily"
                alerts += search_check(a, cad, tdy)
        except Exception as e:
            print("search_diag.json 判定失敗:", err(e))

    # C：小さい・止まっている・始めたばかりの口座のアラートは、画面にも通知にも出さない
    alerts, quiet_n = quiet_filter(alerts, data, tdy)
    # #19 ミス・停止の見張り（Google）。止まっている口座こそ見たいので、C の決まりの後に足す
    miss_n = 0
    mc_path = PROJ / "data" / "miss_checks.json"
    if mc_path.exists():
        try:
            mc = json.loads(mc_path.read_text(encoding="utf-8"))
            for key, rec in (mc.get("byAccount") or {}).items():
                got = _mr.google_alerts(key.split("|")[0], rec or {}, tdy)
                miss_n += len(got)
                alerts += got
        except Exception as e:
            print("miss_checks.json 判定失敗:", err(e))
    # 各社の「履歴」タブの記録で出し分ける（changelog_rules.py：停止・休業／記録を添える／効果確認／記録の無い変更）
    ops, log_n, paused_n, extra = None, 0, 0, []
    try:
        import media_accounts as _ma
    except Exception as e:
        _ma = None
        print("KV を読む部品を読めず:", err(e))
    try:
        import changelog_rules as _cl
        entries = _cl.valid_entries(_ma.kv_get_json("changeLog") if _ma else None)
        log_n = len(entries)
        alerts, paused_n = _cl.apply(alerts, entries, tdy)
        dj_accts = []
        if daily_path.exists():
            dj_accts = json.loads(daily_path.read_text(encoding="utf-8")).get("accounts", [])
        extra += _cl.check_alerts(entries, dj_accts, tdy)
        ch_path = PROJ / "console" / "changes.json"
        if ch_path.exists():
            extra += _cl.unlogged_alerts(entries, json.loads(ch_path.read_text(encoding="utf-8")), tdy)
    except Exception as e:  # 読めないときは何も止めない（元のアラートを全部出す）
        print("履歴の記録での出し分けをせず（全件を出す）:", err(e))
    alerts += extra
    # D：運用者が止めたアラートは通知から外す（画面はコンソールが同じ決まりで隠す）
    try:
        ops = _ma.kv_get_json("alertOps") if _ma else None
    except Exception as e:
        print("止めたアラートの一覧を読めず（全件を通知）:", err(e))
    send_alerts, held_n = snooze_filter(alerts, ops if isinstance(ops, dict) else None)

    generated = datetime.now(JST).strftime("%Y-%m-%d %H:%M JST")
    # 修正依頼 #22：アラートが最初に出た日時を残す（KV alertSeen）。今日出ていないアラートの分は消す（消えてまた出たら、その時を最初とする）
    seen_prev, seen_ok = None, False
    try:
        seen_prev = _ma.kv_get_json("alertSeen") if _ma else None
    except Exception as e:
        print("アラートの最初に出た日時を読めず:", err(e))
    alerts, seen_next = stamp_since(alerts, seen_prev if isinstance(seen_prev, dict) else {}, generated)
    if _ma:
        seen_ok = _ma.kv_put_json("alertSeen", seen_next)
    print(f"[monitor] 最初に出た日時: 前回から続くアラート {sum(1 for x in alerts if x['since'] != generated)}件"
          f"・保存 {'OK' if seen_ok else 'できず（次回は今回の時刻から数え直す）'}")
    msg = build_message(send_alerts, data.get("period", "直近30日"), generated, n_proposals=len(data.get("proposals") or []))

    # 1) ログ
    (PROJ / "logs").mkdir(exist_ok=True)
    with open(PROJ / "logs" / "monitor.log", "a", encoding="utf-8") as f:
        f.write(f"\n=== {generated} ===\n{msg}\n")

    # 2) console/data.json の alerts に反映（重要度順・表示用）
    data["alerts"] = sorted(
        [{"client": x["client"], "media": x["media"], "severity": x["severity"],
          "kind": x["kind"], "fact": x["fact"], "approve": x["approve"], "since": x.get("since") or generated,
          "group": _mr.group_of(x["kind"]),
          **({"note": x["note"]} if x.get("note") else {})}
         for x in alerts],
        key=lambda y: (0 if y["group"] == "miss" else 1, SEV_ORDER[y["severity"]]))
    data["alertsGeneratedAt"] = generated
    data_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")

    # 3) 通知（--send かつ 通知先設定時のみ）
    result = notify(msg) if send else "ドライラン（--send未指定・送信なし）"

    detail(msg)  # 通知の本文（社内宛て）は記録に出さない
    crit = sum(1 for x in alerts if x["severity"] == "critical")
    print(f"[monitor] アラート{len(alerts)}件（うち重大 {crit}）・小さい/停止/開始直後の口座で出さない {quiet_n}件"
          f"・運用者が止めて通知しない {held_n}件 / 通知: {result}")
    print(f"[monitor] ミス・停止の見張り（Google）{miss_n}件・ミス・停止のまとまり 計{sum(1 for x in alerts if _mr.group_of(x['kind']) == 'miss')}件")
    print(f"[monitor] 履歴の記録{log_n}件・停止/休業で出さない{paused_n}件・効果確認と記録の無い変更 {len(extra)}件")


if __name__ == "__main__":
    main()
