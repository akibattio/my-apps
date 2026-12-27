#!/usr/bin/env python3
"""除外候補（修正依頼 #12）の Yahoo!・Meta・Microsoft の分。読み取りのみ。fetch_exclusion_candidates.py から呼ぶ。

2026-12-25 秋葉さん「その後Yahoo! Meta Microsoftも」。決まりは Google と同じ考え方（全社既定値・要確認）：
- 基準額 T ＝ その口座の目標CPA（未設定は ¥3,000）。プレースメントは ¥1,000。
- 検索語句：CV0 かつ 費用 ≥ T（Yahoo! 検索・Microsoft）。Meta には検索語句が無い。
  Yahoo!・Microsoft のレポートは除外済みかどうかを出さないため、除外済みの語句も出ることがある（画面に書く）。
- プレースメント：CV0 かつ 費用 ≥ ¥1,000（Yahoo! ディスプレイの配信先URL・Microsoft の配信先サイト・Meta の配信面）。
- アセット（広告）：CV0 かつ 費用 ≥ T、または 同じ広告グループ（Meta はキャンペーン）の平均CTRの50%未満（表示1,000回以上）。
項目名の出どころ：
- Yahoo!：公式のレポート項目一覧 v20（ads-search-api-documents / ads-display-api-documents の reports/v20/jp）。
- Microsoft：bingads v13 の reporting_service（SearchQueryPerformance・PublisherUsagePerformance・AssetPerformance）。
- Meta：Graph API insights（breakdowns=publisher_platform,platform_position）。CV は build_console_data と同じ種類。
"""
from __future__ import annotations
import csv, io, json, os, sys, urllib.parse, urllib.request, urllib.error
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

PLACEMENT_MIN = 1000
CTR_RATIO = 0.5
CTR_MIN_IMP = 1000
LIMIT = 100

# 記録に出す件数（取引先の情報は入れない）。原因を分けるため：レポートが空か・読み方が合わないか・候補が無いか
STATS: dict = {}


def _count(key: str, n: int) -> None:
    STATS[key] = STATS.get(key, 0) + n


def _lines(text: str) -> int:
    return sum(1 for ln in (text or "").splitlines() if ln.strip())


def _term_stats(fam: str, rows: list, qcol: str, agg: dict, t: float) -> None:
    """検索語句が0件のとき、データが無いのか・基準に届かないのかを分ける件数（金額・語句は出さない）。"""
    _count(f"{fam} 検索語句が空の行", sum(1 for r in rows if not (r.get(qcol) or "").strip()))
    _count(f"{fam} 検索語句（キャンペーン・広告グループ・語句で重複なし）", len(agg))
    _count(f"{fam} 検索語句のうち費用が基準以上", sum(1 for v in agg.values() if v[2] >= t))
    _count(f"{fam} 検索語句のうち費用が基準以上でCV0", sum(1 for k, v in agg.items() if k[2] and v[2] >= t and v[3] == 0))
    _count(f"{fam} 検索語句のうち費用が1円以上", sum(1 for v in agg.values() if v[2] > 0))


def ms_fault_codes(ex) -> list[str]:
    """Microsoft の WebFault から、エラーの番号・種類名だけを取り出す（本文・ID は出さない）。"""
    import re
    out = []

    def walk(o, depth=0):
        if depth > 8 or o is None:
            return
        if isinstance(o, (list, tuple)):
            for x in o:
                walk(x, depth + 1)
            return
        keys = getattr(o, "__keylist__", None)
        if not keys:
            return
        for k in keys:
            v = getattr(o, k, None)
            if k in ("Code", "ErrorCode"):
                t = str(v)
                if re.fullmatch(r"[A-Za-z0-9_]{1,60}", t):
                    out.append(t)
            else:
                walk(v, depth + 1)
    walk(getattr(getattr(ex, "fault", None), "detail", None))
    return sorted(set(out))

