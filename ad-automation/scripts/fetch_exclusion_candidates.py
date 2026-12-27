#!/usr/bin/env python3
"""除外候補の一覧（Google広告・直近30日）→ console/exclusions.json。読み取りのみ。

修正依頼 #12（2026-11-12 田上）「除外候補が一覧でまとまっているように（プレースメント・検索語句・アセット）」への対応。
2026-12-25 秋葉さん「Googleだけで12すすめて」→ まず Google のみ（Yahoo!・Meta・Microsoft はこのあと）。

候補にする決まり（全社既定値・要確認。CLAUDE.md §2.1 に合わせる）：
- 基準額 T ＝ その口座の目標CPA（各社の目標設定）。未設定なら ¥3,000。
- 検索語句：CV0 かつ 費用 ≥ T。すでに除外済みの語句は出さない。
- プレースメント（ディスプレイ・動画の配信先）：CV0 かつ 費用 ≥ ¥1,000。
  P-MAX の配信先は Google が費用・クリックを出さないため入らない。
- アセット（配信中の広告のもの）：次のどれか
  ① Google の評価が「低」 ② CV0 かつ 費用 ≥ T ③ 同じ広告グループ・同じ種類の平均CTRの50%未満（表示1,000回以上）。
この一覧は見るためだけ。除外・停止は担当が Google広告の画面で行う（コンソールからは何も変えない）。
記録（公開の実行の記録）には件数だけを出す（adops_log）。
"""
from __future__ import annotations
import json, re, sys, datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fetch_daily_series import load_env, google_service  # noqa: E402
from adops_log import detail, err  # noqa: E402
from fetch_asset_performance import FIELD_JP  # noqa: E402

PROJ = Path(__file__).resolve().parent.parent
OUT = PROJ / "console" / "exclusions.json"
DEFAULT_T = 3000       # 目標CPAが無いときの基準額（全社既定値）
PLACEMENT_MIN = 1000   # プレースメントの基準額（全社既定値）
CTR_RATIO = 0.5        # CLAUDE.md §2.1「CTR が同キャンペーン平均の50%未満」
CTR_MIN_IMP = 1000
LIMIT = 100            # 1口座・1種類あたりの上限（費用の多い順）


def _name(v) -> str:
    return getattr(v, "name", "") or str(v or "")


def terms(ga, cid, dr, t):
    q = ("SELECT search_term_view.search_term, search_term_view.status, campaign.name, ad_group.name, "
         "metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversions "
         f"FROM search_term_view WHERE segments.date {dr} AND metrics.conversions = 0 "
         f"AND metrics.cost_micros >= {int(t * 1e6)} ORDER BY metrics.cost_micros DESC LIMIT 500")
    out = []
    for r in ga.search(customer_id=cid, query=q):
        st = _name(r.search_term_view.status)
        if st in ("EXCLUDED", "ADDED_EXCLUDED"):
            continue
        m = r.metrics
        out.append({"text": r.search_term_view.search_term, "campaign": r.campaign.name, "adGroup": r.ad_group.name,
                    "imp": int(m.impressions or 0), "clk": int(m.clicks or 0), "cost": round((m.cost_micros or 0) / 1e6),
                    "cv": 0, "added": st == "ADDED", "reason": f"CV0で¥{t:,}以上"})
        if len(out) >= LIMIT:
            break
    return out


def placements(ga, cid, dr):
    q = ("SELECT detail_placement_view.display_name, detail_placement_view.placement, detail_placement_view.target_url, "
         "detail_placement_view.placement_type, campaign.name, campaign.advertising_channel_type, ad_group.name, "
         "metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversions "
         f"FROM detail_placement_view WHERE segments.date {dr} AND metrics.conversions = 0 "
         f"AND metrics.cost_micros >= {int(PLACEMENT_MIN * 1e6)} ORDER BY metrics.cost_micros DESC LIMIT {LIMIT}")
    out = []
    for r in ga.search(customer_id=cid, query=q):
        p, m = r.detail_placement_view, r.metrics
        out.append({"text": p.display_name or p.placement, "placement": p.placement, "url": p.target_url or "",
                    "ptype": _name(p.placement_type), "channel": _name(r.campaign.advertising_channel_type),
                    "campaign": r.campaign.name, "adGroup": r.ad_group.name,
                    "imp": int(m.impressions or 0), "clk": int(m.clicks or 0), "cost": round((m.cost_micros or 0) / 1e6),
                    "cv": 0, "reason": f"CV0で¥{PLACEMENT_MIN:,}以上"})
    return out


