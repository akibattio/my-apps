"""各社の「履歴」タブの記録を読んで、アラートを出し分ける（2026-12-14 秋葉さん指示）。

記録（KV changeLog）：{"entries":[{id, client, media(all/google/meta/yahoo/ms), kind(budget/bid/creative/lp/tracking/pause/other),
                                   date, until?, text, checkDays(0/7/14/30), by?, at?}]}
決めた4つ：
 1. 停止・休業：kind=pause の期間（date〜until。until が無ければ date の1日）と、その翌日（データは前日分を見るため）は、
    その社・その媒体の「急変」のアラート（インプ急停止・消化の急増減）を出さない
 2. 説明がつく記録を添える：アラートの社・媒体に、直近14日の記録があれば、アラートは消さずに「記録」を添える（新しい順に2件まで）
 3. 効果確認：checkDays を選んだ記録は、date＋checkDays 日目から7日間、変更前後の同じ日数の費用・CV・CPA を比べたアラートを出す
 4. 記録の無い変更：Google広告の変更履歴（changes.json）のうち、予算・入札・配信状態の変更で、前後3日に記録が無いものを知らせる
決まりは「確かめられたときだけ止める」：記録が読めない・形が違うときは、何も止めずに元のアラートを全部出す。
"""
from __future__ import annotations
from datetime import date, timedelta

RAPID_KINDS = {"インプ急停止", "消化急減", "消化急増", "消化減(週次)", "消化増(週次)"}
KIND_JP = {"budget": "予算", "bid": "入札", "creative": "クリエイティブ", "lp": "LP", "tracking": "計測",
           "pause": "停止・休業", "other": "その他"}
NOTE_DAYS = 14      # 2：何日前までの記録を添えるか
CHECK_SHOW = 7      # 3：効果確認を出しておく日数
UNLOGGED_DAYS = 7   # 4：何日前までの変更を見るか
MATCH_DAYS = 3      # 4：変更の前後何日の記録を「書いてある」とみなすか


def ch_of(media: str) -> str:
    m = media or ""
    return "yahoo" if m.startswith("yahoo") else "ms" if m == "microsoft" else m


def _d(s) -> date | None:
    try:
        return date.fromisoformat(str(s)[:10])
    except (TypeError, ValueError):
        return None


def valid_entries(log) -> list[dict]:
    """形の合う記録だけを返す（壊れた行は使わない＝その行では何も止めない）"""
    if not isinstance(log, dict) or not isinstance(log.get("entries"), list):
        return []
    out = []
    for e in log["entries"]:
        if (isinstance(e, dict) and isinstance(e.get("client"), str) and e.get("media") in ("all", "google", "meta", "yahoo", "ms")
                and e.get("kind") in KIND_JP and _d(e.get("date")) and isinstance(e.get("text"), str)):
            out.append(e)
    return out


def _hits(e: dict, client: str, media: str) -> bool:
    return e["client"] == client and (e["media"] == "all" or e["media"] == ch_of(media))


def _label(e: dict) -> str:
    d = _d(e["date"])
    return f"{d.month}/{d.day} {KIND_JP[e['kind']]}「{e['text'].strip()[:60]}」"


def apply(alerts: list, entries: list, today: date) -> tuple[list, int]:
    """1 と 2。(残すアラート, 停止・休業で止めた件数)"""
    keep, held = [], 0
    for x in alerts:
        client, media = x.get("client"), x.get("media") or ""
        mine = [e for e in entries if _hits(e, client, media)]
        paused = False
        if x.get("kind") in RAPID_KINDS:
            for e in mine:
                if e["kind"] != "pause":
                    continue
                s, u = _d(e["date"]), _d(e.get("until")) or _d(e["date"])
                if s <= today <= u + timedelta(days=1):
                    paused = True
                    break
        if paused:
            held += 1
            continue
        near = sorted([e for e in mine if timedelta(0) <= today - _d(e["date"]) <= timedelta(days=NOTE_DAYS)],
                      key=lambda e: e["date"], reverse=True)[:2]
        if near:
            x = dict(x, note="記録あり：" + " ／ ".join(_label(e) for e in near))
        keep.append(x)
    return keep, held


