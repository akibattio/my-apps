#!/usr/bin/env python3
"""Google広告の変更履歴（直近30日）→ console/changes.json。読み取りのみ。

2026-12-14 秋葉さん指示「クライアントごとの設定・変更・修正などの履歴を残す項目」＋修正依頼 #14「変更履歴・変更理由が見れるように」。
- コンソールの各社ページの「履歴」タブで、手で書いた記録と並べて出す
- monitor.py が「記録の無い大きな変更（予算・入札・配信状態）」を知らせるのに使う
決まり（公式の説明・2026-12-14 確認）：日付の範囲は直近30日まで、LIMIT は必須で最大 10,000。
Google広告エディタからの変更は change_event に入らない。変更が出るまで最大3分ほどかかる。
記録（公開の実行の記録）には件数だけを出す（adops_log）。
"""
from __future__ import annotations
import json, re, sys, datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fetch_daily_series import load_env, google_service  # noqa: E402
from adops_log import detail, err  # noqa: E402  記録に取引先の情報を出さない（adops_log.py）

PROJ = Path(__file__).resolve().parent.parent
OUT = PROJ / "console" / "changes.json"
DAYS = 30

VIA_JP = {"GOOGLE_ADS_WEB_CLIENT": "管理画面", "GOOGLE_ADS_API": "API", "GOOGLE_ADS_SCRIPTS": "スクリプト",
          "GOOGLE_ADS_AUTOMATED_RULE": "自動ルール", "GOOGLE_ADS_BULK_UPLOAD": "一括アップロード",
          "GOOGLE_ADS_MOBILE_APP": "スマホアプリ", "GOOGLE_ADS_RECOMMENDATIONS": "最適化案", "INTERNAL_TOOL": "Google"}
OP_JP = {"CREATE": "追加", "UPDATE": "変更", "REMOVE": "削除"}
BID_RE = re.compile(r"bidding|target_cpa|target_roas|maximize|manual_cpc|cpc_bid|cpm_bid|target_spend|percent_cpc")


def _name(v) -> str:
    return getattr(v, "name", "") or str(v or "")


def classify(rtype: str, paths: list[str]) -> tuple[str, bool]:
    """(種類, 大きな変更か)。大きな変更＝予算・入札・配信状態（キャンペーン/広告グループ）"""
    p = " ".join(paths)
    if rtype == "CAMPAIGN_BUDGET":
        return "予算", True
    if rtype in ("CAMPAIGN", "AD_GROUP"):
        lvl = "キャンペーン" if rtype == "CAMPAIGN" else "広告グループ"
        if "status" in paths or re.search(r"(^|\s)status\b", p):
            return "配信状態", True
        if BID_RE.search(p):
            return "入札", True
        return f"{lvl}の設定", False
    if rtype == "AD_GROUP_BID_MODIFIER":
        return "入札調整", False
    if rtype in ("AD", "AD_GROUP_AD"):
        return "広告", False
    if "ASSET" in rtype:
        return "アセット", False
    if "CRITERION" in rtype:
        return "キーワード・ターゲティング", False
    return rtype, False


def account_changes(ga, cid: str, start: str, end: str) -> list[dict]:
    q = ("SELECT change_event.change_date_time, change_event.change_resource_type, change_event.resource_change_operation, "
         "change_event.changed_fields, change_event.user_email, change_event.client_type, "
         "change_event.old_resource, change_event.new_resource, campaign.name, ad_group.name "
         "FROM change_event "
         f"WHERE change_event.change_date_time >= '{start} 00:00:00' AND change_event.change_date_time <= '{end} 23:59:59' "
         "ORDER BY change_event.change_date_time DESC LIMIT 10000")
    out = []
    for r in ga.search(customer_id=cid, query=q):
        ce = r.change_event
        rtype = _name(ce.change_resource_type)
        paths = list(getattr(ce.changed_fields, "paths", []) or [])
        kind, big = classify(rtype, paths)
        det = ""
        try:  # 予算は金額の変化を、配信状態は前後の状態を添える（取れなければ空）
            if rtype == "CAMPAIGN_BUDGET":
                o = ce.old_resource.campaign_budget.amount_micros / 1e6
                n = ce.new_resource.campaign_budget.amount_micros / 1e6
                if n:
                    det = (f"¥{round(o):,} → " if o else "") + f"¥{round(n):,}/日"
            elif kind == "配信状態":
                res = "campaign" if rtype == "CAMPAIGN" else "ad_group"
                o = _name(getattr(getattr(ce.old_resource, res), "status"))
                n = _name(getattr(getattr(ce.new_resource, res), "status"))
                det = f"{o} → {n}" if o and n and o != n else n
        except Exception:
            det = ""
        out.append({"at": str(ce.change_date_time)[:16], "kind": kind, "big": big,
                    "op": OP_JP.get(_name(ce.resource_change_operation), _name(ce.resource_change_operation)),
                    "fields": ", ".join(paths)[:200], "detail": det[:80],
                    "campaign": (r.campaign.name or "")[:120], "adGroup": (r.ad_group.name or "")[:120],
                    "user": (ce.user_email or "")[:120], "via": VIA_JP.get(_name(ce.client_type), _name(ce.client_type))})
    return out


def main():
    load_env()
    dpath = PROJ / "console" / "data.json"
    if not dpath.exists():
        print("console/data.json が無い（先に取得を実行）"); raise SystemExit(1)
    accounts = [a for a in json.loads(dpath.read_text(encoding="utf-8")).get("accounts", [])
                if a.get("media") == "google" and a.get("acct")]
    today = datetime.date.today()
    start = (today - datetime.timedelta(days=DAYS - 1)).isoformat()
    try:
        ga = google_service()
    except Exception as e:
        print("Google接続不可のためスキップ:", err(e)); return
    out, ng = {}, 0
    for a in accounts:
        cid = re.sub(r"\D", "", a["acct"])
        try:
            out[f"{a['client']}|google"] = account_changes(ga, cid, start, today.isoformat())
        except Exception as ex:
            ng += 1
            print(f"  取得失敗（google）: {err(ex)}")
            detail(f"    {a['client']}: {str(ex)[:160]}")
    OUT.write_text(json.dumps({"generated": datetime.datetime.now().strftime("%Y-%m-%d %H:%M"), "from": start,
                               "to": today.isoformat(), "byAccount": out}, ensure_ascii=False, separators=(",", ":")),
                   encoding="utf-8")
    n = sum(len(v) for v in out.values()); nb = sum(1 for v in out.values() for x in v if x["big"])
    print(f"console/changes.json 出力: {len(out)}口座 / 変更{n}件（うち大きな変更{nb}件） / 失敗{ng}件")


if __name__ == "__main__":
    main()