def assets(ga, cid, dr, t):
    q = ("SELECT asset.resource_name, asset.type, asset.name, asset.text_asset.text, asset.image_asset.full_size.url, "
         "asset.youtube_video_asset.youtube_video_id, asset.youtube_video_asset.youtube_video_title, "
         "ad_group_ad_asset_view.field_type, ad_group_ad_asset_view.performance_label, "
         "campaign.name, ad_group.id, ad_group.name, "
         "metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversions "
         f"FROM ad_group_ad_asset_view WHERE segments.date {dr} AND ad_group_ad_asset_view.enabled = TRUE "
         "AND ad_group_ad.status = 'ENABLED' AND metrics.impressions > 0")
    m = {}
    for r in ga.search(customer_id=cid, query=q):
        a, v = r.asset, r.ad_group_ad_asset_view
        key = (a.resource_name, str(r.ad_group.id), _name(v.field_type))
        e = m.setdefault(key, {"campaign": r.campaign.name, "adGroup": r.ad_group.name, "agId": str(r.ad_group.id),
                               "field": FIELD_JP.get(_name(v.field_type), _name(v.field_type)),
                               "text": a.text_asset.text or a.youtube_video_asset.youtube_video_title or a.name or "",
                               "img": a.image_asset.full_size.url or "", "video": a.youtube_video_asset.youtube_video_id or "",
                               "label": "", "imp": 0, "clk": 0, "cost": 0.0, "cv": 0.0})
        lb = _name(v.performance_label)
        if lb and lb not in ("UNSPECIFIED", "UNKNOWN"):
            e["label"] = lb
        mt = r.metrics
        e["imp"] += int(mt.impressions or 0); e["clk"] += int(mt.clicks or 0)
        e["cost"] += (mt.cost_micros or 0) / 1e6; e["cv"] += float(mt.conversions or 0)
    # 同じ広告グループ・同じ種類の平均CTR
    grp = {}
    for e in m.values():
        g = grp.setdefault((e["agId"], e["field"]), [0, 0])
        g[0] += e["imp"]; g[1] += e["clk"]
    out = []
    for e in m.values():
        why = []
        if e["label"] == "LOW":
            why.append("Googleの評価が「低」")
        if e["cv"] == 0 and e["cost"] >= t:
            why.append(f"CV0で¥{t:,}以上")
        gi, gc = grp[(e["agId"], e["field"])]
        avg = gc / gi if gi else 0
        ctr = e["clk"] / e["imp"] if e["imp"] else 0
        if e["imp"] >= CTR_MIN_IMP and avg > 0 and ctr < avg * CTR_RATIO:
            why.append(f"CTR {ctr * 100:.2f}%（同じ広告グループ・種類の平均 {avg * 100:.2f}% の半分未満）")
        if why:
            out.append({**{k: e[k] for k in ("campaign", "adGroup", "field", "text", "img", "video", "imp", "clk")},
                        "text": e["text"][:200], "cost": round(e["cost"]), "cv": round(e["cv"], 2), "reason": "・".join(why)})
    out.sort(key=lambda x: -x["cost"])
    return out[:LIMIT]


def _t(acc_list, client, media):
    a = next((x for x in acc_list if x.get("client") == client and x.get("media") == media), {})
    tgt = a.get("target")
    return (int(tgt), "目標CPA") if isinstance(tgt, (int, float)) and tgt > 0 else (DEFAULT_T, "全社既定値")