def _sum(days: list, s: date, e: date) -> dict:
    t = {"cost": 0, "cv": 0.0, "n": 0}
    for d in days:
        dd = _d(d.get("date"))
        if dd and s <= dd <= e:
            t["cost"] += d.get("cost") or 0; t["cv"] += d.get("cv") or 0; t["n"] += 1
    return t


def _fmt(t: dict) -> str:
    cpa = f"¥{round(t['cost'] / t['cv']):,}" if t["cv"] else "—"
    return f"費用¥{round(t['cost']):,}・CV{round(t['cv'], 1):g}・CPA {cpa}"


def check_alerts(entries: list, daily_accounts: list, today: date) -> list[dict]:
    """3：効果確認のアラート"""
    out = []
    for e in entries:
        n = e.get("checkDays")
        if n not in (7, 14, 30):
            continue
        d0 = _d(e["date"])
        due = d0 + timedelta(days=n)
        if not (due <= today < due + timedelta(days=CHECK_SHOW)):
            continue
        accts = [a for a in daily_accounts if _hits(e, a.get("client"), a.get("media") or "")]
        days = [d for a in accts for d in (a.get("days") or [])]
        pre = _sum(days, d0 - timedelta(days=n), d0 - timedelta(days=1))
        post = _sum(days, d0, d0 + timedelta(days=n - 1))
        if not accts or not pre["n"] or not post["n"]:
            fact = f"{_label(e)} から{n}日たちました。日次のデータが足りないため、前後の比較は出せませんでした。管理画面で効果を確かめてください。"
        else:
            fact = f"{_label(e)} から{n}日たちました。前{n}日 {_fmt(pre)} → 後{n}日 {_fmt(post)}"
        media = {"all": "", "google": "google", "meta": "meta", "yahoo": "yahoo_search", "ms": "microsoft"}[e["media"]]
        out.append({"client": e["client"], "media": media, "severity": "info",
                    "kind": f"効果確認（{d0.month}/{d0.day} {KIND_JP[e['kind']]}）", "fact": fact,
                    "approve": "担当（効果を見て、続ける・戻すを決め、履歴タブに結果を書く）"})
    return out


def unlogged_alerts(entries: list, changes: dict, today: date) -> list[dict]:
    """4：Google広告の大きな変更で、前後3日に記録が無いもの（社ごとに1件にまとめる）"""
    out = []
    for key, rows in ((changes or {}).get("byAccount") or {}).items():
        client = key.split("|")[0]
        logged = [_d(e["date"]) for e in entries if _hits(e, client, "google")]
        miss = []
        for r in rows or []:
            d = _d(r.get("at"))
            if not r.get("big") or not d or not (timedelta(days=1) <= today - d <= timedelta(days=UNLOGGED_DAYS)):
                continue
            if any(abs((d - ld).days) <= MATCH_DAYS for ld in logged):
                continue
            miss.append(r)
        if not miss:
            continue
        top = max(miss, key=lambda r: r["at"])
        td = _d(top["at"])
        where = top.get("campaign") or ""
        fact = (f"直近{UNLOGGED_DAYS}日に、予算・入札・配信状態の変更が{len(miss)}件あり、履歴タブに記録がありません"
                f"（最新 {td.month}/{td.day} {top.get('kind')}{('・' + top['detail']) if top.get('detail') else ''}"
                f"{('・' + where[:40]) if where else ''}）")
        out.append({"client": client, "media": "google", "severity": "info", "kind": "記録の無い変更", "fact": fact,
                    "approve": "担当（履歴タブに、変えた理由を書く）"})
    return out
