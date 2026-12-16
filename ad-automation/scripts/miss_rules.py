"""ミス・停止の見張り（修正依頼 #19）と、アラート項目の追加（#9）。2026-12-16 秋葉さん指示「ミスの見張りを足し、上に出す」。

アラートを2つのまとまりに分ける：
 - miss（ミス・停止）：設定ミス・配信停止・計測切れなど、すぐ直す物。画面と朝の通知で先頭に出す
 - perf（数値の変化）：CPA悪化・CPC高騰など、数字の動き。下に出す（分析は Report GLASS）
新しい見張り（Google広告。data/miss_checks.json と data/daily.json から）：
 1 広告の不承認（配信中の広告のうち不承認の物）……………… miss・重大
 2 配信できない設定（配信中なのに NOT_ELIGIBLE / MISCONFIGURED）… miss・重大
 3 予算で配信が制限（LIMITED かつ BUDGET_CONSTRAINED）…………… miss・注意
 4 配信終了日が近い（7日以内）／配信が終了した（3日以内）……… miss・注意（#9 配信終了日の通知）
 5 CV計測切れの疑い（直近7日 CV0・クリックは前と同じくらい）… miss・重大（#9 CVペース低下の強い形）
 6 CVペース低下（直近7日の CV が前28日の週平均の4割未満）……… perf・重大（#9）
 7 検索語句の大きな変化（直近7日の費用上位に、前28日に費用の無かった語句）… perf・提案（#9）
 #9 の「予算消化の異常増減」は、今ある「消化急増・消化急減」（daily_checks）で出している。
取れなかった項目（miss_checks.json に無い項目）は判定しない＝その見張りのアラートは出ない。
"""
from __future__ import annotations
from datetime import date, datetime, timedelta

MISS_KINDS = {
    # 今あるもの（止まった・つながらない）
    "インプ急停止", "消化急減", "接続/トークン失効", "トークン失効接近", "接続エラー", "トークン期限接近",
    "口座の番号の桁", "口座の形の誤り", "口座が見当たらない", "口座の一覧を引けず", "口座の番号の桁の決まり",
    # 新しく足すもの
    "広告の不承認", "配信できない設定", "予算で配信が制限", "配信終了日が近い", "配信が終了", "CV計測切れの疑い",
}
REASON_JP = {
    "BUDGET_CONSTRAINED": "予算で制限", "BUDGET_MISCONFIGURED": "予算の設定に誤り",
    "BIDDING_STRATEGY_MISCONFIGURED": "入札戦略の設定に誤り", "BIDDING_STRATEGY_CONSTRAINED": "入札戦略で制限",
    "BIDDING_STRATEGY_LIMITED": "入札戦略で制限", "HAS_ADS_DISAPPROVED": "不承認の広告あり",
    "HAS_ADS_LIMITED_BY_POLICY": "ポリシーで制限された広告あり", "HAS_ASSET_GROUPS_DISAPPROVED": "不承認のアセットグループあり",
    "HAS_ASSET_GROUPS_LIMITED_BY_POLICY": "ポリシーで制限されたアセットグループあり", "NO_AD_GROUPS": "広告グループが無い",
    "NO_AD_GROUP_ADS": "広告が無い", "NO_ASSET_GROUPS": "アセットグループが無い", "NO_KEYWORDS": "キーワードが無い",
    "AD_GROUPS_PAUSED": "広告グループが全部停止", "AD_GROUP_ADS_PAUSED": "広告が全部停止", "ASSET_GROUPS_PAUSED": "アセットグループが全部停止",
    "KEYWORDS_PAUSED": "キーワードが全部停止", "MISSING_LOCATION_TARGETING": "地域の設定が無い", "CAMPAIGN_ENDED": "終了日を過ぎた",
    "MOST_ADS_UNDER_REVIEW": "広告の多くが審査中", "MOST_ASSET_GROUPS_UNDER_REVIEW": "アセットグループの多くが審査中",
    "SEARCH_VOLUME_LIMITED": "検索の量が少ない", "CAMPAIGN_PENDING": "開始日前",
}
TOPIC_HINT = {"DESTINATION_NOT_WORKING": "リンク先が開けない", "DESTINATION_MISMATCH": "表示URLとリンク先の不一致"}


def group_of(kind: str) -> str:
    return "miss" if kind in MISS_KINDS else "perf"


def _reasons(rs: list) -> str:
    return "・".join(REASON_JP.get(r, r) for r in rs[:3]) or "理由の表示なし"


def _end(v: str) -> date | None:
    try:
        return datetime.strptime(v[:10], "%Y-%m-%d").date()
    except (TypeError, ValueError):
        return None