# Yahoo! の CSV の見出し（英名・日本語のどちらでも）→ 項目名
Y_ALIAS = {
    "CAMPAIGN_NAME": {"CAMPAIGN_NAME", "キャンペーン名"}, "ADGROUP_NAME": {"ADGROUP_NAME", "広告グループ名"},
    "SEARCH_QUERY": {"SEARCH_QUERY", "検索クエリー", "検索クエリ"}, "DELIVER_URL": {"DELIVER_URL", "配信先URL"},
    "AD_ID": {"AD_ID", "広告ID"}, "AD_NAME": {"AD_NAME", "広告名"}, "AD_TITLE": {"AD_TITLE", "タイトル", "見出し"},
    "COST": {"COST", "コスト"}, "IMPS": {"IMPS", "インプレッション数"}, "CLICKS": {"CLICKS", "クリック数"},
    "CONVERSIONS": {"CONVERSIONS", "コンバージョン数"},
}


def _f(v) -> float:
    try:
        return float(str(v or "").replace(",", "").replace("¥", "").replace("%", "").strip() or 0)
    except ValueError:
        return 0.0


def yahoo_rows(text: str, fields: list[str]) -> list[dict]:
    """見出しで項目を決める。見出しが読めないときは、頼んだ順に並んでいるとみなす。合計の行は除く。"""
    rows = [r for r in csv.reader(io.StringIO(text)) if r and any((c or "").strip() for c in r)]
    if not rows:
        return []
    head = [c.strip().strip('"') for c in rows[0]]
    idx = {}
    for f in fields:
        for i, h in enumerate(head):
            if h in Y_ALIAS.get(f, {f}):
                idx[f] = i
                break
    body = rows[1:]
    if len(idx) < len(fields) and len(head) == len(fields):
        idx = {f: i for i, f in enumerate(fields)}
    out = []
    for r in body:
        first = (r[0] or "").strip()
        if first in ("合計", "Total", "総計"):
            continue
        out.append({f: (r[i].strip() if i < len(r) else "") for f, i in idx.items()})
    return out


def _cand(text, campaign, ad_group, imp, clk, cost, cv, reason, **extra):
    return {"text": text, "campaign": campaign, "adGroup": ad_group, "imp": int(imp), "clk": int(clk),
            "cost": round(cost), "cv": round(cv, 2), "reason": reason, **extra}


def low_ctr_and_cost(items, t, group_key="adGroup"):
    """items: [{text,campaign,adGroup,imp,clk,cost,cv,...}] → 候補（CV0で基準額以上・グループ平均CTRの半分未満）"""
    grp = {}
    for x in items:
        g = grp.setdefault((x["campaign"], x.get(group_key) or ""), [0, 0])
        g[0] += x["imp"]; g[1] += x["clk"]
    out = []
    for x in items:
        why = []
        if x["cv"] == 0 and x["cost"] >= t:
            why.append(f"CV0で¥{t:,}以上")
        gi, gc = grp[(x["campaign"], x.get(group_key) or "")]
        avg = gc / gi if gi else 0
        ctr = x["clk"] / x["imp"] if x["imp"] else 0
        if x["imp"] >= CTR_MIN_IMP and avg > 0 and ctr < avg * CTR_RATIO:
            unit = "広告グループ" if group_key == "adGroup" else "キャンペーン"
            why.append(f"CTR {ctr * 100:.2f}%（同じ{unit}の平均 {avg * 100:.2f}% の半分未満）")
        if why:
            out.append({**x, "cost": round(x["cost"]), "cv": round(x["cv"], 2), "reason": "・".join(why)})
    return sorted(out, key=lambda r: -r["cost"])[:LIMIT]