def other_media(accs, s, e, out) -> int:
    """Yahoo!・Microsoft・Meta（2026-12-25 秋葉さん「その後Yahoo! Meta Microsoftも」）。失敗しても Google の分は出す。"""
    import os
    import exclusion_other_media as om
    ng = 0

    def put(client, media, t, src, fn):
        nonlocal ng
        rec = {"threshold": t, "thresholdSrc": src, "placementMin": om.PLACEMENT_MIN}
        try:
            rec.update(fn())
        except Exception as ex:
            ng += 1
            for k in ("terms", "placements", "assets"):
                rec.setdefault(k + "Error", True)
            print(f"  取得失敗（{media}）: {err(ex)}")
            detail(f"    {client} {media}: {str(ex)[:160]}")
        out[f"{client}|{media}"] = rec

    try:
        from media_accounts import load as load_media_accounts
    except Exception as ex:
        print("media_accounts 読込不可:", err(ex)); load_media_accounts = None
    # Yahoo!（検索・ディスプレイ）
    try:
        from fetch_yahoo_insights import yahoo_enabled
        if load_media_accounts and yahoo_enabled():
            for y in load_media_accounts("yahoo") or []:
                client, acct, kind = y.get("client"), str(y.get("accountId") or ""), (y.get("kind") or "search")
                if not client or not acct:
                    continue
                media = "yahoo_display" if kind == "display" else "yahoo_search"
                t, src = _t(accs, client, media)
                put(client, media, t, src, lambda: om.yahoo_candidates(acct, kind, s, e, t))
        else:
            print("Yahoo!は接続情報が無いためスキップ")
    except Exception as ex:
        ng += 1; print("Yahoo!の除外候補を取れず:", err(ex))
    # Microsoft
    try:
        from fetch_microsoft_insights import ms_enabled
        if load_media_accounts and ms_enabled():
            default_cid = os.environ.get("MS_ADS_CUSTOMER_ID", "")
            try:
                for m in load_media_accounts("microsoft") or []:
                    client, acct = m.get("client"), str(m.get("accountId") or "")
                    if not client or not acct:
                        continue
                    os.environ["MS_ADS_CUSTOMER_ID"] = str(m.get("customerId") or default_cid)
                    t, src = _t(accs, client, "microsoft")
                    put(client, "microsoft", t, src, lambda: om.ms_candidates(acct, s, e, t))
            finally:
                os.environ["MS_ADS_CUSTOMER_ID"] = default_cid
        else:
            print("Microsoftは接続情報が無いためスキップ")
    except Exception as ex:
        ng += 1; print("Microsoftの除外候補を取れず:", err(ex))
    # Meta
    tok = os.environ.get("SOFCOM_META_SYSTEM_USER_TOKEN", "").strip()
    if tok:
        for a in accs:
            if a.get("media") != "meta" or not a.get("acct") or a.get("status") == "error":
                continue
            client, acct = a["client"], str(a["acct"])
            t, src = _t(accs, client, "meta")
            put(client, "meta", t, src, lambda: om.meta_candidates(acct, s, e, t, tok))
    else:
        print("Metaは接続情報が無いためスキップ")
    for k in sorted(om.STATS):  # 件数だけ（取引先の情報は入れない）
        print(f"  {k}: {om.STATS[k]}")
    return ng


def main():
    load_env()
    dpath = PROJ / "console" / "data.json"
    if not dpath.exists():
        print("console/data.json が無い（先に取得を実行）"); raise SystemExit(1)
    accounts = [a for a in json.loads(dpath.read_text(encoding="utf-8")).get("accounts", [])
                if a.get("media") == "google" and a.get("acct")]
    today = datetime.date.today()
    s, e = today - datetime.timedelta(days=30), today - datetime.timedelta(days=1)
    dr = f"BETWEEN '{s.isoformat()}' AND '{e.isoformat()}'"
    try:
        ga = google_service()
    except Exception as ex:
        print("Google接続不可のためスキップ:", err(ex)); return
    out, ng = {}, 0
    for a in accounts:
        cid = re.sub(r"\D", "", a["acct"])
        tgt = a.get("target")
        t = int(tgt) if isinstance(tgt, (int, float)) and tgt > 0 else DEFAULT_T
        rec = {"threshold": t, "thresholdSrc": "目標CPA" if isinstance(tgt, (int, float)) and tgt > 0 else "全社既定値",
               "placementMin": PLACEMENT_MIN}
        for kind, fn in (("terms", lambda: terms(ga, cid, dr, t)), ("placements", lambda: placements(ga, cid, dr)),
                         ("assets", lambda: assets(ga, cid, dr, t))):
            try:
                rec[kind] = fn()
            except Exception as ex:
                ng += 1
                rec[kind + "Error"] = True
                print(f"  取得失敗（google・{kind}）: {err(ex)}")
                detail(f"    {a['client']} {kind}: {str(ex)[:160]}")
        out[f"{a['client']}|google"] = rec
    ng += other_media(json.loads(dpath.read_text(encoding="utf-8")).get("accounts", []), s.isoformat(), e.isoformat(), out)
    OUT.write_text(json.dumps({"generated": datetime.datetime.now().strftime("%Y-%m-%d %H:%M"),
                               "period": f"{s.isoformat()}〜{e.isoformat()}", "byAccount": out},
                              ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    for fam in ("google", "yahoo", "meta", "microsoft"):
        vs = [v for k, v in out.items() if k.split("|")[-1].startswith(fam)]
        if not vs:
            continue
        n = {k: sum(len(v.get(k, [])) for v in vs) for k in ("terms", "placements", "assets")}
        print(f"console/exclusions.json {fam}: {len(vs)}口座 / 検索語句{n['terms']}件・プレースメント{n['placements']}件・"
              f"アセット{n['assets']}件")
    print(f"console/exclusions.json 出力: {len(out)}口座 / 失敗{ng}件")


if __name__ == "__main__":
    main()