def google_alerts(client: str, rec: dict, today: date) -> list[dict]:
    out = []

    def add(sev, kind, fact, approve):
        out.append({"client": client, "media": "google", "severity": sev, "kind": kind, "fact": fact, "approve": approve})

    dis = rec.get("disapproved")
    if dis:
        top = dis[0]
        tp = "・".join(TOPIC_HINT.get(t, t) for t in top.get("topics") or []) or "理由は管理画面で確認"
        add("critical", "広告の不承認",
            f"配信中の広告のうち{len(dis)}件が不承認（例：{top['campaign'][:40]} ／ {top['adGroup'][:30]}・{tp}）",
            "担当（管理画面の「ポリシー」で理由を確かめ、直して再審査）")
    cs = rec.get("campaigns")
    if cs is not None:
        bad = [c for c in cs if c["status"] in ("NOT_ELIGIBLE", "MISCONFIGURED")]
        if bad:
            c = bad[0]
            add("critical", "配信できない設定",
                f"有効にしているのに配信できないキャンペーンが{len(bad)}件（例：{c['name'][:40]}・{_reasons(c['reasons'])}）",
                "担当（キャンペーンの状態の欄で理由を確かめて直す）")
        lim = [c for c in cs if c["status"] == "LIMITED" and "BUDGET_CONSTRAINED" in c["reasons"]]
        if lim:
            add("warn", "予算で配信が制限",
                f"予算のために配信が抑えられているキャンペーンが{len(lim)}件（例：{lim[0]['name'][:40]}）",
                "担当（日予算が契約・目標に合っているかを確かめる）")
        soon = sorted([(d, c) for c in cs for d in [_end(c.get("end", ""))] if d and timedelta(0) <= d - today <= timedelta(days=7)
                       and c["status"] != "ENDED"], key=lambda x: x[0])
        if soon:
            d, c = soon[0]
            add("warn", "配信終了日が近い",
                f"配信終了日が7日以内のキャンペーンが{len(soon)}件（最も近い {d.month}/{d.day}：{c['name'][:40]}）",
                "担当（延長するか、終了でよいかをお客さまと確かめる）")
        ended = [(d, c) for c in cs for d in [_end(c.get("end", ""))] if d and timedelta(days=1) <= today - d <= timedelta(days=3)]
        if ended:
            d, c = max(ended, key=lambda x: x[0])
            add("warn", "配信が終了",
                f"終了日を過ぎて止まったキャンペーンが{len(ended)}件（{d.month}/{d.day}：{c['name'][:40]}）",
                "担当（終了でよいかを確かめる。続けるなら終了日を延ばす）")
    t7, tp = rec.get("terms7"), rec.get("termsPrev")
    if isinstance(t7, dict) and isinstance(tp, dict) and t7:
        total = sum(t7.values())
        new = sorted([(v, t) for t, v in t7.items() if t not in tp and v >= max(1000, total * 0.1)], reverse=True)
        if new and total >= 5000:
            add("info", "検索語句の大きな変化",
                f"直近7日の費用の多い検索語句に、前28日には無かった語句が{len(new)}件（" +
                "・".join(f"「{t[:20]}」¥{v:,}" for v, t in new[:3]) + "）",
                "担当（意図した語句か確かめ、合わなければ除外キーワードに）")
    return out


def cv_pace_alerts(acct: dict, today: date) -> list[dict]:
    """日次（daily.json の1口座）から CV のペースを見る。直近7日（昨日まで）と、その前28日の週平均を比べる"""
    days = {d.get("date"): d for d in acct.get("days") or []}
    y = today - timedelta(days=1)

    def span(a, b):
        t = {"cv": 0.0, "clk": 0, "n": 0}
        for i in range((b - a).days + 1):
            d = days.get((a + timedelta(days=i)).isoformat())
            if d:
                t["cv"] += d.get("cv") or 0; t["clk"] += d.get("clk") or 0; t["n"] += 1
        return t
    last = span(y - timedelta(days=6), y)
    prev = span(y - timedelta(days=34), y - timedelta(days=7))
    if last["n"] < 6 or prev["n"] < 24:
        return []
    wk_cv, wk_clk = prev["cv"] / 4, prev["clk"] / 4
    if wk_cv < 3:   # もともと CV が少ない口座は見ない（ぶれが大きい）
        return []
    out = []
    base = {"client": acct.get("client"), "media": acct.get("media")}
    if last["cv"] == 0 and wk_clk and last["clk"] >= wk_clk * 0.6:
        out.append(dict(base, severity="critical", kind="CV計測切れの疑い",
                        fact=f"直近7日 CV0（クリック{last['clk']:,}・前28日の週平均 CV{wk_cv:.1f}・クリック{round(wk_clk):,}）。クリックは出ているので、計測タグ・コンバージョンの設定が外れた見込み",
                        approve="計測担当（タグ・コンバージョン アクションの状態を確かめる）"))
    elif last["cv"] < wk_cv * 0.4:
        # 数値の注意は画面・通知に出さない決まりなので、著しい低下（4割未満）は重大として出す（#9）
        out.append(dict(base, severity="critical", kind="CVペース低下",
                        fact=f"直近7日 CV{last['cv']:g}（前28日の週平均 {wk_cv:.1f}・{round(last['cv'] / wk_cv * 100)}%）",
                        approve="担当（配信量・LP・計測の順に確かめる）"))
    return out