# ---------------- Yahoo! ----------------
def yahoo_candidates(acct: str, kind: str, s: str, e: str, t: int) -> dict:
    from fetch_yahoo_insights import _report_csv
    rec = {}
    if kind == "search":
        f = ["CAMPAIGN_NAME", "ADGROUP_NAME", "SEARCH_QUERY", "IMPS", "CLICKS", "COST", "CONVERSIONS"]
        txt = _report_csv(acct, "search", f, s, e, report_type="SEARCH_QUERY")
        rows = yahoo_rows(txt, f)
        _count("yahoo検索 検索語句レポートの行", _lines(txt)); _count("yahoo検索 検索語句の読めた行", len(rows))
        agg = {}
        for r in rows:
            k = (r.get("CAMPAIGN_NAME", ""), r.get("ADGROUP_NAME", ""), r.get("SEARCH_QUERY", ""))
            a = agg.setdefault(k, [0, 0, 0.0, 0.0])
            a[0] += _f(r.get("IMPS")); a[1] += _f(r.get("CLICKS")); a[2] += _f(r.get("COST")); a[3] += _f(r.get("CONVERSIONS"))
        _term_stats("yahoo検索", rows, "SEARCH_QUERY", agg, t)
        terms = [_cand(k[2], k[0], k[1], *v, reason=f"CV0で¥{t:,}以上") for k, v in agg.items() if k[2] and v[3] == 0 and v[2] >= t]
        rec["terms"] = sorted(terms, key=lambda r: -r["cost"])[:LIMIT]
        f2 = ["CAMPAIGN_NAME", "ADGROUP_NAME", "AD_ID", "AD_NAME", "IMPS", "CLICKS", "COST", "CONVERSIONS"]
        ads = yahoo_rows(_report_csv(acct, "search", f2, s, e, report_type="AD"), f2)
        _count("yahoo検索 広告の読めた行", len(ads))
    else:
        f = ["CAMPAIGN_NAME", "ADGROUP_NAME", "DELIVER_URL", "IMPS", "CLICKS", "COST", "CONVERSIONS"]
        rows = yahoo_rows(_report_csv(acct, "display", f, s, e), f)
        _count("yahooディスプレイ 配信先の読めた行", len(rows))
        agg = {}
        for r in rows:
            k = (r.get("CAMPAIGN_NAME", ""), r.get("ADGROUP_NAME", ""), r.get("DELIVER_URL", ""))
            a = agg.setdefault(k, [0, 0, 0.0, 0.0])
            a[0] += _f(r.get("IMPS")); a[1] += _f(r.get("CLICKS")); a[2] += _f(r.get("COST")); a[3] += _f(r.get("CONVERSIONS"))
        pls = [_cand(k[2], k[0], k[1], *v, reason=f"CV0で¥{PLACEMENT_MIN:,}以上", placement=k[2],
                     url=k[2] if k[2].startswith("http") else "")
               for k, v in agg.items() if k[2] and v[3] == 0 and v[2] >= PLACEMENT_MIN]
        rec["placements"] = sorted(pls, key=lambda r: -r["cost"])[:LIMIT]
        f2 = ["CAMPAIGN_NAME", "ADGROUP_NAME", "AD_ID", "AD_NAME", "AD_TITLE", "IMPS", "CLICKS", "COST", "CONVERSIONS"]
        ads = yahoo_rows(_report_csv(acct, "display", f2, s, e), f2)
    items = {}
    for r in ads:
        k = (r.get("CAMPAIGN_NAME", ""), r.get("ADGROUP_NAME", ""), r.get("AD_ID", "") or r.get("AD_NAME", ""))
        x = items.setdefault(k, {"text": r.get("AD_TITLE") or r.get("AD_NAME") or r.get("AD_ID", ""), "field": "広告",
                                 "campaign": k[0], "adGroup": k[1], "imp": 0, "clk": 0, "cost": 0.0, "cv": 0.0})
        x["imp"] += int(_f(r.get("IMPS"))); x["clk"] += int(_f(r.get("CLICKS")))
        x["cost"] += _f(r.get("COST")); x["cv"] += _f(r.get("CONVERSIONS"))
    rec["assets"] = low_ctr_and_cost(list(items.values()), t)
    return rec


