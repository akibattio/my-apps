#!/usr/bin/env python3
"""ミス・停止の見張り（Google広告・読み取りのみ）→ data/miss_checks.json。monitor.py（miss_rules.py）が読む。

修正依頼 #19（設定ミス・配信停止などのケアレスミスを見る）・#9（配信終了日・検索語句の大きな変化）・2026-12-16 秋葉さん指示。
取る物（口座ごと）：
 - 配信中のキャンペーンの状態（campaign.primary_status と理由）と、配信終了日（campaign.end_date_time）
 - 配信中の広告のうち、不承認の物（ad_group_ad.policy_summary.approval_status = DISAPPROVED）
 - 検索語句：直近7日と、その前の28日の費用上位（新しく費用の大きい語句が出たかを見る）
公式の説明（2026-12-16 確認）：primary_status / primary_status_reasons / end_date_time / policy_summary.approval_status は選べる項目。
記録（公開の実行の記録）には件数だけを出す（adops_log）。
"""
from __future__ import annotations
import json, re, sys, datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fetch_daily_series import load_env, google_service  # noqa: E402
from adops_log import detail, err  # noqa: E402

PROJ = Path(__file__).resolve().parent.parent
OUT = PROJ / "data" / "miss_checks.json"


def _n(v) -> str:
    return getattr(v, "name", "") or str(v or "")


def campaigns(ga, cid: str) -> list[dict]:
    q = ("SELECT campaign.id, campaign.name, campaign.primary_status, campaign.primary_status_reasons, "
         "campaign.end_date_time, campaign.advertising_channel_type FROM campaign WHERE campaign.status = 'ENABLED'")
    out = []
    for r in ga.search(customer_id=cid, query=q):
        c = r.campaign
        out.append({"id": str(c.id), "name": (c.name or "")[:120], "status": _n(c.primary_status),
                    "reasons": [_n(x) for x in c.primary_status_reasons], "end": (c.end_date_time or "")[:19],
                    "type": _n(c.advertising_channel_type)})
    return out


def disapproved_ads(ga, cid: str) -> list[dict]:
    q = ("SELECT campaign.name, ad_group.name, ad_group_ad.ad.id, ad_group_ad.policy_summary.policy_topic_entries "
         "FROM ad_group_ad WHERE campaign.status = 'ENABLED' AND ad_group.status = 'ENABLED' "
         "AND ad_group_ad.status = 'ENABLED' AND ad_group_ad.policy_summary.approval_status = 'DISAPPROVED' LIMIT 200")
    out = []
    for r in ga.search(customer_id=cid, query=q):
        topics = [t.topic for t in r.ad_group_ad.policy_summary.policy_topic_entries if getattr(t, "topic", "")][:3]
        out.append({"campaign": (r.campaign.name or "")[:120], "adGroup": (r.ad_group.name or "")[:120],
                    "ad": str(r.ad_group_ad.ad.id), "topics": topics})
    return out


def search_terms(ga, cid: str, s: str, e: str, limit: int) -> dict:
    q = ("SELECT search_term_view.search_term, metrics.cost_micros FROM search_term_view "
         f"WHERE segments.date BETWEEN '{s}' AND '{e}' AND metrics.cost_micros > 0 "
         f"ORDER BY metrics.cost_micros DESC LIMIT {limit}")
    out = {}
    for r in ga.search(customer_id=cid, query=q):
        t = r.search_term_view.search_term
        out[t] = out.get(t, 0) + round(r.metrics.cost_micros / 1e6)
    return out


def main():
    load_env()
    dpath = PROJ / "console" / "data.json"
    if not dpath.exists():
        print("console/data.json が無い（先に取得を実行）"); raise SystemExit(1)
    accounts = [a for a in json.loads(dpath.read_text(encoding="utf-8")).get("accounts", [])
                if a.get("media") == "google" and a.get("acct")]
    today = datetime.date.today()
    y = today - datetime.timedelta(days=1)
    s7 = y - datetime.timedelta(days=6)
    p_e = s7 - datetime.timedelta(days=1)
    p_s = p_e - datetime.timedelta(days=27)
    try:
        ga = google_service()
    except Exception as e:
        print("Google接続不可のためスキップ:", err(e)); return
    out, ng = {}, 0
    for a in accounts:
        cid = re.sub(r"\D", "", a["acct"])
        rec = {}
        for key, fn in (("campaigns", lambda: campaigns(ga, cid)), ("disapproved", lambda: disapproved_ads(ga, cid)),
                        ("terms7", lambda: search_terms(ga, cid, s7.isoformat(), y.isoformat(), 200)),
                        ("termsPrev", lambda: search_terms(ga, cid, p_s.isoformat(), p_e.isoformat(), 2000))):
            try:
                rec[key] = fn()
            except Exception as ex:  # 取れなかった項目は入れない（miss_rules はその項目の判定をしない）
                ng += 1
                print(f"  取得失敗（google・{key}）: {err(ex)}")
                detail(f"    {a['client']} {key}: {str(ex)[:160]}")
        out[f"{a['client']}|google"] = rec
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps({"generated": datetime.datetime.now().strftime("%Y-%m-%d %H:%M"), "today": today.isoformat(),
                               "terms7": [s7.isoformat(), y.isoformat()], "termsPrev": [p_s.isoformat(), p_e.isoformat()],
                               "byAccount": out}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    nc = sum(len(v.get("campaigns") or []) for v in out.values())
    nd = sum(len(v.get("disapproved") or []) for v in out.values())
    print(f"data/miss_checks.json 出力: {len(out)}口座 / 配信中のキャンペーン{nc}件 / 不承認の広告{nd}件 / 失敗{ng}件")


if __name__ == "__main__":
    main()