# ---------------- Microsoft ----------------
def ms_candidates(acct: str, s: str, e: str, t: int) -> dict:
    from fetch_microsoft_insights import _run_report
    sc = "AccountThroughAdGroupReportScope"

    fails = []

    def run(rt, cols, extra=None):
        try:
            try:
                rows = _run_report(acct, rt, sc, cols, "Summary", s, e, raw=True)
            except Exception as ex0:
                # 必須の列が足りないと断られたら、ID の列を足して1回だけ頼み直す（説明書に必須の列の記載が無いため）
                if not extra or "RequiredColumnsNotSelected" not in ms_fault_codes(ex0):
                    raise
                rows = _run_report(acct, rt, sc, cols + [c for c in extra if c not in cols], "Summary", s, e, raw=True)
                _count(f"microsoft {rt} ID の列を足して取得できた", 1)
        except Exception as ex:  # 1つのレポートが落ちても、ほかのレポートは出す
            codes = ms_fault_codes(ex)
            _count(f"microsoft {rt} 失敗（{type(ex).__name__}{'・' + '/'.join(codes) if codes else ''}）", 1)
            fails.append((rt, ex))
            return None
        _count(f"microsoft {rt} の行", len(rows))
        return rows

    def agg(rows, key_col):
        m = {}
        for r in rows:
            k = (r.get("CampaignName", ""), r.get("AdGroupName", ""), r.get(key_col, ""))
            a = m.setdefault(k, [0, 0, 0.0, 0.0])
            a[0] += _f(r.get("Impressions")); a[1] += _f(r.get("Clicks")); a[2] += _f(r.get("Spend")); a[3] += _f(r.get("Conversions"))
        return m

    rec = {}
    qr = run("SearchQueryPerformanceReport", ["CampaignName", "AdGroupName", "SearchQuery", "Impressions", "Clicks", "Spend", "Conversions"])
    q = agg(qr or [], "SearchQuery")
    _term_stats("microsoft", qr or [], "SearchQuery", q, t)
    if qr is None:
        rec["termsError"] = True
    rec["terms"] = sorted([_cand(k[2], k[0], k[1], *v, reason=f"CV0で¥{t:,}以上") for k, v in q.items()
                           if k[2] and v[3] == 0 and v[2] >= t], key=lambda r: -r["cost"])[:LIMIT]
    pr = run("PublisherUsagePerformanceReport", ["CampaignName", "AdGroupName", "PublisherUrl", "Impressions", "Clicks", "Spend", "Conversions"])
    p = agg(pr or [], "PublisherUrl")
    if pr is None:
        rec["placementsError"] = True
    rec["placements"] = sorted([_cand(k[2], k[0], k[1], *v, reason=f"CV0で¥{PLACEMENT_MIN:,}以上", placement=k[2],
                                      url=("https://" + k[2]) if k[2] and not k[2].startswith("http") and "." in k[2] else "")
                                for k, v in p.items() if k[2] and v[3] == 0 and v[2] >= PLACEMENT_MIN], key=lambda r: -r["cost"])[:LIMIT]
    rows = run("AssetPerformanceReport", ["CampaignName", "AdGroupName", "AssetId", "AssetContent", "AssetType", "Impressions", "Clicks", "Spend", "Conversions"],
               extra=["AccountId", "CampaignId", "AdGroupId", "AdId"])
    if rows is None:
        rec["assetsError"] = True
    if len(fails) == 3:  # 3つとも落ちたら、口座ごとの失敗として数える
        raise fails[-1][1]
    items = {}
    for r in rows or []:
        k = (r.get("CampaignName", ""), r.get("AdGroupName", ""), r.get("AssetId", ""))
        x = items.setdefault(k, {"text": r.get("AssetContent", "")[:200], "field": r.get("AssetType", ""), "campaign": k[0],
                                 "adGroup": k[1], "imp": 0, "clk": 0, "cost": 0.0, "cv": 0.0})
        x["imp"] += int(_f(r.get("Impressions"))); x["clk"] += int(_f(r.get("Clicks")))
        x["cost"] += _f(r.get("Spend")); x["cv"] += _f(r.get("Conversions"))
    rec["assets"] = low_ctr_and_cost(list(items.values()), t)
    return rec


# ---------------- Meta ----------------
META_BASE = "https://graph.facebook.com/v21.0"
CV_ACTIONS = ("offsite_conversion.fb_pixel_lead", "lead", "complete_registration",
              "offsite_conversion.fb_pixel_complete_registration", "purchase",
              "offsite_conversion.fb_pixel_purchase")  # build_console_data.py と同じ
PLATFORM_JP = {"facebook": "Facebook", "instagram": "Instagram", "audience_network": "Audience Network",
               "messenger": "Messenger", "threads": "Threads"}
POSITION_JP = {"feed": "フィード", "story": "ストーリーズ", "instagram_stories": "ストーリーズ", "reels": "リール",
               "instagram_reels": "リール", "facebook_reels": "リール", "explore": "発見タブ", "instagram_explore": "発見タブ",
               "marketplace": "マーケットプレイス", "video_feeds": "動画フィード", "right_hand_column": "右側広告枠",
               "search": "検索結果", "an_classic": "ネイティブ・バナー・インタースティシャル", "rewarded_video": "リワード動画",
               "instream_video": "インストリーム動画", "messenger_inbox": "受信箱", "profile_feed": "プロフィールフィード"}


def _meta_get(path, params, tok):
    params = {**params, "access_token": tok}
    url = f"{META_BASE}/{path}?" + urllib.parse.urlencode(params)
    out = []
    for _ in range(20):  # ページ送り
        with urllib.request.urlopen(url, timeout=90) as r:
            j = json.loads(r.read())
        out += j.get("data", [])
        url = (j.get("paging") or {}).get("next")
        if not url:
            break
    return out


def _cv(actions) -> float:
    return sum(float(a.get("value", 0)) for a in (actions or []) if a.get("action_type") in CV_ACTIONS)


def meta_candidates(acct: str, s: str, e: str, t: int, tok: str) -> dict:
    acc = acct if acct.startswith("act_") else "act_" + acct
    tr = json.dumps({"since": s, "until": e})
    rows = _meta_get(f"{acc}/insights", {"level": "campaign", "time_range": tr, "limit": "500",
                                         "breakdowns": "publisher_platform,platform_position",
                                         "fields": "campaign_name,spend,impressions,clicks,actions"}, tok)
    pls = []
    for r in rows:
        cost, cv = float(r.get("spend", 0) or 0), _cv(r.get("actions"))
        if cv == 0 and cost >= PLACEMENT_MIN:
            pf, ps = r.get("publisher_platform", ""), r.get("platform_position", "")
            label = f"{PLATFORM_JP.get(pf, pf)}・{POSITION_JP.get(ps, ps)}"
            pls.append(_cand(label, r.get("campaign_name", ""), "", float(r.get("impressions", 0) or 0),
                             float(r.get("clicks", 0) or 0), cost, cv, reason=f"CV0で¥{PLACEMENT_MIN:,}以上", placement=label))
    ads = _meta_get(f"{acc}/insights", {"level": "ad", "time_range": tr, "limit": "500",
                                        "fields": "campaign_name,adset_name,ad_name,ad_id,spend,impressions,clicks,actions"}, tok)
    items = [{"text": a.get("ad_name", "") or a.get("ad_id", ""), "field": "広告", "campaign": a.get("campaign_name", ""),
              "adGroup": a.get("adset_name", ""), "imp": int(float(a.get("impressions", 0) or 0)),
              "clk": int(float(a.get("clicks", 0) or 0)), "cost": float(a.get("spend", 0) or 0), "cv": _cv(a.get("actions"))}
             for a in ads]
    return {"placements": sorted(pls, key=lambda r: -r["cost"])[:LIMIT],
            "assets": low_ctr_and_cost(items, t, group_key="campaignOnly")}
