import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Bell, AlertTriangle, Check, X, Circle, TrendingUp, TrendingDown, Zap,
  ChevronRight, ShieldCheck, LayoutDashboard, Cable, Table2, KeyRound, Star,
  Users, ArrowLeft, Target, Clock,
} from "lucide-react";

// ===== sample data（ダミー / 実データは Google Ads・Meta から供給） =====
const SAMPLE_DATA = [
  { id: 1, client: "エムライフ物販", tier: "large", monthly: 1800000, media: "google", acct: "742-118-9930", status: "ok", tokenDays: 55, cp: 8, sync: "今朝 09:00", spend: 341000, cpa: 3100, target: 3200, roas: 4.6, cv: 110, ctr: 4.1, is: 74 },
  { id: 2, client: "エムライフ物販", tier: "large", monthly: 1800000, media: "meta", acct: "act_60417", status: "ok", tokenDays: 999, cp: 6, sync: "今朝 09:00", spend: 288000, cpa: 2900, target: 3200, roas: 5.0, cv: 99, ctr: 1.8, is: null },
  { id: 5, client: "ミナト水産EC", tier: "large", monthly: 1200000, media: "google", acct: "901-334-7781", status: "ok", tokenDays: 60, cp: 7, sync: "今朝 09:00", spend: 189000, cpa: 2800, target: 3000, roas: 5.1, cv: 67, ctr: 4.4, is: 79 },
  { id: 6, client: "ミナト水産EC", tier: "large", monthly: 1200000, media: "meta", acct: "act_33019", status: "ok", tokenDays: 999, cp: 5, sync: "今朝 09:00", spend: 156000, cpa: 2600, target: 3000, roas: 5.4, cv: 60, ctr: 2.3, is: null },
  { id: 7, client: "ヤマト保険相談", tier: "large", monthly: 1500000, media: "google", acct: "220-556-1043", status: "ok", tokenDays: 33, cp: 10, sync: "今朝 09:00", spend: 267000, cpa: 9800, target: 8000, roas: null, cv: 27, ctr: 1.7, is: 47 },
  { id: 8, client: "ソラ旅行", tier: "mid", monthly: 900000, media: "google", acct: "418-902-2277", status: "ok", tokenDays: 48, cp: 6, sync: "今朝 09:00", spend: 198000, cpa: 4700, target: 4500, roas: 3.8, cv: 42, ctr: 3.6, is: 66 },
  { id: 9, client: "ソラ旅行", tier: "mid", monthly: 900000, media: "meta", acct: "act_71554", status: "ok", tokenDays: 999, cp: 4, sync: "今朝 09:00", spend: 175000, cpa: 4400, target: 4500, roas: 4.1, cv: 40, ctr: 1.9, is: null },
  { id: 10, client: "サクラ不動産", tier: "mid", monthly: 600000, media: "meta", acct: "act_20881", status: "ok", tokenDays: 999, cp: 5, sync: "今朝 09:00", spend: 210000, cpa: 6100, target: 6000, roas: 2.8, cv: 34, ctr: 1.4, is: null },
  { id: 11, client: "アオヤマ歯科クリニック", tier: "small", monthly: 450000, media: "google", acct: "677-421-8890", status: "ok", tokenDays: 52, cp: 4, sync: "今朝 09:00", spend: 182000, cpa: 4200, target: 4000, roas: 3.1, cv: 43, ctr: 3.4, is: 68 },
  { id: 12, client: "アオヤマ歯科クリニック", tier: "small", monthly: 450000, media: "meta", acct: "act_50213", status: "ok", tokenDays: 999, cp: 3, sync: "今朝 09:00", spend: 96000, cpa: 5800, target: 4500, roas: 2.2, cv: 16, ctr: 1.1, is: null },
  { id: 13, client: "リクルートボックス採用", tier: "small", monthly: 400000, media: "google", acct: "339-771-6650", status: "ok", tokenDays: 29, cp: 5, sync: "今朝 09:00", spend: 154000, cpa: 8900, target: 7000, roas: null, cv: 17, ctr: 2.2, is: 51 },
  { id: 14, client: "フジ運送", tier: "small", monthly: 350000, media: "google", acct: "812-004-3391", status: "ok", tokenDays: 44, cp: 3, sync: "今朝 09:00", spend: 120000, cpa: 6600, target: 6000, roas: null, cv: 18, ctr: 2.0, is: 58 },
  { id: 15, client: "ノザワ整骨院", tier: "small", monthly: 250000, media: "meta", acct: "act_19007", status: "ok", tokenDays: 999, cp: 2, sync: "今朝 09:00", spend: 88000, cpa: 3300, target: 3500, roas: 3.6, cv: 27, ctr: 2.0, is: null },
  { id: 16, client: "カワイ楽器教室", tier: "small", monthly: 200000, media: "google", acct: "556-330-2218", status: "ok", tokenDays: 37, cp: 2, sync: "今朝 09:00", spend: 52000, cpa: 5100, target: 5000, roas: null, cv: 10, ctr: 2.5, is: 61 },
  { id: 17, client: "トキワ学習塾", tier: "small", monthly: 220000, media: "google", acct: "104-889-5567", status: "ok", tokenDays: 50, cp: 3, sync: "今朝 09:00", spend: 44000, cpa: 3800, target: 4000, roas: null, cv: 11, ctr: 2.8, is: 70 },
  { id: 18, client: "トキワ学習塾", tier: "small", monthly: 220000, media: "meta", acct: "act_44120", status: "error", tokenDays: 0, cp: 1, sync: "3日前", spend: 39000, cpa: 0, target: 4000, roas: 0, cv: 0, ctr: 0.6, is: null },
  { id: 19, client: "みどり工務店", tier: "small", monthly: 180000, media: "google", acct: "778-221-9934", status: "ok", tokenDays: 46, cp: 2, sync: "今朝 09:00", spend: 78000, cpa: 12400, target: 10000, roas: null, cv: 6, ctr: 1.9, is: 42 },
  { id: 20, client: "セント動物病院", tier: "small", monthly: 210000, media: "meta", acct: "act_66512", status: "ok", tokenDays: 999, cp: 2, sync: "今朝 09:00", spend: 71000, cpa: 4900, target: 5000, roas: 3.0, cv: 14, ctr: 1.5, is: null },
];

const SAMPLE_PROPOSALS = [
  { id: "p1", client: "トキワ学習塾", media: "meta", kind: "配信停止", cur: "CV 0件（7日）で ¥39,000 消化", next: "キャンペーンを一時停止", reason: "7日間CV0、CTRも0.6%と低くクリエイティブ疲弊。停止して原因を精査すべき。", severity: "critical", twoStep: false },
  { id: "p3", client: "みどり工務店", media: "google", kind: "除外KW追加", cur: "「無料 diy」等 3語がCV0で費用消化", next: "除外KWに3語を追加", reason: "情報収集目的の語が費用の28%を占有。除外でCPAを目標¥10,000に近づく見込み。", severity: "warning", twoStep: false },
  { id: "p4", client: "ヤマト保険相談", media: "google", kind: "入札調整", cur: "CPA ¥9,800（目標比 +22%）", next: "上限CPAを ¥8,500 に引き下げ", reason: "CPAが目標を22%超過。大型のため二段階承認が必要。", severity: "warning", twoStep: true },
  { id: "p5", client: "アオヤマ歯科クリニック", media: "meta", kind: "クリエイティブ差し替え", cur: "訴求A：CTR 1.1%（低下傾向）", next: "新コピー2案を下書き作成（PAUSED）", reason: "主力のCTRが2週間で1.6%→1.1%へ低下。トーン&マナーに沿った新案を提案。", severity: "info", twoStep: false },
];

const yen = (n) => (n == null ? "—" : "¥" + n.toLocaleString("ja-JP"));
const num = (n) => (n == null ? "—" : n.toLocaleString("ja-JP"));
const man = (n) => (n ? (n / 10000).toLocaleString("ja-JP") + "万" : "—");
const SEV = {
  critical: { label: "要対応", dot: "#dc2626", chip: "#fef2f2", chipText: "#b91c1c" },
  warning: { label: "注意", dot: "#d97706", chip: "#fffbeb", chipText: "#b45309" },
  info: { label: "提案", dot: "#0891b2", chip: "#ecfdf5", chipText: "#0891b2" },
};
const CONN = {
  ok: { label: "正常", c: "#0891b2", bg: "#ecfdf5" },
  warn: { label: "期限接近", c: "#d97706", bg: "#fffbeb" },
  error: { label: "エラー", c: "#dc2626", bg: "#fef2f2" },
};
const HC = { good: "#0891b2", unset: "#94a3b8", warning: "#d97706", critical: "#dc2626" };
const HLABEL = { good: "良好", unset: "目標未設定", warning: "注意", critical: "要対応" };
const cpcOf = (c) => (c.metrics && c.metrics.d7 ? c.metrics.d7.cpc : null);
const cpcOver = (c) => { const mx = c.bench && c.bench.cpcMax, v = cpcOf(c); return mx && v && v > mx; };
// 健全性判定：CV0(critical)／CPA超過・CPC超過・IS低下(warning)／目標未設定は判定不可(unset＝良好にしない)／それ以外good
const healthOf = (c) => {
  if (c.cv === 0 && (c.spend || 0) > 0) return "critical";
  if ((c.target && c.cpa > c.target * 1.15) || cpcOver(c) || (c.is != null && c.is < 50)) return "warning";
  if (!c.target && (c.spend || 0) > 0) return "unset";
  return "good";
};
const RANK = { good: 0, unset: 1, warning: 2, critical: 3 };
const rankToHk = (r) => (r >= 3 ? "critical" : r === 2 ? "warning" : r === 1 ? "unset" : "good");
// 配信ステータス：直近7日にインプレッション（or 消化）があれば配信中、無ければ停止中
const deliveryOf = (c) => { const m = (c.metrics && c.metrics.d7) || {}; return ((m.imp || 0) > 0 || (m.spend || 0) > 0) ? "active" : "paused"; };
// 顧客レポート（Report GLASS / Netlify）へのリンク。クライアント提出レポートはReport GLASSに一本化。
// コンソールの「簡易分析」タブは社内確認用（混同回避のため"レポート"表記を避ける）。
// 表の見出し行の色（修正依頼 2026-11-12 #13「表の上のまとまりを背景色で分かりやすく」）。本文の行と見分けがつく濃さにする
const TH_BG = "#dbe9ef", TH_FG = "#1e3a46";
const AD_REPORT_URL = "https://report-glass.onrender.com/";
// 社別レポート（Render版・Googleログイン）。slug は data.json の reportSlug（REPORT GLASSの対応表由来）。無ければ管理画面トップ。
const reportGlassUrl = (client, accts) => {
  const a = (accts || []).find((x) => x.client === client && x.reportSlug);
  return a ? `${AD_REPORT_URL}${a.reportSlug}/index.html` : AD_REPORT_URL;
};

// 媒体（Google広告/Meta広告マネージャ）の該当ページURL。alertの種類(kind)から「修正する画面」を選ぶ。
const onlyDigits = (s) => (s || "").replace(/\D/g, "");
function googleSection(kind) {
  const k = kind || "";
  if (/検索クエリ|不要検索|除外/.test(k)) return "keywords/searchterms";   // 検索語句（除外KW追加）
  if (/CTR|クリエイティブ|広告文|LP/.test(k)) return "ads";                 // 広告
  if (/コンバージョン|計測/.test(k)) return "conversions";                 // コンバージョン設定
  if (/アセット|広告表示オプション/.test(k)) return "assetgroup";           // アセット
  if (/CPC|品質スコア|キーワード|入札/.test(k)) return "keywords";          // キーワード
  if (/インプ|消化|予算|停止|アカウント整理|配信|再配分/.test(k)) return "campaigns"; // キャンペーン（予算/配信）
  return "overview";
}
function platformUrl(media, acct, mcc, kind) {
  const d = onlyDigits(acct);
  if (!d) return null;
  if (media === "google") return `https://ads.google.com/aw/${googleSection(kind)}?__c=${onlyDigits(mcc)}&uscid=${d}`;
  if (media === "meta") return `https://adsmanager.facebook.com/adsmanager/manage/campaigns?act=${d}`;
  // LINEヤフー広告：検索/ディスプレイで管理画面が別。アカウントIDでキャンペーン管理へ。
  if (media === "yahoo_search") return `https://ads-search.yahoo.co.jp/#/campaigns?accountId=${d}`;
  if (media === "yahoo_display") return `https://ads-display.yahoo.co.jp/#/campaigns?accountId=${d}`;
  return null;
}
// 媒体キー→表示ラベル/系統。yahoo_search/yahoo_display はまとめて "yahoo" 扱い（フィルタ用）。
// トークンの残り日数・稼働本数は、測っている媒体だけ数字を出す（測っていないのに「残 null日」「0本」と出ていた・2026-12-14）
// トークン：Meta だけ残り日数を測る（999＝無期限）。Google・Yahoo!・Microsoft は測っていないので「—」
// 稼働本数：Google・Meta だけ数える。Yahoo!・Microsoft は数えていないので「—」
// アラートが最初に出た日時（monitor.py の since・修正依頼 #22）："2026-12-14 08:35 JST" → "12/14 08:35"
function sinceLabel(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}:\d{2})/.exec(v || "");
  return m ? `${Number(m[2])}/${Number(m[3])} ${m[4]}` : v;
}
function tokLabel(c) {
  if (c.tokenDays == null) return "—";
  return c.tokenDays >= 999 ? "無期限" : c.tokenDays === 0 ? "失効" : `残 ${c.tokenDays}日`;
}
function cpLabel(c) {
  return c.cp == null || /^(yahoo|microsoft)/.test(c.media || "") ? "—" : `${c.cp}本`;
}
function mediaFamily(m) { return (m || "").indexOf("yahoo") === 0 ? "yahoo" : m; }
function DeliveryBadge({ c }) {
  const on = deliveryOf(c) === "active";
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10.5, fontWeight: 700, padding: "2px 8px", borderRadius: 999, background: on ? "#ecfdf5" : "#f1f5f4", color: on ? "#0891b2" : "#64748b" }}>
      <Circle size={7} fill={on ? "#0891b2" : "#94a3b8"} color={on ? "#0891b2" : "#94a3b8"} />{on ? "配信中" : "停止中"}
    </span>
  );
}
function alertsOf(accts) {
  const out = [];
  accts.forEach((c) => {
    if (c.cv === 0 && c.spend > 0) out.push({ sev: "critical", media: c.media, msg: `CV 0件で ${yen(c.spend)} 消化` });
    else if (c.target && c.cpa > c.target * 1.15) out.push({ sev: "warning", media: c.media, msg: `CPA ${yen(c.cpa)}（+${Math.round((c.cpa / c.target - 1) * 100)}%）` });
    else if (c.is != null && c.is < 50) out.push({ sev: "warning", media: c.media, msg: `IS ${c.is}%（機会損失大）` });
    if (cpcOver(c)) out.push({ sev: "warning", media: c.media, msg: `CPC ${yen(cpcOf(c))}（上限${yen(c.bench.cpcMax)}超）` });
    if (c.status === "error") out.push({ sev: "critical", media: c.media, msg: "接続エラー（トークン失効）" });
    else if (c.status === "warn") out.push({ sev: "warning", media: c.media, msg: `トークン期限接近（残${c.tokenDays}日）` });
  });
  return out;
}
const worstHealth = (accts) => accts.reduce((w, c) => Math.max(w, RANK[healthOf(c)]), 0);

export default function AdOpsConsole() {
  const [view, setView] = useState("dash");
  const [media, setMedia] = useState("all");
  const [flagFilter, setFlagFilter] = useState("all");
  const [clientFilter, setClientFilter] = useState("all");
  const [proposals, setProposals] = useState(SAMPLE_PROPOSALS);
  const [openClient, setOpenClient] = useState(null);
  const [clientTab, setClientTab] = useState("seika"); // クライアントページ内タブ：成果/目標/アカウント/契約
  const [chTab, setChTab] = useState("total"); // 成果の中のタブ：全体/Google/Meta/Yahoo!/Microsoft（社を移ったら全体に戻す）
  const [rgTabs, setRgTabs] = useState([]);
  useEffect(() => { setChTab("total"); setRgTabs([]); }, [openClient]);
  const [DATA, setDATA] = useState(SAMPLE_DATA);
  const [dataInfo, setDataInfo] = useState(null);
  const [targets, setTargets] = useState({});
  const [history, setHistory] = useState([]);
  const [operator, setOperator] = useState("");
  const [alertOps, setAlertOps] = useState({});
  const [approvals, setApprovals] = useState({});
  const [listMonth, setListMonth] = useState(() => new Date().toISOString().slice(0, 7)); // 契約一覧の対象月
  const [reportClient, setReportClient] = useState(""); // レポートタブの対象クライアント
  const [reportMonth, setReportMonth] = useState(""); // レポートタブの対象月（既定＝先月）
  const [budgets, setBudgets] = useState({}); // クライアント別 契約予算（媒体別内訳＋月次の変更/追加）
  const [mediaAccounts, setMediaAccounts] = useState({ list: [] }); // 担当者が追加した Yahoo!/Microsoft のアカウント（共有KV）
  const [showLog, setShowLog] = useState(false);
  useEffect(() => {
    try {
      setTargets(JSON.parse(localStorage.getItem("adops_targets") || "{}"));
      setHistory(JSON.parse(localStorage.getItem("adops_targets_history") || "[]"));
      setOperator(localStorage.getItem("adops_operator") || "");
      setAlertOps(JSON.parse(localStorage.getItem("adops_alert_ops") || "{}"));
      setApprovals(JSON.parse(localStorage.getItem("adops_approvals") || "{}"));
      setBudgets(JSON.parse(localStorage.getItem("adops_budgets") || "{}"));
    } catch (e) {}
  }, []);

  // 共有ストレージ(Cloudflare KV)：目標設定・アラート対応・承認をスタッフ間で同期。KV未バインド時はlocalStorageのまま。
  const putState = (section, data) => {
    fetch(`./api/state/${section}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).catch(() => {});
  };
  const applyShared = (j) => {
    if (!j || j.error) return false; // kv_unbound 等 → 共有なし
    if (j.targets) setTargets(j.targets);
    if (Array.isArray(j.targetsHistory)) setHistory(j.targetsHistory);
    if (j.alertOps) setAlertOps(j.alertOps);
    if (j.approvals) setApprovals(j.approvals);
    if (j.budgets) setBudgets(j.budgets);
    if (j.mediaAccounts && Array.isArray(j.mediaAccounts.list)) setMediaAccounts(j.mediaAccounts);
    if (j.changeLog && Array.isArray(j.changeLog.entries)) setChangeLog(j.changeLog);
    return true;
  };
  useEffect(() => {
    // 起動時：KVから共有状態を読み込み。空なら手元(localStorage)を初回移行としてKVへ。
    fetch("./api/state", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => {
      if (!j || j.error) return;
      const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || d); } catch (e) { return JSON.parse(d); } };
      const has = (o) => o && (Array.isArray(o) ? o.length : Object.keys(o).length);
      if (has(j.targets)) setTargets(j.targets); else { const t = ls("adops_targets", "{}"); if (has(t)) putState("targets", t); }
      if (has(j.targetsHistory)) setHistory(j.targetsHistory); else { const h = ls("adops_targets_history", "[]"); if (has(h)) putState("targetsHistory", h); }
      if (has(j.alertOps)) setAlertOps(j.alertOps); else { const a = ls("adops_alert_ops", "{}"); if (has(a)) putState("alertOps", a); }
      if (has(j.approvals)) setApprovals(j.approvals); else { const a = ls("adops_approvals", "{}"); if (has(a)) putState("approvals", a); }
      if (has(j.budgets)) setBudgets(j.budgets); else { const bg = ls("adops_budgets", "{}"); if (has(bg)) putState("budgets", bg); }
      if (j.mediaAccounts && Array.isArray(j.mediaAccounts.list)) setMediaAccounts(j.mediaAccounts);
      if (j.changeLog && Array.isArray(j.changeLog.entries)) setChangeLog(j.changeLog);
    }).catch(() => {});
    // 定期同期：45秒ごとに共有状態を取得（他スタッフの変更を自分の画面へ反映）
    const id = setInterval(() => {
      fetch("./api/state", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then(applyShared).catch(() => {});
    }, 45000);
    return () => clearInterval(id);
  }, []);
  // アラート対応（確認済み/様子見/メモ）— localStorage＋共有(KV)に保存
  // 媒体アカウントの追加/削除（共有KVのみ。localStorageには持たない＝全員で同じ一覧）
  // 担当者が追加した Yahoo!/Microsoft のアカウント。保存の入口（_worker.js）が形と識別名の結び付けを検査するので、
  // 結果を見てから画面に反映する（拒否されたら理由を出し、画面は元のまま）。confirmSlug＝既存の識別名への明示の結び付け。
  const MEDIA_SAVE_ERR = { slug_bound: "この識別名には別のアカウントが結び付いています", slug_other_client: "この識別名は別のクライアント名で使われています", bad_slug: "識別名の形が正しくありません", duplicate_account: "同じアカウントがすでに登録されています", account_id_shape: "アカウントIDの桁がこの媒体の形と合いません", customer_id_shape: "Microsoftの顧客IDの桁が合いません" };
  const saveMediaAccounts = (list, confirmSlug) => {
    const next = { list };
    const q = confirmSlug ? `?confirmSlug=${encodeURIComponent(confirmSlug)}` : "";
    return fetch(`./api/state/mediaAccounts${q}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next) })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (r.ok && !j.error) { setMediaAccounts(next); return true; }
        if (j.error === "kv_unbound") { setMediaAccounts(next); return true; } // 共有なし（手元確認時）
        window.alert(`保存できませんでした：${MEDIA_SAVE_ERR[j.error] || j.error || r.status}`);
        return false;
      })
      .catch(() => { window.alert("保存できませんでした（通信エラー）"); return false; });
  };
  const saveAlertOps = (next) => { setAlertOps(next); try { localStorage.setItem("adops_alert_ops", JSON.stringify(next)); } catch (e) {} putState("alertOps", next); };
  const setAlertOp = (key, patch) => {
    const cur = alertOps[key] || {};
    saveAlertOps({ ...alertOps, [key]: { ...cur, ...patch, at: new Date().toLocaleString("ja-JP"), by: (operator || "").trim() || "担当" } });
  };
  const clearAlertOp = (key) => { const n = { ...alertOps }; delete n[key]; saveAlertOps(n); };
  // 履歴の記録の保存：保存の直前に共有の最新を読み直し、自分の1件だけを足す・消す（ほかの人の記録を上書きしない）
  const saveChangeLog = (fn) => fetch("./api/state", { cache: "no-store" }).then((r) => (r.ok ? r.json() : Promise.reject(new Error("read")))).then((j) => {
    const cur = (j && j.changeLog && Array.isArray(j.changeLog.entries)) ? j.changeLog : { entries: [] };
    const next = { entries: fn(cur.entries) };
    return fetch("./api/state/changeLog", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next) })
      .then((r) => r.json().catch(() => ({})).then((b) => { if (!r.ok) throw new Error(b.error || `HTTP ${r.status}`); setChangeLog(next); return true; }));
  });
  const saveOperator = (v) => { setOperator(v); try { localStorage.setItem("adops_operator", v); } catch (e) {} };
  const saveTargets = (t) => {
    // 変更差分を履歴に記録（誰が・いつ・何を・変更前後の値）— CLAUDE.md §4
    const at = new Date().toLocaleString("ja-JP");
    const by = (operator || "").trim() || "担当";
    const names = new Set([...Object.keys(targets), ...Object.keys(t)]);
    const entries = [];
    names.forEach((name) => {
      [["targetCpa", "目標CPA"], ["cpcMax", "CPC上限"], ["monthly", "月予算"], ["cadence", "監視頻度"]].forEach(([f, jp]) => {
        const o = targets[name] ? targets[name][f] : undefined;
        const n = t[name] ? t[name][f] : undefined;
        if ((o == null ? null : o) !== (n == null ? null : n))
          entries.push({ at, by, client: name, field: jp, from: o == null ? null : o, to: n == null ? null : n });
      });
    });
    setTargets(t);
    try { localStorage.setItem("adops_targets", JSON.stringify(t)); } catch (e) {}
    putState("targets", t); // 共有(KV)へ
    if (entries.length) {
      const h = [...entries, ...history];
      setHistory(h);
      try { localStorage.setItem("adops_targets_history", JSON.stringify(h)); } catch (e) {}
      putState("targetsHistory", h);
    }
  };

  const [daily, setDaily] = useState(null);
  const [audit, setAudit] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [keywords, setKeywords] = useState(null);
  const [breakdowns, setBreakdowns] = useState(null);
  const [creatives, setCreatives] = useState(null);
  const [changeLog, setChangeLog] = useState({ entries: [] }); // 各社の「履歴」タブの記録（KV changeLog・2026-12-14）
  const [gChanges, setGChanges] = useState(null); // Google広告の変更履歴（changes.json・読むだけ）
  const [assetPerf, setAssetPerf] = useState(null); // アセット別の成果（Google・assets.json）修正依頼#11・#15
  const [excl, setExcl] = useState(null); // 除外候補（Google・exclusions.json）修正依頼#12
  const [periodData, setPeriodData] = useState(null); // 過去13か月の日次（期間集計用・history.json）
  useEffect(() => {
    fetch("./data.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j && Array.isArray(j.accounts) && j.accounts.length) {
          setDATA(j.accounts);
          if (Array.isArray(j.proposals)) setProposals(j.proposals);
          setDataInfo(j);
        }
      })
      .catch(() => {});
    fetch("./daily.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j && Array.isArray(j.accounts)) setDaily(j); })
      .catch(() => {});
    fetch("./audit.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j && j.byAccount) setAudit(j); })
      .catch(() => {});
    fetch("./monthly.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j && j.byAccount) setMonthly(j); })
      .catch(() => {});
    fetch("./keywords.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j && j.byAccount) setKeywords(j); })
      .catch(() => {});
    fetch("./breakdowns.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j && j.byAccount) setBreakdowns(j); })
      .catch(() => {});
    fetch("./creatives_weekly.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j && j.byAccount) setCreatives(j); })
      .catch(() => {});
    fetch("./changes.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j && j.byAccount) setGChanges(j); })
      .catch(() => {});
    fetch("./exclusions.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j && j.byAccount) setExcl(j); })
      .catch(() => {});
    fetch("./assets.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j && j.byAccount) setAssetPerf(j); })
      .catch(() => {});
    fetch("./history.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j && Array.isArray(j.accounts)) setPeriodData(j); })
      .catch(() => {});
  }, []);
  const auditMap = useMemo(() => (audit && audit.byAccount) || {}, [audit]);
  const monthlyMap = useMemo(() => (monthly && monthly.byAccount) || {}, [monthly]);
  const keywordMap = useMemo(() => (keywords && keywords.byAccount) || {}, [keywords]);
  const breakdownMap = useMemo(() => (breakdowns && breakdowns.byAccount) || {}, [breakdowns]);
  const creativeMap = useMemo(() => (creatives && creatives.byAccount) || {}, [creatives]);
  const monthlyGen = monthly && monthly.generated;
  // 日次時系列を client|media で引けるマップに（{days, byType}。Googleのみ・Metaは空）
  const dailyMap = useMemo(() => {
    const m = {};
    if (daily && daily.accounts) daily.accounts.forEach((a) => { m[`${a.client}|${a.media}`] = { days: a.days || [], byType: a.byType || {} }; });
    return m;
  }, [daily]);

  // ブラウザの戻る/進むを効かせる（URLハッシュと画面状態を同期）
  useEffect(() => {
    const parse = () => {
      const h = decodeURIComponent((window.location.hash || "").replace(/^#/, ""));
      if (h.indexOf("client/") === 0) { setOpenClient(h.slice(7)); setView("client"); }
      else if (["dash", "list", "contracts", "report", "conn", "targets", "summary"].indexOf(h) >= 0) { setView(h); setOpenClient(null); }
      else { setView("dash"); setOpenClient(null); }
    };
    parse();
    window.addEventListener("hashchange", parse);
    return () => window.removeEventListener("hashchange", parse);
  }, []);
  // 画面状態が変わったらハッシュに反映（履歴に積まれ、戻るボタンで戻れる）
  const hashInit = useRef(false);
  useEffect(() => {
    if (!hashInit.current) { hashInit.current = true; return; } // 初回は上書きしない（深リンク保持）
    const target = (view === "client" && openClient) ? `#client/${encodeURIComponent(openClient)}` : `#${view}`;
    if (window.location.hash !== target) window.location.hash = target;
  }, [view, openClient]);

  // 手入力の目標(localStorage)を各アカウントに反映：target/monthly/bench.targetCpa を上書き
  const A = useMemo(() => DATA.map((c) => {
    const t = targets[c.client];
    if (!t) return c;
    return {
      ...c,
      target: t.targetCpa != null ? t.targetCpa : c.target,
      monthly: t.monthly != null ? t.monthly : c.monthly,
      bench: { ...(c.bench || {}), ...(t.targetCpa != null ? { targetCpa: t.targetCpa } : {}),
        source: t.targetCpa != null ? "個社目標(手入力)" : (c.bench && c.bench.source) },
    };
  }), [DATA, targets]);

  const rows = useMemo(() => A.filter((c) => media === "all" || mediaFamily(c.media) === media), [media, A]);
  const hasYahoo = useMemo(() => A.some((c) => mediaFamily(c.media) === "yahoo"), [A]);
  const totals = useMemo(() => agg(rows), [rows]);
  const pKey = (p) => `${p.client}|${p.media}|${p.kind}`;
  const acctOf = (client, media) => (A.find((c) => c.client === client && c.media === media) || {}).acct;
  const propUrl = (p) => platformUrl(p.media, acctOf(p.client, p.media), dataInfo && dataInfo.googleMcc, p.kind);
  const pending = proposals.filter((p) => !approvals[pKey(p)]);
  const connIssues = A.filter((c) => c.status !== "ok").length;
  const noTargetCount = A.filter((c) => !c.target && (c.spend || 0) > 0).length;
  // 承認/却下を記録（この端末＋ログ）。却下は理由を記録（CLAUDE.md §4）。書き込み(適用)はしない＝意思決定の記録のみ。
  const decide = (p, decision) => {
    let reason = "";
    if (decision === "rejected") { reason = (window.prompt("却下の理由（記録されます）", "") || "").trim(); }
    const key = pKey(p);
    const next = { ...approvals, [key]: { decision, reason, by: (operator || "").trim() || "担当", at: new Date().toLocaleString("ja-JP"), client: p.client, media: p.media, kind: p.kind, next: p.next } };
    setApprovals(next);
    try { localStorage.setItem("adops_approvals", JSON.stringify(next)); } catch (e) {}
    putState("approvals", next);
  };
  const undecide = (key) => { const n = { ...approvals }; delete n[key]; setApprovals(n); try { localStorage.setItem("adops_approvals", JSON.stringify(n)); } catch (e) {} putState("approvals", n); };
  // アラート（今日の要対応）への承認/却下。提案と同じ approvals ストア（KV共有・承認ログ）に記録。キーは alert: 接頭辞で衝突回避。
  const decideAlert = (a, decision) => {
    // 修正依頼 #23：アラートは「対応した（何をしたか・任意）」「対応不要（理由）」。キャンセルなら記録しない
    const r = window.prompt(decision === "rejected" ? "対応不要の理由（記録されます）" : "何をしたか（任意・記録されます）", "");
    if (r === null) return;
    const reason = r.trim();
    const key = "alert:" + a.key;
    const next = { ...approvals, [key]: { decision, reason, by: (operator || "").trim() || "担当", at: new Date().toLocaleString("ja-JP"), client: a.client, media: a.media, kind: a.kind, next: a.action || "対応方針", source: "alert" } };
    setApprovals(next);
    try { localStorage.setItem("adops_approvals", JSON.stringify(next)); } catch (e) {}
    putState("approvals", next);
  };
  const approvalLog = Object.entries(approvals).map(([key, v]) => ({ key, ...v }));
  // クライアント別 契約予算（契約ベース＋月次の変更/追加）— localStorage＋共有(KV)
  const saveBudgets = (next) => { setBudgets(next); try { localStorage.setItem("adops_budgets", JSON.stringify(next)); } catch (e) {} putState("budgets", next); };

  const clients = useMemo(() => {
    const m = {};
    A.forEach((c) => {
      if (!m[c.client]) m[c.client] = { client: c.client, tier: c.tier, monthly: c.monthly, accts: [] };
      m[c.client].accts.push(c);
    });
    return Object.values(m);
  }, [A]);

  const goClient = (name, tab) => { setOpenClient(name); setView("client"); setClientTab(tab || "seika"); };

  const alerts = rows.map((c) => {
    if (c.cv === 0 && c.spend > 0) return { c, sev: "critical", msg: `CV 0件のまま ${yen(c.spend)} を消化` };
    if (c.target && c.cpa > c.target * 1.15) return { c, sev: "warning", msg: `CPA ${yen(c.cpa)}（目標比 +${Math.round((c.cpa / c.target - 1) * 100)}%）` };
    if (cpcOver(c)) return { c, sev: "warning", msg: `CPC ${yen(cpcOf(c))}（上限${yen(c.bench.cpcMax)}超）` };
    if (c.is != null && c.is < 50) return { c, sev: "warning", msg: `IS ${c.is}%（機会損失大）` };
    return null;
  }).filter(Boolean);

  // ① 今日の要対応：monitor.py が出したサーバー側アラート（急変検知・対応先つき）を最優先で表示。
  //   接続/トークンの問題（サーバー未検知）はクライアント側で補い、重要度順に並べる。
  const SEVRANK = { critical: 0, warning: 1, info: 2 };
  const serverAlerts = useMemo(() => {
    const hasServer = dataInfo && Array.isArray(dataInfo.alerts);
    let items;
    if (hasServer) {
      const normSev = (s) => (s === "warn" ? "warning" : (s === "crit" ? "critical" : (s || "warning")));
      items = dataInfo.alerts.map((a) => ({
        client: a.client, media: a.media, kind: a.kind || "",
        fact: a.fact || a.msg || "", severity: normSev(a.severity), action: a.approve || null, note: a.note || null, since: a.since || null, group: a.group || null,
      }));
      A.forEach((c) => {
        if (c.status === "error") items.push({ client: c.client, media: c.media, kind: "接続エラー", fact: `トークン失効（最終同期 ${c.sync}）`, severity: "critical", action: "接続担当へ即連絡" });
        else if (c.status === "warn") items.push({ client: c.client, media: c.media, kind: "トークン期限接近", fact: `残 ${c.tokenDays}日`, severity: "warning", action: "担当（トークン更新）" });
      });
    } else {
      items = alerts.map((a) => ({ client: a.c.client, media: a.c.media, kind: "", fact: a.msg, severity: a.sev, action: null }));
    }
    const mcc = dataInfo && dataInfo.googleMcc;
    return items
      .map((a) => {
        const acc = A.find((c) => c.client === a.client && c.media === a.media);
        return { ...a, key: `${a.client}|${a.media}|${a.kind}`, url: platformUrl(a.media, acc && acc.acct, mcc, a.kind) };
      })
      // ミス・停止（修正依頼 #19）：monitor.py の miss_rules.py が group を付ける。こちらで足す接続の問題もミス・停止
      .map((a) => ({ ...a, group: a.group || (/接続|トークン/.test(a.kind) ? "miss" : "perf") }))
      // 数値の変化の注意は今日の要対応に出さない（要対応=critical・提案=info のみ）。ミス・停止は注意も出す
      .filter((a) => a.severity !== "warning" || a.group === "miss")
      .filter((a) => media === "all" || mediaFamily(a.media) === media)
      .sort((x, y) => (x.group === "miss" ? 0 : 1) - (y.group === "miss" ? 0 : 1) || (SEVRANK[x.severity] ?? 3) - (SEVRANK[y.severity] ?? 3));
  }, [dataInfo, A, media, alerts]);
  // 対応管理で「確認済み/様子見(期限内)」は主リストから外す
  const alertActive = serverAlerts.filter((a) => {
    if (approvals["alert:" + a.key]) return false; // 承認/却下済みは未対応から外す
    // 止めたアラート（2026-11-25 秋葉さん判断 D）。決まりは monitor.py の snooze_filter と同じ（Chat の通知からも外れる）
    const op = alertOps[a.key];
    if (!op) return true;
    if (op.status === "snooze" && op.until && new Date(op.until).getTime() > Date.now()) return false; // 7日・30日止める
    if (op.status === "untilWorse") return (SEVRANK[a.severity] ?? 9) < (SEVRANK[op.sev] ?? -1);      // 止めた時より重くなったら出す
    if (op.status === "ack") return a.severity !== "info";  // 以前の「確認済み」（期限なし）：重大・悪化はもう一度出す
    return true;
  });
  const alertHandled = serverAlerts.filter((a) => !alertActive.includes(a));

  // クライアント別の健全性に「今日の要対応」を反映するため、社ごとの最悪アラート重要度を集計
  const alertRankByClient = useMemo(() => {
    const m = {};
    serverAlerts.forEach((a) => {
      const r = a.severity === "critical" ? 3 : a.severity === "warning" ? 2 : 0;
      if (r > (m[a.client] || 0)) m[a.client] = r;
    });
    return m;
  }, [serverAlerts]);
  // 社の健全性＝しきい値判定(worstHealth) と アラート の重い方
  const clientRank = (cl) => Math.max(worstHealth(cl.accts), alertRankByClient[cl.client] || 0);
  const clientHk = (cl) => rankToHk(clientRank(cl));
  // アカウント(client|media)ごとの最悪アラート重要度
  const alertRankByAcct = useMemo(() => {
    const m = {};
    serverAlerts.forEach((a) => {
      const k = `${a.client}|${a.media}`;
      const r = a.severity === "critical" ? 3 : a.severity === "warning" ? 2 : 0;
      if (r > (m[k] || 0)) m[k] = r;
    });
    return m;
  }, [serverAlerts]);
  // アカウントの健全性＝しきい値判定 と アラート の重い方
  const acctHk = (c) => rankToHk(Math.max(RANK[healthOf(c)], alertRankByAcct[`${c.client}|${c.media}`] || 0));

  const NavBtn = ({ id, icon, label, badge }) => (
    <button onClick={() => { setView(id); if (id !== "client") setOpenClient(null); }} style={{
      display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 12px", borderRadius: 9, border: "none",
      cursor: "pointer", fontSize: 14, fontWeight: 600, textAlign: "left",
      background: view === id ? "#e6f4f7" : "transparent", color: view === id ? "#0e7490" : "#475569",
      boxShadow: view === id ? "inset 3px 0 0 #0891b2" : "none" }}>
      <span style={{ display: "inline-flex", width: 18, justifyContent: "center", flexShrink: 0 }}>{icon}</span>
      <span style={{ flex: 1, minWidth: 0 }}>{label}</span>
      {badge > 0 && <span style={{ fontSize: 11, fontWeight: 700, padding: "1px 7px", borderRadius: 999,
        background: "#f59e0b", color: "#0e3a46", flexShrink: 0 }}>{badge}</span>}
    </button>
  );
  const MediaTab = ({ id, label }) => (
    <button onClick={() => setMedia(id)} style={{
      padding: "5px 13px", borderRadius: 999, fontSize: 12.5, fontWeight: 600, cursor: "pointer",
      border: "1px solid " + (media === id ? "#0891b2" : "#e2e8f0"),
      background: media === id ? "#0891b2" : "#fff", color: media === id ? "#fff" : "#475569" }}>{label}</button>
  );
  // ヘッダー内タブ（濃色ヘッダー上）。アクティブ=白面＋ティール文字。
  const HeaderTab = ({ id, label, badge }) => (
    <button onClick={() => { setView(id); setOpenClient(null); }} style={{
      display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 8, border: "none", cursor: "pointer",
      fontSize: 13.5, fontWeight: 700, whiteSpace: "nowrap", flexShrink: 0,
      background: view === id ? "#fff" : "rgba(255,255,255,.08)", color: view === id ? "#0e5566" : "#dbeef2" }}>
      {label}
      {badge > 0 && <span style={{ fontSize: 11, fontWeight: 700, padding: "1px 7px", borderRadius: 999, background: "#f59e0b", color: "#0e3a46" }}>{badge}</span>}
    </button>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#eef4f7", color: "#0f172a",
      fontFamily: "-apple-system,'Hiragino Kaku Gothic ProN','Noto Sans JP',sans-serif" }}>
      {/* ===== 全幅ヘッダー：ブランド＋タブ（ダッシュボード/簡易分析/接続ステータス）＋ステータス ===== */}
      <header className="no-print" style={{ background: "linear-gradient(100deg,#0b3a46 0%,#0e5566 60%,#0e7a90 100%)", color: "#fff",
        position: "sticky", top: 0, zIndex: 30, height: 56, boxSizing: "border-box",
        display: "flex", alignItems: "center", gap: 16, padding: "0 20px", boxShadow: "0 2px 12px rgba(11,58,70,.22)" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexShrink: 0 }}>
          <span style={{ fontSize: 16, fontWeight: 800, letterSpacing: ".01em" }}>広告運用コンソール</span>
          <span style={{ fontSize: 11, color: "#a9d4de" }}>運用型広告 管理画面</span>
        </div>
        <nav style={{ display: "flex", gap: 4, marginLeft: 6 }}>
          <HeaderTab id="dash" label="ダッシュボード" badge={alertActive.length} />
          <HeaderTab id="report" label="簡易分析" />
          <HeaderTab id="conn" label="接続ステータス" badge={connIssues} />
        </nav>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 15, fontSize: 12.5, flexShrink: 0 }}>
          <span style={{ color: "#a9d4de" }}>{dataInfo ? `${dataInfo.period || ""}` : "サンプルデータ"}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 5, color: "#f59e0b" }}><Bell size={15} /><b style={{ fontSize: 14 }}>{pending.length}</b><span style={{ color: "#a9d4de" }}>改善の提案</span></span>
          <span style={{ display: "flex", alignItems: "center", gap: 5, color: connIssues ? "#f4a3a3" : "#a9d4de" }}><Cable size={15} /><b style={{ fontSize: 14 }}>{connIssues}</b><span style={{ color: "#a9d4de" }}>接続要確認</span></span>
          <span style={{ display: "flex", alignItems: "center", gap: 5, color: "#a9d4de" }}><ShieldCheck size={14} /> 承認ゲート ON</span>
        </div>
      </header>

      {/* ===== 本体：左＝クライアントのみ ＋ 右＝コンテンツ ===== */}
      <div style={{ display: "flex", alignItems: "flex-start" }}>
      <aside className="no-print" style={{ width: 244, flexShrink: 0, position: "sticky", top: 56, height: "calc(100vh - 56px)", boxSizing: "border-box",
        background: "#fff", color: "#0f172a", borderRight: "1px solid #e3eaed",
        display: "flex", flexDirection: "column", padding: "14px 12px", boxShadow: "1px 0 3px rgba(16,42,31,.04)", overflowY: "auto" }}>
        {/* クライアント一覧のみ（全体メニューはヘッダーのタブへ移動）*/}
        <div style={{ marginTop: 2, marginBottom: 6, padding: "0 8px", fontSize: 10.5, fontWeight: 700, letterSpacing: ".08em", color: "#94a3b8", textTransform: "uppercase", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span>クライアント</span><span style={{ fontWeight: 600 }}>{clients.length}</span>
        </div>
        <nav style={{ display: "flex", flexDirection: "column", gap: 1, overflowY: "auto" }}>
          {[...clients].sort((x, y) => worstHealth(y.accts) - worstHealth(x.accts)).map((cl) => {
            const on = view === "client" && openClient === cl.client;
            const hk = rankToHk(worstHealth(cl.accts));
            const nProp = proposals.filter((p) => p.client === cl.client && !approvals[pKey(p)]).length;
            const short = (cl.client.match(/[【\[]([^】\]]+)[】\]]/) || [])[1] || cl.client; // 【】内を略称に
            const sub = short === cl.client ? "" : cl.client;                                // 略称＝全名なら副題なし
            return (
              <button key={cl.client} onClick={() => goClient(cl.client)} title={cl.client} style={{
                display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "6px 11px", borderRadius: 8, border: "none",
                cursor: "pointer", textAlign: "left",
                background: on ? "#e6f4f7" : "transparent",
                boxShadow: on ? "inset 3px 0 0 #0891b2" : "none" }}>
                <Circle size={8} fill={HC[hk]} color={HC[hk]} style={{ flexShrink: 0 }} />
                <span style={{ flex: 1, minWidth: 0, lineHeight: 1.3 }}>
                  <span style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: on ? "#0e7490" : "#0e3a46", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{short}</span>
                  {sub && <span style={{ display: "block", fontSize: 11, color: "#94a3b8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sub}</span>}
                </span>
                {nProp > 0 && <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 999, background: "#f59e0b", color: "#0e3a46", flexShrink: 0 }}>{nProp}</span>}
              </button>
            );
          })}
        </nav>
        <div style={{ marginTop: "auto", paddingTop: 14, borderTop: "1px solid #eef1f0", fontSize: 11, color: "#64748b", display: "flex", flexDirection: "column", gap: 5 }}>
          <span>{clients.length}社 / {A.length}連携</span>
          {AD_REPORT_URL && <a href={AD_REPORT_URL} target="_blank" rel="noopener noreferrer" style={{ marginTop: 4, display: "inline-flex", alignItems: "center", gap: 5, color: "#0e3a46", background: "#f59e0b", fontWeight: 700, textDecoration: "none", borderRadius: 8, padding: "6px 10px", justifyContent: "center" }}>Report GLASS（顧客レポート）↗</a>}
        </div>
      </aside>

      {/* ===== 右メイン（コンテンツ）===== */}
      <div style={{ flex: 1, minWidth: 0, alignSelf: "stretch" }}>
        <div style={{ padding: 24 }}>
        {view === "summary" && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <MediaTab id="all" label="すべて" /><MediaTab id="google" label="Google" /><MediaTab id="meta" label="Meta" />{hasYahoo && <MediaTab id="yahoo" label="Yahoo!" />}
          </div>
        )}

        {/* ===== ダッシュボード（全運用アカウント一望） ===== */}
        {view === "dash" && (
          <>
            {/* ① 今日の要対応（画面トップ固定・最優先）— 運用者はまずここだけ見れば良い */}
            <TodayActions items={alertActive} handled={alertHandled} ops={alertOps} approvals={approvals} onClient={goClient}
              onAck={(k) => setAlertOp(k, { status: "ack" })}
              onSnooze={(k, days) => setAlertOp(k, { status: "snooze", until: new Date(Date.now() + days * 864e5).toISOString() })}
              onUntilWorse={(k, sev) => setAlertOp(k, { status: "untilWorse", sev, until: undefined })}
              onMemo={(k, v) => setAlertOp(k, { memo: v })}
              onClear={clearAlertOp}
              onDecide={decideAlert}
              onUndo={(a) => undecide("alert:" + a.key)}
              generatedAt={dataInfo && dataInfo.alertsGeneratedAt}
              /* 修正依頼 #24：承認キュー（AIの改善の提案）を今日の要対応にまとめる */
              proposals={pending}
              renderProposal={(p) => <ProposalCard key={p.id} p={p} decide={decide} onClient={goClient} url={propUrl(p)} />}
              log={approvalLog.length > 0 ? (
              <div style={{ marginTop: 14 }}>
                <button onClick={() => setShowLog((v) => !v)} style={{ border: "none", background: "none", cursor: "pointer", fontSize: 12.5, fontWeight: 700, color: "#64748b", padding: 0 }}>
                  <Clock size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} />押した記録（承認・却下・対応した・対応不要） {approvalLog.length}件 {showLog ? "▲" : "▼"}
                </button>
                {showLog && (
                  <div style={{ background: "#fff", border: "1px solid #eaeeec", borderRadius: 12, boxShadow: "0 1px 2px rgba(16,42,31,.04)", overflow: "hidden", marginTop: 8 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 0.7fr 0.9fr 1.4fr 0.8fr 0.5fr", padding: "8px 12px", background: TH_BG, fontSize: 11, fontWeight: 700, color: TH_FG }}>
                      <span>クライアント</span><span>媒体</span><span>提案・アラート</span><span>判断・理由</span><span>担当・日時</span><span></span>
                    </div>
                    {approvalLog.map((l, i) => (
                      <div key={l.key} style={{ display: "grid", gridTemplateColumns: "1fr 0.7fr 0.9fr 1.4fr 0.8fr 0.5fr", alignItems: "center", padding: "8px 12px", fontSize: 12, borderTop: i ? "1px solid #f1f5f4" : "none" }}>
                        <span style={{ fontWeight: 600 }}>{l.client}</span>
                        <span><MediaPill m={l.media} /></span>
                        <span style={{ color: "#475569" }}>{l.kind}</span>
                        <span style={{ color: l.decision === "approved" ? "#0891b2" : "#dc2626", fontWeight: 700 }}>{l.source === "alert" ? (l.decision === "approved" ? "対応した" : "対応不要") : (l.decision === "approved" ? "承認（進める）" : "却下（見送る）")}{l.reason ? <span style={{ color: "#94a3b8", fontWeight: 400 }}>・{l.reason}</span> : null}</span>
                        <span style={{ color: "#94a3b8", fontSize: 11 }}>{l.by}・{l.at}</span>
                        <span><button onClick={() => undecide(l.key)} style={{ fontSize: 10.5, fontWeight: 700, padding: "2px 8px", borderRadius: 6, border: "1px solid #d7e0db", background: "#fff", cursor: "pointer", color: "#475569" }}>戻す</button></span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null} />

            {/* 上部：全体集計(クリックで詳細ページ)・アラート・健全性 */}
            {(() => {
              const g = rows.filter((c) => acctHk(c) === "good").length;
              const w = rows.filter((c) => acctHk(c) === "warning").length;
              const cr = rows.filter((c) => acctHk(c) === "critical").length;
              const nt = rows.filter((c) => acctHk(c) === "unset").length;
              const crit = alertActive.filter((a) => a.severity === "critical").length;
              const approvedN = approvalLog.filter((l) => l.decision === "approved").length;
              const rejectedN = approvalLog.filter((l) => l.decision === "rejected").length;
              const doneN = approvedN + rejectedN;
              const operators = [...new Set(approvalLog.map((l) => l.by).filter(Boolean))];
              const pendingTotal = pending.length + crit;  // 承認待ち提案 ＋ 未対応の要対応アラート
              return (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12, marginBottom: 20 }}>
                  <button onClick={() => setView("summary")} style={{ textAlign: "left", cursor: "pointer", background: "#0e3a46", color: "#fff", border: "none", borderRadius: 12, padding: "14px 16px" }}>
                    <div style={{ fontSize: 12, color: "#a9d4de", marginBottom: 6 }}>全体集計</div>
                    <div style={{ fontSize: 22, fontWeight: 700 }}>{yen(totals.spend)}</div>
                    <div style={{ fontSize: 11, marginTop: 4, color: "#a9d4de", display: "flex", alignItems: "center", gap: 3 }}>総広告費・{clients.length}社 ／ 詳細を見る <ChevronRight size={12} /></div>
                  </button>
                  <Card>
                    <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6 }}>今日の要対応</div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: alertActive.length ? "#dc2626" : "#0891b2" }}>{alertActive.length}件</div>
                    <div style={{ fontSize: 11, marginTop: 4, color: "#94a3b8" }}>{crit ? `うち要対応 ${crit}件` : (alertHandled.length ? `対応済/様子見 ${alertHandled.length}件` : "重大なし")}</div>
                  </Card>
                  <Card>
                    <div style={{ fontSize: 12, color: "#64748b", marginBottom: 8 }}>健全性（{rows.length}アカウント）</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", fontSize: 12, fontWeight: 700 }}>
                      <span style={{ color: "#0891b2" }}>● 良好 {g}</span>
                      <span style={{ color: "#d97706" }}>● 注意 {w}</span>
                      <span style={{ color: "#dc2626" }}>● 要対応 {cr}</span>
                      {nt > 0 && <button onClick={() => setView("targets")} style={{ border: "none", background: "none", padding: 0, cursor: "pointer", color: "#64748b", fontWeight: 700, fontSize: 12 }}>● 目標未設定 {nt}</button>}
                    </div>
                  </Card>
                  <Card>
                    <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6 }}>対応状況</div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: pendingTotal ? "#dc2626" : "#0891b2" }}>未対応 {pendingTotal}件</div>
                    <div style={{ fontSize: 11, marginTop: 4, color: "#94a3b8", lineHeight: 1.5 }}>
                      改善の提案 {pending.length}・重大 {crit}<br />押した記録 {doneN}（進める・対応した{approvedN}／見送る・対応不要{rejectedN}）{operators.length ? ` ・ 対応者${operators.length}名` : ""}
                    </div>
                  </Card>
                </div>
              );
            })()}

          </>
        )}

        {/* ===== 全体集計（ダッシュボードからのクリックで表示） ===== */}
        {view === "summary" && (
          <>
            <button onClick={() => setView("dash")} style={{ display: "flex", alignItems: "center", gap: 5, background: "none", border: "none", color: "#0891b2", fontSize: 13, fontWeight: 600, cursor: "pointer", marginBottom: 12, padding: 0 }}>
              <ArrowLeft size={15} /> ダッシュボードに戻る
            </button>
            <SectionTitle icon={<LayoutDashboard size={16} color="#0891b2" />} title="全体集計" note={dataInfo ? `${dataInfo.period || ""}・${dataInfo.generatedAt || ""}（媒体タブで絞込み可）` : "サンプルデータ"} />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12, marginBottom: 22 }}>
              {[
                { label: "総広告費", value: yen(totals.spend), sub: dataInfo ? dataInfo.period : "今月累計" },
                { label: "平均CPA", value: totals.cpa ? yen(totals.cpa) : "—", sub: totals.cv ? "" : "CV0のため算出不可" },
                { label: "合計CV", value: totals.cv + "件", sub: dataInfo ? dataInfo.period : "" },
                { label: "平均ROAS", value: totals.roas ? totals.roas.toFixed(1) + "x" : "—", sub: "計測対象のみ" },
                { label: "アラート", value: alerts.length + "件", sub: "改善の提案 " + pending.length + "件", alert: alerts.length > 0 },
              ].map((k) => (
                <Card key={k.label}>
                  <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6 }}>{k.label}</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: k.alert ? "#dc2626" : "#0e3a46" }}>{k.value}</div>
                  <div style={{ fontSize: 11, marginTop: 4, color: "#94a3b8" }}>{k.sub}</div>
                </Card>
              ))}
            </div>
            <SectionTitle icon={<Table2 size={16} color="#0891b2" />} title="媒体内訳" note="媒体（Google / Meta / Yahoo!）ごとの合計。" />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
              {[["google", "Google"], ["meta", "Meta"], ["yahoo", "Yahoo!"]].map(([mk, ml]) => {
                const t = agg(A.filter((c) => mediaFamily(c.media) === mk));
                const n = A.filter((c) => mediaFamily(c.media) === mk).length;
                if (n === 0) return null;
                return (
                  <Card key={mk}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}><MediaPill m={mk} /><span style={{ fontSize: 12, color: "#64748b" }}>{n}アカウント</span></div>
                    <div style={{ display: "flex", gap: 16 }}>
                      <MiniStat label="消化" value={yen(t.spend)} />
                      <MiniStat label="CPA" value={t.cpa ? yen(t.cpa) : "—"} />
                      <MiniStat label="CV" value={t.cv + "件"} />
                      <MiniStat label="ROAS" value={t.roas ? t.roas.toFixed(1) + "x" : "—"} />
                    </div>
                  </Card>
                );
              })}
            </div>
          </>
        )}

        {/* ===== 社別詳細（費用・成果一覧の行クリックで表示） ===== */}
        {view === "client" && openClient && (() => {
          const cl = clients.find((c) => c.client === openClient);
          if (!cl) return <Empty text="データを読み込み中、または該当クライアントが見つかりません。" />;
          const a = agg(cl.accts);
          const cProps = proposals.filter((p) => p.client === openClient && !approvals[pKey(p)]);
          const cAlerts = cl.accts.map((c) => {
            if (c.cv === 0 && c.spend > 0) return { c, sev: "critical", msg: `CV 0件のまま ${yen(c.spend)} を消化` };
            if (c.target && c.cpa > c.target * 1.15) return { c, sev: "warning", msg: `CPA ${yen(c.cpa)}（目標比 +${Math.round((c.cpa / c.target - 1) * 100)}%）` };
            if (cpcOver(c)) return { c, sev: "warning", msg: `CPC ${yen(cpcOf(c))}（上限${yen(c.bench.cpcMax)}超）` };
            if (c.is != null && c.is < 50) return { c, sev: "warning", msg: `IS ${c.is}%（機会損失大）` };
            return null;
          }).filter(Boolean);
          const CTab = ({ id, label, badge }) => (
            <button onClick={() => setClientTab(id)} style={{
              padding: "8px 16px", border: "none", borderBottom: clientTab === id ? "2px solid #0891b2" : "2px solid transparent",
              background: "none", cursor: "pointer", fontSize: 13.5, fontWeight: clientTab === id ? 700 : 600,
              color: clientTab === id ? "#0891b2" : "#64748b", display: "inline-flex", alignItems: "center", gap: 6 }}>
              {label}{badge > 0 && <span style={{ fontSize: 10.5, fontWeight: 700, padding: "0 7px", borderRadius: 999, background: "#f59e0b", color: "#0e3a46" }}>{badge}</span>}
            </button>
          );
          return (
            <>
              <div className="no-print" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <button onClick={() => { setView("dash"); setOpenClient(null); }} style={{ display: "flex", alignItems: "center", gap: 5, background: "none", border: "none", color: "#0891b2", fontSize: 13, fontWeight: 600, cursor: "pointer", padding: 0 }}>
                  <ArrowLeft size={15} /> ダッシュボードへ
                </button>
                <a href={reportGlassUrl(cl.client, A)} target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 8, border: "none", background: "#f59e0b", color: "#0e3a46", fontSize: 12.5, fontWeight: 700, cursor: "pointer", textDecoration: "none" }}>
                  Report GLASS（顧客レポート）で開く ↗
                </a>
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 8 }}>ソフトコミュニケーションズ 広告運用レポート{dataInfo ? `（${dataInfo.generatedAt || ""}時点）` : ""}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 4 }}>
                <span style={{ fontSize: 22, fontWeight: 700 }}>{cl.client}</span>
                {cl.tier === "large" && <LargePill />}
                <span style={{ fontSize: 13, color: "#64748b" }}>月額規模 {man(cl.monthly)}/月</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))", gap: 12, margin: "16px 0 22px" }}>
                <Card><MiniStat label="今月消化" value={yen(a.spend)} /></Card>
                <Card><MiniStat label="加重CPA" value={a.cpa ? yen(a.cpa) : "—"} /></Card>
                <Card><MiniStat label="平均ROAS" value={a.roas ? a.roas.toFixed(1) + "x" : "—"} /></Card>
                <Card><MiniStat label="合計CV" value={a.cv + "件"} /></Card>
                <Card><MiniStat label="接続" value={cl.accts.every((x) => x.status === "ok") ? "正常" : "要確認"} bad={!cl.accts.every((x) => x.status === "ok")} /></Card>
              </div>

              {/* クライアント内タブ：成果／目標／アカウント管理／契約（この社の設定・確認をページ内で完結）*/}
              <div className="no-print" style={{ display: "flex", gap: 2, borderBottom: "1px solid #e3eaed", marginBottom: 20, flexWrap: "wrap" }}>
                <CTab id="seika" label="成果" />
                <CTab id="mokuhyo" label="目標" />
                <CTab id="account" label="アカウント管理" />
                <CTab id="keiyaku" label="契約" />
                <CTab id="rireki" label="履歴" />
              </div>

              {clientTab === "seika" && (() => {
                // 全体／メディアごとのタブ。出すのは、この社に口座がある媒体と、Report GLASS のレポートにある媒体
                const chs = CH_ORDER.filter((t) => t === "total" || cl.accts.some((a) => chOf(a.media) === t) || rgTabs.includes(t));
                const ch = chs.includes(chTab) ? chTab : "total";
                const inCh = (m) => ch === "total" || chOf(m) === ch;
                const accts = cl.accts.filter((a) => ch !== "total" && chOf(a.media) === ch);
                const props = cProps.filter((p) => inCh(p.media));
                const alerts = cAlerts.filter((al) => inCh(al.c.media));
                return (<>
              <ChannelTabs chs={chs} value={ch} onChange={setChTab} />
              <RgReport slug={(cl.accts.find((a) => a.reportSlug) || {}).reportSlug} tab={ch} onTabs={setRgTabs} />
              {ch === "total" && <div className="no-print"><PeriodSummary key={cl.client} history={periodData} client={cl.client} /></div>}
              {accts.length > 0 && <SectionTitle icon={<Table2 size={16} color="#0891b2" />} title="媒体別の成果" note="この社の各アカウントの成果。手法別（検索/PMax等）・月次推移も表示。接続/トークンは『アカウント管理』タブへ。" />}
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, marginBottom: accts.length ? 22 : 0 }}>
                {accts.map((c) => {
                  const s = CONN[c.status]; const h = healthOf(c);
                  const tok = tokLabel(c);
                  const tokC = c.tokenDays >= 999 ? "#0891b2" : c.tokenDays === 0 ? "#dc2626" : c.tokenDays <= 7 ? "#d97706" : "#475569";
                  return (
                    <div key={c.id} style={{ background: "#fff", border: "1px solid #eaeeec", borderRadius: 14, boxShadow: "0 1px 3px rgba(16,42,31,.05),0 1px 2px rgba(16,42,31,.03)", padding: 15 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                        <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <MediaPill m={c.media} /><DeliveryBadge c={c} />
                          {platformUrl(c.media, c.acct, dataInfo && dataInfo.googleMcc) && <a className="no-print" href={platformUrl(c.media, c.acct, dataInfo && dataInfo.googleMcc)} target="_blank" rel="noopener noreferrer" style={{ fontSize: 10.5, fontWeight: 700, color: platformColor(c.media), textDecoration: "none", border: "1px solid #c7d2fe", borderRadius: 6, padding: "2px 8px" }}>↗ {platformLabel(c.media)}を開く</a>}
                        </span>
                        <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: s.c }}><Circle size={8} fill={s.c} color={s.c} />{s.label}</span>
                      </div>
                      <div style={{ fontSize: 11.5, color: "#64748b", fontFamily: "monospace", marginBottom: 3 }}>{c.acct}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11.5, color: tokC, fontWeight: 600, marginBottom: 12 }}>
                        <KeyRound size={12} />トークン {tok} ・ 稼働 {cpLabel(c)}{c.dailyBudget ? ` ・ 日予算 ${yen(c.dailyBudget)}` : ""} ・ 同期 {c.sync}</div>
                      {c.metrics ? <AccountReport c={c} days={(dailyMap[`${c.client}|${c.media}`] || {}).days} byType={(dailyMap[`${c.client}|${c.media}`] || {}).byType} /> : (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, fontSize: 12 }}>
                        <MiniStat label="消化" value={yen(c.spend)} />
                        <MiniStat label="CPA/目標" value={(c.cpa ? yen(c.cpa) : "—") } bad={c.target && c.cpa > c.target * 1.15} />
                        <MiniStat label="ROAS" value={c.roas ? c.roas + "x" : "—"} />
                        <MiniStat label="CV" value={c.cv + "件"} />
                        <MiniStat label="CTR" value={c.ctr + "%"} />
                        <MiniStat label="状態" value={HLABEL[h]} bad={h !== "good" && h !== "unset"} />
                      </div>
                      )}
                      {((monthlyMap[`${c.client}|${c.media}`] || []).length > 0) && <MonthlyTrend series={monthlyMap[`${c.client}|${c.media}`]} generated={monthlyGen} target={c.target || (c.bench && c.bench.targetCpa)} bench={c.bench} />}
                      {auditMap[`${c.client}|${c.media}`] && <AuditReport a={auditMap[`${c.client}|${c.media}`]} />}
                      {c.media === "google" && <SearchTermsPanel byMonth={breakdownMap[`${c.client}|google`]} />}
                      {(creativeMap[`${c.client}|${c.media}`] || []).length > 0 && <CreativeWeekly rows={creativeMap[`${c.client}|${c.media}`]} weeks={creatives.weeks} media={c.media} generated={creatives.generated} />}
                    </div>
                  );
                })}
              </div>

              <div className="no-print">
                <SectionTitle icon={<Zap size={16} color="#0891b2" />} title="この社の改善の提案" note={props.length ? "承認＝担当が修正画面で行うと決める／却下＝今回は行わない。この画面から広告は変わりません。" : "改善の提案はありません。"} />
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: props.length ? 22 : 8 }}>
                  {props.map((p) => <ProposalCard key={p.id} p={p} decide={decide} onClient={null} hideClient url={propUrl(p)} />)}
                </div>
              </div>

              {alerts.length > 0 && (
                <>
                  <SectionTitle icon={<AlertTriangle size={16} color="#d97706" />} title="この社のアラート" />
                  <div style={{ background: "#fff", border: "1px solid #eaeeec", borderRadius: 12, boxShadow: "0 1px 2px rgba(16,42,31,.04)", overflow: "hidden" }}>
                    {alerts.map((al, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 9, padding: "11px 13px", borderTop: i ? "1px solid #f1f5f4" : "none" }}>
                        <Circle size={9} fill={SEV[al.sev].dot} color={SEV[al.sev].dot} />
                        <MediaPill m={al.c.media} /><span style={{ fontSize: 12.5, color: "#475569" }}>{al.msg}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {/* 除外候補（修正依頼 #12・Google／Yahoo!検索・ディスプレイ／Meta／Microsoft） */}
              {ch !== "total" && excl && Object.keys(excl.byAccount).filter((k) => k.startsWith(cl.client + "|") && chOf(k.slice(cl.client.length + 1)) === ch).map((k) => (
                <ExclusionCandidates key={k} media={k.slice(cl.client.length + 1)} rec={excl.byAccount[k]} period={excl.period} generated={excl.generated} />
              ))}
              {/* アセット別の成果は Google広告のタブのいちばん下（2026-12-14 秋葉さん指示） */}
              {ch === "google" && assetPerf && assetPerf.byAccount[`${cl.client}|google`] && (
                <AssetPerformance byMonth={assetPerf.byAccount[`${cl.client}|google`]} months={assetPerf.months || []} generated={assetPerf.generated} />
              )}
              </>);
              })()}

              {/* 目標 */}
              {clientTab === "mokuhyo" && (
                <>
                  <SectionTitle icon={<Target size={16} color="#0891b2" />} title="目標設定" note="この社の目標CPA・CPC上限・月予算・監視頻度。保存でアラート/基準チェックに即反映（この端末に保存→全スタッフ共有）。" />
                  <TargetEditor key={cl.client} clients={[cl]} targets={targets} onSave={saveTargets} />
                </>
              )}

              {/* アカウント管理 */}
              {clientTab === "account" && (
                <>
                  <SectionTitle icon={<Cable size={16} color="#0891b2" />} title="アカウント管理" note="この社の媒体アカウント・接続/トークン・同期状況。書き込みは承認後のみ（CLAUDE.md §0）。" />
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 12 }}>
                    {cl.accts.map((c) => {
                      const s = CONN[c.status];
                      const tok = tokLabel(c);
                      const tokC = c.tokenDays >= 999 ? "#0891b2" : c.tokenDays === 0 ? "#dc2626" : c.tokenDays <= 7 ? "#d97706" : "#475569";
                      return (
                        <div key={c.id} style={{ background: "#fff", border: "1px solid #eaeeec", borderRadius: 14, boxShadow: "0 1px 3px rgba(16,42,31,.05),0 1px 2px rgba(16,42,31,.03)", padding: 15 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                            <span style={{ display: "flex", alignItems: "center", gap: 8 }}><MediaPill m={c.media} /><DeliveryBadge c={c} /></span>
                            <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: s.c }}><Circle size={8} fill={s.c} color={s.c} />{s.label}</span>
                          </div>
                          <div style={{ fontSize: 11.5, color: "#64748b", fontFamily: "monospace", marginBottom: 6 }}>{c.acct}</div>
                          <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11.5, color: tokC, fontWeight: 600, marginBottom: 5 }}>
                            <KeyRound size={12} />トークン {tok} ・ 稼働 {cpLabel(c)}{c.dailyBudget ? ` ・ 日予算 ${yen(c.dailyBudget)}` : ""}</div>
                          <div style={{ fontSize: 11, color: "#94a3b8" }}>最終同期 {c.sync}</div>
                          {platformUrl(c.media, c.acct, dataInfo && dataInfo.googleMcc) && <a className="no-print" href={platformUrl(c.media, c.acct, dataInfo && dataInfo.googleMcc)} target="_blank" rel="noopener noreferrer" style={{ marginTop: 9, display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10.5, fontWeight: 700, color: platformColor(c.media), textDecoration: "none", border: "1px solid #c7d2fe", borderRadius: 6, padding: "3px 9px" }}>↗ {platformLabel(c.media)}を開く</a>}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* 履歴：設定・変更・修正と理由の記録（手で書く）＋ Google広告の変更履歴（読むだけ） */}
              {clientTab === "rireki" && (
                <ChangeLogPanel key={cl.client} cl={cl} log={changeLog} gChanges={gChanges} operator={operator} onSave={saveChangeLog} />
              )}

              {/* 契約 */}
              {clientTab === "keiyaku" && (
                <>
                  <ClientBudgetCard cl={cl} bud={budgets[cl.client]} monthlyMap={monthlyMap} />
                  <BudgetEditor key={cl.client} clients={[cl]} budgets={budgets} onSave={saveBudgets} />
                </>
              )}
            </>
          );
        })()}

        {/* ===== 契約一覧（全クライアントの契約＋追加＝今月の予算・消化） ===== */}
        {view === "contracts" && (() => {
          const nowMonth = new Date().toISOString().slice(0, 7);
          const monthSet = new Set([listMonth, nowMonth]);
          Object.values(budgets).forEach((b) => Object.keys((b && b.months) || {}).forEach((m) => monthSet.add(m)));
          const monthOpts = [...monthSet].sort().reverse();
          const [Y, M] = listMonth.split("-").map(Number);
          const daysInMonth = new Date(Y, M, 0).getDate();
          const elapsed = listMonth === nowMonth ? Math.min(daysInMonth, Math.max(1, new Date().getDate())) : daysInMonth;
          const rows = clients.map((cl) => ({ cl, eb: effectiveBudget(budgets[cl.client], listMonth, cl.monthly), act: clientMonthActual(cl.accts, monthlyMap, listMonth) }))
            .sort((a, b) => b.eb.total - a.eb.total);
          const totBudget = rows.reduce((s, r) => s + r.eb.total, 0);
          const totActual = rows.reduce((s, r) => s + (r.act ? r.act.cost : 0), 0);
          const sel = { padding: "6px 10px", border: "1px solid #d7e0db", borderRadius: 8, fontSize: 12.5, background: "#fff" };
          const tmpl = "1.4fr 2.1fr 0.9fr 1.2fr";
          const pctC = (p) => p == null ? "#94a3b8" : p > 110 ? "#dc2626" : p >= 90 ? "#d97706" : "#0891b2";
          return (
            <>
              <SectionTitle icon={<span style={{ fontSize: 15 }}>💰</span>} title="契約一覧（今月の予算）" note="全クライアントの契約（媒体別）＋追加（キャンペーン等）＝今月の予算を一覧。実消化との対比つき。契約・追加の登録は目標設定タブから。行クリックで社別詳細へ。" />
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
                <span style={{ fontSize: 12.5, color: "#64748b" }}>対象月</span>
                <select value={listMonth} onChange={(e) => setListMonth(e.target.value)} style={sel}>
                  {monthOpts.map((m) => <option key={m} value={m}>{m.replace("-", "年") + "月"}</option>)}
                </select>
                <span style={{ marginLeft: "auto", fontSize: 12, color: "#64748b" }}>今月の予算 合計 <b style={{ color: "#0e3a46" }}>{fmtYen(totBudget)}</b>{totActual ? ` ／ 実消化 ${fmtYen(totActual)}（${Math.round(totActual / totBudget * 100)}%）` : ""}</span>
              </div>
              <div style={{ background: "#fff", border: "1px solid #eaeeec", borderRadius: 14, boxShadow: "0 1px 3px rgba(16,42,31,.05),0 1px 2px rgba(16,42,31,.03)", overflow: "hidden" }}>
                <div style={{ display: "grid", gridTemplateColumns: tmpl, gap: 10, padding: "9px 14px", background: TH_BG, fontSize: 11, fontWeight: 700, color: TH_FG }}>
                  <span>クライアント</span><span>契約（媒体別）＋追加</span><span style={{ textAlign: "right" }}>今月の予算</span><span style={{ textAlign: "right" }}>実消化 / 消化率</span>
                </div>
                {rows.map((r, i) => {
                  const pct = r.act && r.eb.total ? Math.round(r.act.cost / r.eb.total * 100) : null;
                  return (
                    <div key={r.cl.client} onClick={() => goClient(r.cl.client)} style={{ display: "grid", gridTemplateColumns: tmpl, gap: 10, alignItems: "start", padding: "11px 14px", borderTop: "1px solid #f1f5f4", cursor: "pointer" }}>
                      <span style={{ fontWeight: 700, fontSize: 12.5 }}>{r.cl.client}{r.cl.tier === "large" && <LargePill />}</span>
                      <div style={{ minWidth: 0 }}>
                        {r.eb.contract.map((l, j) => (
                          <div key={j} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#334155" }}>
                            <span style={{ color: "#cbd5e1" }}>└</span><span style={{ fontWeight: 600 }}>{l.media || "（媒体未記入）"}</span>
                            <span style={{ marginLeft: "auto", fontVariantNumeric: "tabular-nums" }}>{fmtYen(l.amount)}</span>
                          </div>
                        ))}
                        {r.eb.fromBench && <div style={{ fontSize: 10.5, color: "#b45309" }}>契約未設定（月予算から仮置き）</div>}
                        {r.eb.adds.map((a, j) => (
                          <div key={"a" + j} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#1a56db" }}>
                            <span style={{ fontWeight: 700 }}>＋</span><span style={{ fontWeight: 600 }}>{a.label || "追加"}{a.media ? `（${a.media}）` : ""}</span>
                            <span style={{ marginLeft: "auto", fontVariantNumeric: "tabular-nums" }}>{fmtYen(a.amount)}</span>
                          </div>
                        ))}
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 13.5, fontWeight: 800, color: "#0e3a46", fontVariantNumeric: "tabular-nums" }}>{fmtYen(r.eb.total)}</div>
                        {r.eb.addsTotal > 0 && <div style={{ fontSize: 10, color: "#64748b" }}>契約{fmtYen(r.eb.contractTotal)}＋追加{fmtYen(r.eb.addsTotal)}</div>}
                      </div>
                      <div style={{ textAlign: "right" }}>
                        {r.act ? (
                          <>
                            <div style={{ fontSize: 12.5, fontWeight: 700, color: pctC(pct), fontVariantNumeric: "tabular-nums" }}>{fmtYen(r.act.cost)}（{pct}%）</div>
                            <div style={{ height: 5, background: "#eef1f4", borderRadius: 999, overflow: "hidden", marginTop: 3 }}><div style={{ width: Math.min(pct || 0, 100) + "%", height: "100%", background: pctC(pct) }} /></div>
                          </>
                        ) : <span style={{ fontSize: 11.5, color: "#94a3b8" }}>実消化なし</span>}
                      </div>
                    </div>
                  );
                })}
                <div style={{ display: "grid", gridTemplateColumns: tmpl, gap: 10, padding: "11px 14px", borderTop: "2px solid #e6ebe8", background: "#f8faf9", fontWeight: 700 }}>
                  <span style={{ fontSize: 12.5 }}>合計（{rows.length}社）</span><span></span>
                  <span style={{ textAlign: "right", fontSize: 13.5, color: "#0e3a46", fontVariantNumeric: "tabular-nums" }}>{fmtYen(totBudget)}</span>
                  <span style={{ textAlign: "right", fontSize: 12.5, color: pctC(totBudget ? Math.round(totActual / totBudget * 100) : null), fontVariantNumeric: "tabular-nums" }}>{totActual ? `${fmtYen(totActual)}（${Math.round(totActual / totBudget * 100)}%）` : "—"}</span>
                </div>
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 8 }}>実消化は monthly.json（当月分・Google/Meta）より。契約・追加は目標設定タブの「契約・予算」で登録すると全スタッフに共有されます。</div>
            </>
          );
        })()}

        {/* ===== レポート（クライアント提出用・媒体横断＋キーワード・PDF書き出し） ===== */}
        {view === "report" && (() => {
          const thisMonth = new Date().toISOString().slice(0, 7);
          const rc = reportClient || (clients[0] && clients[0].client) || "";
          const accts = A.filter((c) => c.client === rc);
          const seriesOf = (c) => monthlyMap[`${c.client}|${c.media}`] || [];
          const allMonths = [...new Set(accts.flatMap((c) => seriesOf(c).map((r) => r.month)))].filter(Boolean).sort();
          const completed = allMonths.filter((m) => m < thisMonth);
          const rm = (reportMonth && allMonths.includes(reportMonth)) ? reportMonth
            : (completed[completed.length - 1] || allMonths[allMonths.length - 1] || "");
          const yoy = rm ? `${+rm.slice(0, 4) - 1}-${rm.slice(5, 7)}` : "";
          const cl = clients.find((c) => c.client === rc);
          const rowOf = (c, mo) => seriesOf(c).find((r) => r.month === mo);
          const sumMonth = (mo) => accts.reduce((a, c) => { const r = rowOf(c, mo); if (r) { a.cost += r.cost || 0; a.imp += r.imp || 0; a.clk += r.clk || 0; a.cv += r.cv || 0; a.has = true; } return a; }, { cost: 0, imp: 0, clk: 0, cv: 0, has: false });
          const cur = sumMonth(rm), prev = sumMonth(yoy);
          const der = (s) => ({ ...s, ctr: s.imp ? s.clk / s.imp * 100 : 0, cpc: s.clk ? s.cost / s.clk : 0, cpa: s.cv ? s.cost / s.cv : null });
          const C = der(cur), P = der(prev);
          const dpct = (a, b) => (b ? Math.round((a - b) / b * 100) : null);
          const sel = { padding: "6px 10px", border: "1px solid #d7e0db", borderRadius: 8, fontSize: 12.5, background: "#fff" };
          const YoY = ({ a, b, invert }) => {
            const d = dpct(a, b);
            if (d == null) return <span style={{ fontSize: 10.5, color: "#cbd5e1" }}>前年同月 —</span>;
            const good = invert ? d <= 0 : d >= 0;
            return <span style={{ fontSize: 10.5, color: d === 0 ? "#94a3b8" : (good ? "#0891b2" : "#b45309") }}>前年同月 {d > 0 ? "+" : ""}{d}%</span>;
          };
          const kwAccts = accts.filter((c) => c.media === "google" || c.media === "yahoo_search");
          const kpi = (label, val, node) => (
            <div style={{ background: "#fff", border: "1px solid #eaeeec", borderRadius: 14, boxShadow: "0 1px 3px rgba(16,42,31,.05),0 1px 2px rgba(16,42,31,.03)", padding: "12px 14px" }}>
              <div style={{ fontSize: 10.5, color: "#94a3b8" }}>{label}</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#0e3a46", fontVariantNumeric: "tabular-nums" }}>{val}</div>
              <div style={{ marginTop: 2 }}>{node}</div>
            </div>
          );
          return (
            <>
              {/* 期間集計（全クライアント／各社を切り替え・任意の開始日〜終了日） */}
              <div className="no-print">
                <PeriodSummary history={periodData} onClient={goClient}
                  clientOptions={periodData ? [...new Set(periodData.accounts.map((a) => a.client))].sort() : null} />
              </div>
              <div className="no-print" style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
                <span style={{ fontSize: 12.5, color: "#64748b" }}>クライアント</span>
                <select value={rc} onChange={(e) => { setReportClient(e.target.value); setReportMonth(""); }} style={{ ...sel, minWidth: 200 }}>
                  {clients.map((c) => <option key={c.client} value={c.client}>{c.client}</option>)}
                </select>
                <span style={{ fontSize: 12.5, color: "#64748b" }}>対象月</span>
                <select value={rm} onChange={(e) => setReportMonth(e.target.value)} style={sel}>
                  {[...allMonths].reverse().map((m) => <option key={m} value={m}>{m.replace("-", "年") + "月"}</option>)}
                  {allMonths.length === 0 && <option value="">データなし</option>}
                </select>
                <a href={reportGlassUrl(rc, A)} target="_blank" rel="noopener noreferrer" style={{ ...btnP, marginLeft: "auto", textDecoration: "none" }}>Report GLASS（顧客レポート）で開く ↗</a>
              </div>

              {/* レポート本体（印刷対象） */}
              <div style={{ background: "#fff", border: "1px solid #eaeeec", borderRadius: 14, padding: "22px 24px" }}>
                <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>ソフトコミュニケーションズ 広告運用レポート</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 22, fontWeight: 800 }}>{rc}</span>
                  <span style={{ fontSize: 15, fontWeight: 700, color: "#0e7490" }}>{rm ? rm.replace("-", "年") + "月 レポート" : "（月データなし）"}</span>
                  {cl && <span style={{ fontSize: 12, color: "#64748b" }}>月額規模 {man(cl.monthly)}/月</span>}
                </div>
                <div style={{ fontSize: 11.5, color: "#94a3b8", margin: "3px 0 18px" }}>媒体：{accts.map((c) => <span key={c.id} style={{ marginRight: 6 }}><MediaPill m={c.media} /></span>)}</div>

                {!cur.has ? (
                  <Empty text="この月の実績データがありません。対象月を変更してください。" />
                ) : (
                  <>
                    {/* KPIサマリ（媒体横断・前年同月比） */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: 10, marginBottom: 22 }}>
                      {kpi("費用", yen(C.cost), <YoY a={C.cost} b={P.cost} />)}
                      {kpi("コンバージョン", Math.round(C.cv) + "件", <YoY a={C.cv} b={P.cv} />)}
                      {kpi("CPA", C.cpa ? yen(Math.round(C.cpa)) : "—", <YoY a={C.cpa || 0} b={P.cpa || 0} invert />)}
                      {kpi("表示回数", C.imp.toLocaleString("ja-JP"), <YoY a={C.imp} b={P.imp} />)}
                      {kpi("クリック", C.clk.toLocaleString("ja-JP"), <YoY a={C.clk} b={P.clk} />)}
                      {kpi("CTR", C.ctr.toFixed(2) + "%", <YoY a={C.ctr} b={P.ctr} />)}
                      {kpi("CPC", C.cpc ? yen(Math.round(C.cpc)) : "—", <YoY a={C.cpc || 0} b={P.cpc || 0} invert />)}
                    </div>

                    {/* 媒体別内訳 */}
                    <SectionTitle icon={<Table2 size={15} color="#0891b2" />} title="媒体別内訳" />
                    <div style={{ border: "1px solid #eaeeec", borderRadius: 12, boxShadow: "0 1px 2px rgba(16,42,31,.04)", overflow: "hidden", marginBottom: 22 }}>
                      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 0.9fr 0.7fr 0.7fr 0.9fr", gap: 8, padding: "8px 13px", background: TH_BG, fontSize: 11, fontWeight: 700, color: TH_FG }}>
                        <span>媒体</span><span style={{ textAlign: "right" }}>費用</span><span style={{ textAlign: "right" }}>CV</span><span style={{ textAlign: "right" }}>CPA</span><span style={{ textAlign: "right" }}>CTR / CPC</span>
                      </div>
                      {accts.map((c, i) => {
                        const r = rowOf(c, rm);
                        return (
                          <div key={c.id} style={{ display: "grid", gridTemplateColumns: "1.3fr 0.9fr 0.7fr 0.7fr 0.9fr", gap: 8, padding: "9px 13px", borderTop: i ? "1px solid #f1f5f4" : "none", fontSize: 12.5, alignItems: "center" }}>
                            <span><MediaPill m={c.media} /></span>
                            <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums", fontWeight: 700 }}>{r ? yen(r.cost) : "—"}</span>
                            <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{r ? Math.round(r.cv) : "—"}</span>
                            <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{r && r.cpa ? yen(r.cpa) : "—"}</span>
                            <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums", color: "#64748b" }}>{r && r.imp ? (r.clk / r.imp * 100).toFixed(2) + "% / " + yen(r.clk ? Math.round(r.cost / r.clk) : 0) : "—"}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* 月次推移（媒体ごと） */}
                    <SectionTitle icon={<TrendingUp size={15} color="#0891b2" />} title="月次推移" />
                    <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12, marginBottom: 22 }}>
                      {accts.map((c) => seriesOf(c).length > 0 && (
                        <div key={c.id} style={{ border: "1px solid #eaeeec", borderRadius: 12, boxShadow: "0 1px 2px rgba(16,42,31,.04)", padding: 13 }}>
                          <div style={{ marginBottom: 6 }}><MediaPill m={c.media} /></div>
                          <MonthlyTrend series={seriesOf(c)} generated={monthlyGen} target={c.target || (c.bench && c.bench.targetCpa)} bench={c.bench} />
                        </div>
                      ))}
                    </div>

                    {/* キーワード分析（検索：Google / Yahoo!検索） */}
                    {kwAccts.length > 0 && (
                      <>
                        <SectionTitle icon={<KeyRound size={15} color="#0891b2" />} title="キーワード分析（費用上位）" note="検索広告の当月キーワード。Google／Yahoo!検索が対象。" />
                        {kwAccts.map((c) => {
                          const kws = (keywordMap[`${c.client}|${c.media}`] || {})[rm] || [];
                          return (
                            <div key={c.id} style={{ marginBottom: 18 }}>
                              <div style={{ marginBottom: 6 }}><MediaPill m={c.media} /></div>
                              {kws.length === 0 ? (
                                <Empty text={`この月のキーワードデータがありません（毎日の取得で反映）。`} />
                              ) : (
                                <div style={{ border: "1px solid #eaeeec", borderRadius: 12, boxShadow: "0 1px 2px rgba(16,42,31,.04)", overflow: "hidden" }}>
                                  <div style={{ display: "grid", gridTemplateColumns: "1.7fr 0.5fr 0.7fr 0.6fr 0.6fr 0.6fr 0.6fr", gap: 6, padding: "7px 12px", background: TH_BG, fontSize: 10.5, fontWeight: 700, color: TH_FG }}>
                                    <span>キーワード</span><span style={{ textAlign: "center" }}>品質</span><span style={{ textAlign: "right" }}>費用</span><span style={{ textAlign: "right" }}>クリック</span><span style={{ textAlign: "right" }}>CTR</span><span style={{ textAlign: "right" }}>CV</span><span style={{ textAlign: "right" }}>CPA</span>
                                  </div>
                                  {kws.map((k, i) => (
                                    <div key={i} style={{ display: "grid", gridTemplateColumns: "1.7fr 0.5fr 0.7fr 0.6fr 0.6fr 0.6fr 0.6fr", gap: 6, padding: "6px 12px", borderTop: "1px solid #f5f7f6", fontSize: 11.5, alignItems: "center" }}>
                                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{k.text}<span style={{ fontSize: 9.5, color: "#94a3b8", marginLeft: 5 }}>{k.match}</span></span>
                                      <span style={{ textAlign: "center", fontVariantNumeric: "tabular-nums", fontWeight: 700, color: k.qs == null ? "#cbd5e1" : k.qs >= 7 ? "#0891b2" : k.qs >= 4 ? "#d97706" : "#dc2626" }}>{k.qs == null ? "—" : k.qs}</span>
                                      <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums", fontWeight: 700 }}>{yen(k.cost)}</span>
                                      <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{k.clk}</span>
                                      <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums", color: "#64748b" }}>{k.ctr}%</span>
                                      <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{Math.round(k.cv)}</span>
                                      <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{k.cpa ? yen(k.cpa) : "—"}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </>
                    )}

                    {/* 広告の内訳（Google）：デバイス/曜日/時間帯/キャンペーンタイプ/キャンペーン/検索クエリ */}
                    {(() => {
                      const bd = (breakdownMap[`${rc}|google`] || {})[rm] || {};
                      if (!Object.keys(bd).length) return null;
                      return (
                        <>
                          <SectionTitle icon={<Table2 size={15} color="#0891b2" />} title="広告の内訳（Google・当月）" note="デバイス・曜日・時間帯・キャンペーン・検索クエリ別。表示/クリック/CTR/CPC/費用/CV/CVR/CPA。" />
                          <BreakdownTable title="キャンペーンタイプ別（検索 / PMax / デマンド）" rows={bd.campaignType} col="タイプ" />
                          <BreakdownTable title="デバイス別" rows={bd.device} col="デバイス" />
                          <BreakdownTable title="都道府県別" rows={bd.prefecture} col="都道府県" />
                          <BreakdownTable title="曜日別" rows={bd.dayOfWeek} col="曜日" />
                          <BreakdownTable title="時間帯別" rows={bd.hour} col="時間" />
                          <BreakdownTable title="キャンペーン別（費用上位）" rows={bd.campaign} col="キャンペーン" />
                          <BreakdownTable title="広告グループ別（費用上位）" rows={bd.adGroup} col="広告グループ" />
                          <BreakdownTable title="広告別（クリエイティブ・費用上位）" rows={bd.ad} col="広告" />
                          <BreakdownTable title="検索クエリ（費用上位）" rows={bd.searchTerm} col="検索語句" />
                        </>
                      );
                    })()}

                    <div style={{ fontSize: 10.5, color: "#94a3b8", marginTop: 8 }}>数値は Google/Meta/Yahoo! の実データ（当月）。前年同月比は12ヶ月前との比較。CPA/CPCの前年同月比は「下降が改善」。内訳はGoogle広告のみ。</div>
                  </>
                )}
              </div>
            </>
          );
        })()}

        {/* ===== 接続ステータス ===== */}
        {view === "conn" && (
          <>
            <SectionTitle icon={<Cable size={16} color="#0891b2" />} title="接続ステータス" note="何がアクティブで、どのアカウントに繋がっているか。行クリックで社別に。" />
            <div style={{ background: "#fff", border: "1px solid #eaeeec", borderRadius: 14, boxShadow: "0 1px 3px rgba(16,42,31,.05),0 1px 2px rgba(16,42,31,.03)", overflow: "hidden" }}>
              <TableHead which="conn" cols={["クライアント", "連携先", "アカウントID", "接続状態", "トークン期限", "稼働CP", "最終同期"]} />
              {A.map((c, i) => {
                const s = CONN[c.status];
                const tok = tokLabel(c);
                const tokC = c.tokenDays >= 999 ? "#0891b2" : c.tokenDays === 0 ? "#dc2626" : c.tokenDays <= 7 ? "#d97706" : "#475569";
                return (
                  <div key={c.id} onClick={() => goClient(c.client)} style={{ display: "grid", gridTemplateColumns: "1.4fr 0.8fr 1fr 0.9fr 0.9fr 0.6fr 0.8fr", alignItems: "center", padding: "10px 14px", fontSize: 12.5, borderTop: i ? "1px solid #f1f5f4" : "none", background: c.status !== "ok" ? s.bg : "#fff", cursor: "pointer" }}>
                    <span style={{ fontWeight: 600 }}>{c.client}{c.tier === "large" && <LargePill />}</span>
                    <span><MediaPill m={c.media} /></span>
                    <span style={{ color: "#64748b", fontFamily: "monospace", fontSize: 11.5 }}>{c.acct}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 5, color: s.c, fontWeight: 600 }}><Circle size={8} fill={s.c} color={s.c} />{s.label}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 4, color: tokC, fontWeight: 600 }}><KeyRound size={12} />{tok}</span>
                    <span style={{ color: "#475569" }}>{cpLabel(c)}</span>
                    <span style={{ color: c.sync === "今朝 09:00" ? "#94a3b8" : "#dc2626" }}>{c.sync}</span>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 12, fontSize: 11.5, color: "#64748b", lineHeight: 1.7 }}>
              ・Metaは無期限のSystem User Tokenを組織で保有（担当者の個人アカウントに依存しない）。<br />
              ・期限が近い／失効した接続は赤く表示。引き継ぎ時も一目で分かる。
            </div>
            <MediaAccountsPanel list={mediaAccounts.list} clients={[...new Set(A.map((c) => c.client))]} operator={operator} onSave={saveMediaAccounts} />
          </>
        )}

        {/* ===== 費用・成果一覧（媒体別・統合） ===== */}
        {view === "list" && (() => {
          const pct = (x, y) => (x == null || y == null || y === 0 ? null : Math.round((x / y - 1) * 100));
          const clientNames = [...new Set(A.map((c) => c.client))];
          const tmpl = "1.5fr 0.7fr 1fr 1fr 0.55fr 0.85fr";
          const listRows = A
            .filter((c) => media === "all" || c.media === media)
            .filter((c) => clientFilter === "all" || c.client === clientFilter)
            .filter((c) => flagFilter === "all" || acctHk(c) === flagFilter)
            .sort((x, y) => (RANK[acctHk(y)] - RANK[acctHk(x)]) || ((y.spend || 0) - (x.spend || 0)));
          const sel = { padding: "6px 10px", border: "1px solid #d7e0db", borderRadius: 8, fontSize: 12.5, background: "#fff", color: "#0f172a" };
          const head = { display: "grid", gridTemplateColumns: tmpl, padding: "9px 14px", background: TH_BG, fontSize: 11, fontWeight: 700, color: TH_FG };
          return (
            <>
              <SectionTitle icon={<Table2 size={16} color="#0891b2" />} title="費用・成果一覧（媒体別）" note="アカウント（媒体）単位の一覧。クライアント・状態・媒体で絞り込み。行クリックで社別詳細へ。" />
              {/* フィルタ */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
                <MediaTab id="all" label="すべて" /><MediaTab id="google" label="Google" /><MediaTab id="meta" label="Meta" />{hasYahoo && <MediaTab id="yahoo" label="Yahoo!" />}
                <span style={{ width: 1, height: 20, background: "#e2e8f0" }} />
                <select value={clientFilter} onChange={(e) => setClientFilter(e.target.value)} style={sel}>
                  <option value="all">すべてのクライアント</option>
                  {clientNames.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
                <select value={flagFilter} onChange={(e) => setFlagFilter(e.target.value)} style={sel}>
                  <option value="all">すべての状態</option>
                  <option value="critical">要対応</option>
                  <option value="warning">注意</option>
                  <option value="unset">目標未設定</option>
                  <option value="good">良好</option>
                </select>
                {(clientFilter !== "all" || flagFilter !== "all" || media !== "all") &&
                  <button onClick={() => { setClientFilter("all"); setFlagFilter("all"); setMedia("all"); }} style={{ border: "none", background: "none", color: "#0891b2", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>絞り込み解除</button>}
                <span style={{ marginLeft: "auto", fontSize: 12, color: "#94a3b8" }}>{listRows.length}件</span>
              </div>
              <div style={{ background: "#fff", border: "1px solid #eaeeec", borderRadius: 14, boxShadow: "0 1px 3px rgba(16,42,31,.05),0 1px 2px rgba(16,42,31,.03)", overflow: "hidden" }}>
                <div style={head}>
                  <span>クライアント</span><span>媒体</span><span>消化（前月比）</span><span>CPA（前月比）</span><span>CV</span><span>状態</span>
                </div>
                {listRows.length === 0 && <div style={{ padding: "18px 14px", fontSize: 12.5, color: "#94a3b8", textAlign: "center" }}>該当なし</div>}
                {listRows.map((c, i) => {
                  const h = acctHk(c);
                  const lm = (c.metrics && c.metrics.lm) || {};
                  const overT = c.target && c.cpa > c.target * 1.15;
                  return (
                    <div key={c.id} onClick={() => goClient(c.client)} style={{ display: "grid", gridTemplateColumns: tmpl, alignItems: "center", padding: "10px 14px", fontSize: 12.5, borderTop: i ? "1px solid #f1f5f4" : "none", cursor: "pointer" }}>
                      <span style={{ fontWeight: 600 }}>{c.client}{c.tier === "large" && <LargePill />}</span>
                      <span style={{ display: "flex", flexDirection: "column", gap: 3, alignItems: "flex-start" }}><MediaPill m={c.media} /><DeliveryBadge c={c} /></span>
                      <span><span style={{ color: "#0e3a46", fontWeight: 600 }}>{yen(c.spend)}</span> <span style={{ fontSize: 10.5 }}><DeltaTag v={pct(c.spend, lm.spend)} dir={0} /></span></span>
                      <span><span style={{ color: overT ? "#dc2626" : "#0e3a46", fontWeight: overT ? 700 : 600 }}>{c.cpa ? yen(c.cpa) : "—"}</span> <span style={{ fontSize: 10.5 }}><DeltaTag v={pct(c.cpa, lm.cpa)} dir={-1} /></span>{c.target ? <span style={{ color: "#94a3b8", fontSize: 10.5 }}> /目標{yen(c.target)}</span> : null}</span>
                      <span style={{ color: "#475569" }}>{c.cv}件</span>
                      <span style={{ display: "flex", alignItems: "center", gap: 5, color: HC[h], fontWeight: 600 }}><Circle size={8} fill={HC[h]} color={HC[h]} />{HLABEL[h]}</span>
                    </div>
                  );
                })}
              </div>
            </>
          );
        })()}

        {/* ===== 目標設定 ===== */}
        {view === "targets" && (
          <>
            <SectionTitle icon={<Target size={16} color="#0891b2" />} title="目標設定" note="各クライアントの目標CPA・月予算を登録。保存するとアラート/基準チェックに即反映（この端末に保存）。恒久保存はエクスポートして benchmarks.json へ。" />
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <span style={{ fontSize: 12.5, color: "#64748b" }}>担当者</span>
              <input value={operator} onChange={(e) => saveOperator(e.target.value)} placeholder="名前（変更履歴に記録）"
                style={{ padding: "6px 10px", border: "1px solid #d7e0db", borderRadius: 7, fontSize: 12.5, width: 200 }} />
            </div>
            <TargetEditor clients={clients} targets={targets} onSave={saveTargets} />
            <BudgetEditor clients={clients} budgets={budgets} onSave={saveBudgets} />
            <TargetHistory history={history} />
          </>
        )}

        <div className="no-print" style={{ marginTop: 20, fontSize: 11, color: "#94a3b8", lineHeight: 1.7 }}>
          {dataInfo
            ? "実データ（Google Ads / Meta）。毎日 8:30・12:00・16:00 に取得→監視。判断基準はCLAUDE.mdルールブック＋各社の目標設定に集約。書き込み（予算/入札/ON-OFF）は承認後にのみ実行。"
            : "サンプルデータのプロトタイプ。実運用では Google Ads / Meta を接続し、毎朝取得・分析・提案生成。書き込みは承認後にのみ実行。"}
        </div>
        </div>
      </div>
      </div>
    </div>
  );
}

function agg(list) {
  const spend = list.reduce((s, c) => s + (c.spend || 0), 0);
  const cvRaw = list.reduce((s, c) => s + (c.cv || 0), 0);
  const cpa = cvRaw ? Math.round(spend / cvRaw) : 0;
  const r = list.filter((c) => c.roas);
  const roas = r.length ? r.reduce((s, c) => s + c.roas, 0) / r.length : 0;
  return { spend, cv: Math.round(cvRaw), cpa, roas };
}
const btnP = { display: "flex", alignItems: "center", gap: 6, padding: "8px 17px", borderRadius: 9, border: "none", background: "linear-gradient(180deg,#06b6d4,#0891b2)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", boxShadow: "0 1px 2px rgba(8,145,178,.35)" };
const btnS = { display: "flex", alignItems: "center", gap: 6, padding: "7px 16px", borderRadius: 8, border: "1px solid #e2e8f0", background: "#fff", color: "#64748b", fontSize: 13, fontWeight: 600, cursor: "pointer" };

// プレイブック：症状(kind)ごとに「なぜ問題か・原因候補・対応手順・確認」。若手が迷わず動くための型（CLAUDE.md準拠）。
const PLAYBOOK = [
  { m: /無駄消化/, t: "無駄消化（費用が出てCV0）",
    why: "費用が出ているのに成果ゼロ。計測不具合か配信のズレの疑い。放置は予算の垂れ流し。",
    causes: ["CV計測タグ/コンバージョン設定の不具合・重複", "検索語句や配信面が狙いとズレ", "広告とLPの不一致", "学習不足（開始直後）"],
    steps: ["まずCV計測を確認（タグ・重複・直近の変更）", "正常なら検索語句レポートで無駄語を除外", "広告↔LPの整合を確認", "必要なら日予算/入札を一旦抑える"],
    check: "計測が正常か他媒体/GA4と突合。推測で断定せず計測担当へ（CLAUDE.md §3）。" },
  { m: /インプ|急停止|配信停止/, t: "インプ急停止（表示が急減）",
    why: "表示が急に止まる＝停止/予算切れ/否認/入札負けの可能性。機会損失が発生。",
    causes: ["キャンペーン/広告の一時停止・審査否認", "予算・アカウント残高切れ", "入札低下で表示されない", "支払い/アカウント停止"],
    steps: ["意図的な停止でないか担当に即確認", "広告の審査状況・否認を確認", "残高/日予算を確認", "入札・IS(表示シェア)を確認"],
    check: "接続エラー(トークン)でないかも確認。意図停止なら承認せず記録。" },
  { m: /消化ペース高/, t: "消化ペース高（予算オーバー傾向）",
    why: "月予算を超える軌道。月末の予算切れや超過請求のリスク。",
    causes: ["日予算が過大", "CV好調で自動入札が伸ばしている", "季節・キャンペーン要因"],
    steps: ["月末着地予測を確認", "成果(CPA)が良ければ増額提案、悪ければ日予算を調整", "契約予算(契約一覧)と整合を確認"],
    check: "±20%超は上長承認、増額は+30%/回まで（CLAUDE.md §2.2）。" },
  { m: /消化ペース低/, t: "消化ペース低（予算が使えていない）",
    why: "表示機会を取り切れていない/配信制限。使うべき予算が余っている。",
    causes: ["入札・予算が低い", "ターゲットが狭い", "審査・在庫不足", "配信オフ/停止"],
    steps: ["IS損失(予算/ランク)を確認", "入札・予算・ターゲット拡大を検討", "配信状況・審査を確認"],
    check: "学習期間中/データ不足でないか（早すぎる判断を避ける）。" },
  { m: /CTR|クリック率|クリエイティブ|差し替|広告文/, t: "CTR低下・クリエイティブ疲弊",
    why: "広告の魅力低下や訴求ズレ。CPC上昇・品質スコア低下につながる。",
    causes: ["クリエイティブ疲弊（同じ広告の長期配信）", "検索語句と広告文のズレ", "競合増", "フリークエンシー過多(Meta)"],
    steps: ["疲弊なら新クリエイティブ/広告文を下書き(PAUSED)で用意", "検索語句と広告文の整合を確認", "Metaはオーディエンス拡大も検討"],
    check: "医療・美容は表現ガイドライン厳守。迷う表現は薬機/医療広告確認者へ（CLAUDE.md §3.2）。" },
  { m: /除外|検索クエリ|検索語句|検索クエリー/, t: "除外KW追加（無駄クリック抑制）",
    why: "CV0で費用を食う検索語句を除外してCPAを改善。",
    causes: ["情報収集目的の語", "意図と無関係な語", "広すぎるマッチタイプ"],
    steps: ["検索語句レポートで費用上位×CV0を抽出", "狙いと無関係な語を除外KWに追加(下書き)", "完全一致/フレーズの範囲に注意"],
    check: "除外しすぎて機会損失しないか。新規は必ずPAUSED/下書き。" },
  { m: /予算/, t: "予算調整・再配分",
    why: "効率の良い配信へ寄せる/機会損失を回収して成果を最大化。",
    causes: ["媒体タイプ/キャンペーン間で効率差", "予算過不足", "IS損失(予算)"],
    steps: ["媒体タイプ別/キャンペーン別のCPA・IS損失を比較", "効率の悪い側→良い側へ移動 or 増額", "契約予算と整合を確認"],
    check: "±20%超は上長、+30%/回上限、大型は二段階承認。" },
  { m: /計測/, t: "計測整理・確認",
    why: "重複・不要なCVアクションは数値を歪め、自動入札を誤らせる。",
    causes: ["CVアクションの重複", "不要な旧CVが残存", "計測タグの二重設置"],
    steps: ["CVアクション一覧を確認", "重複/不要を整理し主要CVに一本化", "変更前後で数値を検証"],
    check: "変更は計測担当と。推測で消さない。" },
  { m: /品質スコア|QS|LP|関連性/, t: "広告文/LP改善（品質スコア）",
    why: "KWと広告文/LPの関連性不足で品質スコアが低くCPCが高い。",
    causes: ["広告文にKWが入っていない", "LPと広告訴求の不一致", "LPの表示速度/内容"],
    steps: ["低QSキーワードを抽出", "広告文にKWを反映", "LPの見出し/内容を広告と整合"],
    check: "医療・美容の表現規定を確認。" },
  { m: /入札|CPA/, t: "入札調整",
    why: "CPAが目標から乖離。入札で軌道修正する。",
    causes: ["目標CPA超過/未達", "自動入札の学習状態", "競合・季節"],
    steps: ["目標CPA比を確認", "上限CPA/tCPAを調整", "急な変更は学習リセットに注意"],
    check: "大型は二段階承認。急激な増減は避ける。" },
  { m: /整理|アーカイブ|アカウント/, t: "アカウント整理",
    why: "停止キャンペーンの放置は管理を煩雑にしミスを誘発。",
    causes: ["終了/停止の放置", "命名規則の乱れ"],
    steps: ["停止/終了をアーカイブ", "命名規則で整理"],
    check: "配信中を誤ってアーカイブしない。" },
  { m: /接続|トークン/, t: "接続エラー・トークン期限",
    why: "データ取得が止まり監視できなくなる。運用の目が塞がる。",
    causes: ["トークン失効/期限接近", "システムユーザー/権限", "支払い停止"],
    steps: ["接続担当へ即連絡", "トークン/システムユーザーを更新"],
    check: "個人アカウント依存を避け組織所有へ（CLAUDE.md §3.3）。" },
];
function playbookFor(kind) { if (!kind) return null; for (const p of PLAYBOOK) { if (p.m.test(kind)) return p; } return null; }
function Playbook({ kind }) {
  const pb = playbookFor(kind);
  const [open, setOpen] = useState(false);
  if (!pb) return null;
  const stop = (e) => e.stopPropagation();
  return (
    <div onClick={stop} style={{ marginBottom: 10 }}>
      <button onClick={() => setOpen((v) => !v)} style={{ border: "1px solid #cfe8ee", background: "#ecf7fa", color: "#0e7490", borderRadius: 8, padding: "4px 10px", fontSize: 11.5, fontWeight: 700, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 5 }}>💡 考え方・対応手順 {open ? "▲" : "▼"}</button>
      {open && (
        <div style={{ marginTop: 6, fontSize: 12, color: "#334155", background: "#f8faf9", border: "1px solid #eaeeec", borderRadius: 8, padding: "10px 12px", lineHeight: 1.6 }}>
          <div style={{ fontWeight: 700, color: "#0e3a46", marginBottom: 4 }}>{pb.t}</div>
          <div style={{ marginBottom: 5 }}><b style={{ color: "#b45309" }}>なぜ </b>{pb.why}</div>
          <div style={{ marginBottom: 5 }}><b style={{ color: "#64748b" }}>原因候補</b><ul style={{ margin: "2px 0 0", paddingLeft: 18 }}>{pb.causes.map((c, i) => <li key={i}>{c}</li>)}</ul></div>
          <div style={{ marginBottom: 5 }}><b style={{ color: "#0891b2" }}>対応手順</b><ol style={{ margin: "2px 0 0", paddingLeft: 18 }}>{pb.steps.map((s, i) => <li key={i}>{s}</li>)}</ol></div>
          <div><b style={{ color: "#4338ca" }}>確認 </b>{pb.check}</div>
        </div>
      )}
    </div>
  );
}
function ProposalCard({ p, decide, onClient, hideClient, url }) {
  const s = SEV[p.severity];
  // 左＝クライアント名/媒体/種別・信頼度など「何の・どの提案か」、右＝内容と操作。左右2カラム（狭幅では自動で縦積み）
  return (
    <div style={{ background: "#fff", border: "1px solid #e9eef1", borderRadius: 12, padding: 4, display: "grid", gridTemplateColumns: "minmax(150px,190px) 1fr", gap: 0, alignItems: "stretch", boxShadow: "0 1px 3px rgba(16,42,31,.05), 0 1px 2px rgba(16,42,31,.03)", overflow: "hidden" }}>
      {/* 左カラム：クライアント名・媒体・種別・バッジ（薄い面で右と視覚的に分割） */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8, background: "#f7fafb", borderRadius: 9, padding: "12px 13px", minWidth: 0 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, color: s.chipText }}><Circle size={8} fill={s.dot} color={s.dot} />{s.label}</div>
        {!hideClient && <button onClick={() => onClient && onClient(p.client)} style={{ fontWeight: 700, fontSize: 14.5, lineHeight: 1.35, textAlign: "left", background: "none", border: "none", padding: 0, cursor: onClient ? "pointer" : "default", color: "#0e3a46" }}>{p.client}</button>}
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}><MediaPill m={p.media} /><span style={{ fontSize: 11.5, fontWeight: 700, color: "#475569" }}>{p.kind}</span></div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {p.confidence && <span title="データ量から見た確からしさ" style={{ fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 6, background: "#fff", border: "1px solid #e3e9ec", color: p.confidence === "高" ? "#0891b2" : p.confidence === "中" ? "#b45309" : "#64748b" }}>信頼度 {p.confidence}</span>}
          {p.twoStep && <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 6, background: "#fff", border: "1px solid #d7dcf5", color: "#4338ca" }}>二段階承認</span>}
        </div>
      </div>
      {/* 右カラム：内容と操作 */}
      <div style={{ minWidth: 0, padding: "12px 14px" }}>
        <div style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
          <span style={{ color: "#64748b" }}>{p.cur}</span><ChevronRight size={14} color="#94a3b8" /><span style={{ fontWeight: 700, color: "#0e3a46" }}>{p.next}</span>
        </div>
        <div style={{ fontSize: 12.5, color: "#475569", background: "#f8faf9", borderRadius: 8, padding: "8px 10px", marginBottom: 8, lineHeight: 1.6 }}><b style={{ color: "#0891b2" }}>AI </b>{p.reason}</div>
        {p.impact && <div style={{ fontSize: 12, color: "#0e7490", marginBottom: 8, background: "#ecf7fa", border: "1px solid #cfe8ee", borderRadius: 8, padding: "6px 10px" }}><b>📈 期待効果 </b>{p.impact}</div>}
        {p.actionValue && <div style={{ fontSize: 12, color: "#92400e", marginBottom: 10, background: "#fff8ec", border: "1px solid #fde3bf", borderRadius: 8, padding: "6px 10px" }}><b>🎯 目安 </b>{p.actionValue}</div>}
        <Playbook kind={p.kind} />
        {/* 修正依頼 #23：承認・却下が何に対する判断かを、押す前に分かるように書く */}
        <div style={{ fontSize: 11.5, color: "#475569", marginBottom: 8, lineHeight: 1.6 }}>
          <span style={{ color: "#94a3b8" }}>承認＝この変更を担当が媒体の管理画面（↗ 修正画面）で行うと決める。却下＝今回は行わない（理由を残す）。どちらもこの画面から広告は変わりません。</span>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <button onClick={() => decide(p, "approved")} title="この変更を行うと決めて記録する（広告の変更は修正画面から担当が行う）" style={{ ...btnP, whiteSpace: "nowrap" }}><Check size={15} />{p.twoStep ? "レビュー承認（進める）" : "承認（進める）"}</button>
          <button onClick={() => decide(p, "rejected")} title="今回は行わない。理由を記録する" style={{ ...btnS, whiteSpace: "nowrap" }}><X size={15} /> 却下（見送る）</button>
          {url && <a href={url} target="_blank" rel="noopener noreferrer" style={{ ...btnS, textDecoration: "none", marginLeft: "auto", whiteSpace: "nowrap", color: platformColor(p.media) }}>↗ 修正画面</a>}
        </div>
      </div>
    </div>
  );
}
function Card({ children }) { return <div style={{ background: "#fff", border: "1px solid #eaeeec", borderRadius: 14, padding: "15px 17px", boxShadow: "0 1px 3px rgba(16,42,31,.05), 0 1px 2px rgba(16,42,31,.03)" }}>{children}</div>; }

// 全運用アカウント（社）のカードグリッド。健全性の低い順・アラート表示・クリックで社別詳細。
function PortfolioGrid({ clients, onOpen }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 12 }}>
      {[...clients].sort((x, y) => worstHealth(y.accts) - worstHealth(x.accts)).map((cl) => {
        const a = agg(cl.accts);
        const cAlerts = alertsOf(cl.accts);
        const hk = rankToHk(worstHealth(cl.accts));
        const hlabel = HLABEL[hk];
        return (
          <button key={cl.client} onClick={() => onOpen(cl.client)} style={{ textAlign: "left", cursor: "pointer",
            background: "#fff", border: "1px solid #eaeeec", borderLeft: `3px solid ${HC[hk]}`, borderRadius: 12, padding: 15 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{cl.client}{cl.tier === "large" && <LargePill />}</div>
              <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 700, color: HC[hk] }}>
                <Circle size={8} fill={HC[hk]} color={HC[hk]} />{hlabel}</span>
            </div>
            <div style={{ fontSize: 11.5, color: "#64748b", margin: "3px 0 10px" }}>月額規模 {man(cl.monthly)}/月</div>
            <div style={{ display: "flex", gap: 5, marginBottom: 10 }}>
              {cl.accts.map((x) => <MediaPill key={x.id} m={x.media} />)}
            </div>
            <div style={{ display: "flex", gap: 14, fontSize: 12, marginBottom: cAlerts.length ? 10 : 0 }}>
              <MiniStat label="消化" value={yen(a.spend)} />
              <MiniStat label="CPA" value={a.cpa ? yen(a.cpa) : "—"} bad={hk !== "good"} />
              <MiniStat label="CV" value={a.cv + "件"} />
            </div>
            {cAlerts.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 5, borderTop: "1px solid #f1f5f4", paddingTop: 8 }}>
                {cAlerts.map((al, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5 }}>
                    <Circle size={7} fill={SEV[al.sev].dot} color={SEV[al.sev].dot} />
                    <MediaPill m={al.media} /><span style={{ color: "#475569" }}>{al.msg}</span>
                  </div>
                ))}
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
// ① 今日の要対応：運用者がまず見るパネル。重要度順・事実+推奨対応つき・確認済み/様子見/メモで対応管理。
// アラートの「やること」（修正依頼 #23）。monitor.py の approve「担当（…）」から中身を取り出す。無ければプレイブックの最初の手順
function todo(a) {
  const t = (a.action || "").trim();
  // 「上長（…）」「担当（…）」「接続担当：…」→ 中身を先に、担当以外の人は後ろに（）で添える
  const m = t.match(/^([^（(：:]{1,8})[（(](.+)[）)]$/) || t.match(/^([^（(：:]{1,8})[：:]\s*(.+)$/);
  const body = m ? (m[1] === "担当" ? m[2] : `${m[2]}（${m[1]}）`) : t;
  if (body) return body;
  const pb = playbookFor(a.kind);
  return pb ? pb.steps[0] : "";
}
function TodayActions({ items, handled, ops, approvals, onClient, onAck, onSnooze, onUntilWorse, onMemo, onClear, onDecide, onUndo, generatedAt, proposals = [], renderProposal, log }) {
  const [editKey, setEditKey] = useState(null);
  const [draft, setDraft] = useState("");
  const [showHandled, setShowHandled] = useState(false);
  const crit = items.filter((i) => i.severity === "critical").length;
  const warn = items.filter((i) => i.severity === "warning").length;
  const info = items.filter((i) => i.severity === "info").length;
  const np = proposals.length;
  const accent = crit ? "#dc2626" : warn ? "#d97706" : "#0891b2";
  const nh = (handled || []).length;
  const btn = { fontSize: 10.5, fontWeight: 700, padding: "2px 8px", borderRadius: 6, border: "1px solid #d7e0db", background: "#fff", cursor: "pointer", color: "#475569" };
  const stop = (e) => e.stopPropagation();

  const renderRow = (a) => {
    const s = SEV[a.severity] || SEV.warning;
    const op = (ops && ops[a.key]) || {};
    return (
      <div key={a.key} onClick={() => onClient && onClient(a.client)} style={{ display: "flex", alignItems: "flex-start", gap: 11, padding: "12px 14px", border: "1px solid #e9eef1", borderRadius: 12, background: "#fff", boxShadow: "0 1px 2px rgba(16,42,31,.04)", cursor: onClient ? "pointer" : "default" }}>
        <span style={{ flexShrink: 0, marginTop: 3, display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, color: s.chipText, minWidth: 52 }}><Circle size={8} fill={s.dot} color={s.dot} />{s.label}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#0e3a46" }}>
            {a.client}<MediaPill m={a.media} />
            {a.kind && <span style={{ fontSize: 11.5, fontWeight: 700, color: s.chipText, marginLeft: 4 }}>{a.kind}</span>}
            {a.since && <span title="このアラートが最初に出た日時（毎朝の判定で続けて出ている間は変わらない）" style={{ fontSize: 10.5, fontWeight: 600, color: "#64748b", marginLeft: 8 }}>🕒 {sinceLabel(a.since)}から</span>}
          </div>
          <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>{a.fact}</div>
          {a.note && <div style={{ fontSize: 11.5, color: "#0e3a46", marginTop: 3, background: "#eef7f9", borderRadius: 6, padding: "3px 7px" }}>🗂 {a.note}</div>}
          {todo(a) && <div style={{ fontSize: 11.5, color: "#334155", marginTop: 3 }}><b style={{ color: "#0891b2" }}>やること </b>{todo(a)}</div>}
          <div style={{ marginTop: 5 }}><Playbook kind={a.kind} /></div>
          {op.memo && editKey !== a.key && <div style={{ fontSize: 11.5, color: "#0e3a46", marginTop: 3, background: "#fff8e1", borderRadius: 6, padding: "3px 7px" }}>📝 {op.memo}</div>}
          {editKey === a.key ? (
            <div onClick={stop} style={{ display: "flex", gap: 6, marginTop: 5 }}>
              <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="メモ（この端末に保存）"
                style={{ flex: 1, minWidth: 0, fontSize: 11.5, padding: "4px 8px", border: "1px solid #d7e0db", borderRadius: 6 }} />
              <button style={btn} onClick={() => { onMemo(a.key, draft.trim()); setEditKey(null); }}>保存</button>
              <button style={btn} onClick={() => setEditKey(null)}>取消</button>
            </div>
          ) : (
            <div onClick={stop} style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
              <button style={{ ...btn, background: "linear-gradient(180deg,#06b6d4,#0891b2)", color: "#fff", border: "none", boxShadow: "0 1px 2px rgba(8,145,178,.3)" }} title="「やること」を済ませた（何をしたかを記録できます）" onClick={() => onDecide && onDecide(a, "approved")}><Check size={12} style={{ verticalAlign: "-2px" }} /> 対応した</button>
              <button style={{ ...btn, color: "#b91c1c", borderColor: "#f0c9c9" }} title="意図どおり等で、手を入れない（理由を記録します）" onClick={() => onDecide && onDecide(a, "rejected")}><X size={12} style={{ verticalAlign: "-2px" }} /> 対応不要</button>
              <button style={btn} title="7日間、画面と朝の通知に出さない" onClick={() => onSnooze(a.key, 7)}>7日止める</button>
              <button style={btn} title="30日間、画面と朝の通知に出さない" onClick={() => onSnooze(a.key, 30)}>30日止める</button>
              <button style={btn} title="今より重くなったら（注意→悪化→重大）また出す" onClick={() => onUntilWorse(a.key, a.severity)}>悪化したら出す</button>
              <button style={btn} onClick={() => { setEditKey(a.key); setDraft(op.memo || ""); }}>メモ</button>
              {a.url && <a href={a.url} target="_blank" rel="noopener noreferrer" style={{ ...btn, textDecoration: "none", color: platformColor(a.media), borderColor: "#c7d2fe" }}>↗ {platformLabel(a.media)}を開く</a>}
            </div>
          )}
        </div>
        {onClient && <ChevronRight size={15} color="#cbd5e1" style={{ flexShrink: 0, marginTop: 2 }} />}
      </div>
    );
  };

  if (!items.length && !nh && !np) {
    return (
      <div style={{ background: "#fff", border: "1px solid #eaeeec", borderTop: "3px solid #0891b2", borderRadius: 12, padding: "16px 18px", marginBottom: 20, display: "flex", alignItems: "center", gap: 10 }}>
        <ShieldCheck size={20} color="#0891b2" />
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#0e3a46" }}>本日、要対応はありません</div>
          <div style={{ fontSize: 11.5, color: "#94a3b8", marginTop: 2 }}>全アカウント基準内・急変なし。{generatedAt ? `（監視 ${generatedAt}）` : ""}</div>
        </div>
      </div>
    );
  }
  return (
    <div style={{ background: "#fff", border: "1px solid #e7ecef", borderRadius: 14, padding: "16px 18px 14px", marginBottom: 20, boxShadow: "0 1px 3px rgba(16,42,31,.05), 0 1px 2px rgba(16,42,31,.03)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <AlertTriangle size={18} color={items.length ? accent : "#0891b2"} />
          <span style={{ fontSize: 15, fontWeight: 700, color: "#0e3a46" }}>今日の要対応 <span style={{ color: items.length ? accent : "#0891b2" }}>{items.length + np}件</span></span>
        </div>
        <div style={{ display: "flex", gap: 8, fontSize: 11.5, fontWeight: 700 }}>
          {crit > 0 && <span style={{ color: "#dc2626" }}>● 要対応 {crit}</span>}
          {warn > 0 && <span style={{ color: "#d97706" }}>● 注意 {warn}</span>}
          {info > 0 && <span style={{ color: "#0891b2" }}>● 提案 {info}</span>}
          {np > 0 && <span style={{ color: "#4338ca" }}>● 改善の提案 {np}</span>}
          {generatedAt && <span style={{ color: "#94a3b8", fontWeight: 400 }}>監視 {generatedAt}</span>}
        </div>
      </div>
      {items.length || np ? (
        <>
          {[["miss", "ミス・停止（先に確認）", "#b91c1c"], ["perf", "数値の変化（分析は Report GLASS）", "#0e7490"]].map(([g, label, col]) => {
            const gi = items.filter((a) => (a.group === "miss" ? "miss" : "perf") === g);
            return gi.length ? (
              <div key={g} style={{ marginTop: 6, marginBottom: 6 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: col, margin: "4px 0 6px" }}>{label} {gi.length}件</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(360px,1fr))", gap: 10 }}>{gi.map(renderRow)}</div>
              </div>
            ) : null;
          })}
          {np > 0 && (
            <div style={{ marginTop: 10, marginBottom: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#4338ca", margin: "4px 0 2px" }}>改善の提案（AIの下書き） {np}件</div>
              <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 6 }}>承認すると「進める」と記録されます。広告の変更は担当が修正画面から行います（この画面からは変わりません）。</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>{proposals.map(renderProposal)}</div>
            </div>
          )}
        </>
      ) : (
        <div style={{ fontSize: 12.5, color: "#64748b", padding: "4px 2px" }}>未対応はありません（対応済み・様子見 {nh}件）。</div>
      )}
      {nh > 0 && (
        <div style={{ marginTop: 12 }}>
          <button onClick={() => setShowHandled((v) => !v)} style={{ border: "none", background: "none", cursor: "pointer", fontSize: 12, fontWeight: 700, color: "#64748b", padding: 0 }}>
            対応済み・様子見 {nh}件 {showHandled ? "▲" : "▼"}
          </button>
          {showHandled && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 8, marginTop: 8 }}>
              {handled.map((a) => {
                const op = (ops && ops[a.key]) || {};
                const dec = approvals && approvals["alert:" + a.key];
                const st = dec ? ((dec.decision === "approved" ? "✅ 対応した" : "🚫 対応不要") + (dec.reason ? `・${dec.reason}` : ""))
                  : op.status === "ack" ? "確認済み" : op.status === "snooze" ? `止め中〜${(op.until || "").slice(0, 10)}`
                  : op.status === "untilWorse" ? "悪化したら出す" : "";
                const by = dec ? dec.by : op.by;
                return (
                  <div key={a.key} style={{ display: "flex", alignItems: "flex-start", gap: 8, padding: "8px 10px", border: "1px solid #f1f5f4", borderRadius: 8, background: "#fafbfa", opacity: 0.85 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>{a.client}<MediaPill m={a.media} />{a.kind && <span style={{ marginLeft: 4, color: "#94a3b8" }}>{a.kind}</span>}</div>
                      <div style={{ fontSize: 11, color: dec ? (dec.decision === "approved" ? "#0891b2" : "#b91c1c") : "#94a3b8", marginTop: 1, fontWeight: dec ? 700 : 400 }}>{st}{by ? `・${by}` : ""}{op.memo ? `・📝${op.memo}` : ""}</div>
                    </div>
                    <button style={{ ...btn, flexShrink: 0 }} onClick={() => dec ? (onUndo && onUndo(a)) : onClear(a.key)}>戻す</button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
      {log}
    </div>
  );
}
// 金額表示（円・負値は−）。予算/契約表示の共通フォーマッタ。
function fmtYen(n) { if (n == null || isNaN(n)) return "—"; return (n < 0 ? "−¥" : "¥") + Math.abs(n).toLocaleString("ja-JP"); }

// ===== 予算モデル =====
// budgets[client] = { base:[{media,amount}], months:{ "YYYY-MM":{ contract:[{media,amount}]|null, adds:[{label,media,amount}] } } }
// 契約は「変更した月だけ」記録し、以降の月は引き継ぐ（carry-forward）。追加はその月だけ有効（キャンペーン等）。
function sumLines(lines) { return (lines || []).reduce((s, l) => s + (Number(l.amount) || 0), 0); }
// 指定月の実効予算：契約(当月変更→直近過去→base→benchmarks月予算)＋当月の追加。
function effectiveBudget(bud, month, fallbackMonthly) {
  bud = bud || {};
  const months = bud.months || {};
  let contract = null, contractMonth = null;
  if (months[month] && Array.isArray(months[month].contract) && months[month].contract.length) { contract = months[month].contract; contractMonth = month; }
  if (!contract) {
    const past = Object.keys(months).filter((m) => m < month && Array.isArray(months[m].contract) && months[m].contract.length).sort();
    if (past.length) { contractMonth = past[past.length - 1]; contract = months[contractMonth].contract; }
  }
  if (!contract && Array.isArray(bud.base) && bud.base.length) { contract = bud.base; contractMonth = "base"; }
  const fromBench = !contract;
  if (!contract) contract = fallbackMonthly != null ? [{ media: "（契約未設定）", amount: fallbackMonthly }] : [];
  const adds = (months[month] && Array.isArray(months[month].adds)) ? months[month].adds : [];
  const contractTotal = sumLines(contract);
  const addsTotal = adds.reduce((s, a) => s + (Number(a.amount) || 0), 0);
  return { contract, contractMonth, adds, contractTotal, addsTotal, total: contractTotal + addsTotal, fromBench };
}
// monthly.json（Google/Meta両対応の月次）から当月(部分)の client 実消化・CV を合算。
function clientMonthActual(accts, monthlyMap, month) {
  let cost = 0, cv = 0, has = false;
  (accts || []).forEach((c) => {
    const arr = monthlyMap[`${c.client}|${c.media}`] || [];
    const e = arr.find((x) => x.month === month);
    if (e) { has = true; cost += e.cost || 0; cv += e.cv || 0; }
  });
  return has ? { cost, cv } : null;
}

// クライアントの契約予算パネル。契約(媒体別)＋追加(キャンペーン)＝今月の予算。実消化(monthly.json)と対比し、消化ペース・月末着地を「今月の予算」基準で表示。
function ClientBudgetCard({ cl, bud, monthlyMap, asOfDate }) {
  const now = asOfDate || new Date();
  const month = now.toISOString().slice(0, 7);
  const [Y, M] = month.split("-").map(Number);
  const daysInMonth = new Date(Y, M, 0).getDate();
  const elapsed = Math.min(daysInMonth, Math.max(1, now.getDate()));
  const eb = effectiveBudget(bud, month, cl.monthly);
  const act = clientMonthActual(cl.accts, monthlyMap, month);
  const spentMTD = act ? act.cost : null;
  const cvMTD = act ? act.cv : null;
  const pace = (spentMTD != null && eb.total) ? Math.round((spentMTD / eb.total) * 100) : null;
  const projSpend = spentMTD != null ? Math.round((spentMTD / elapsed) * daysInMonth) : null;
  const projPct = (projSpend != null && eb.total) ? Math.round((projSpend / eb.total) * 100) : null;
  const projCv = cvMTD != null ? Math.round((cvMTD / elapsed) * daysInMonth) : null;
  const projC = projPct == null ? "#475569" : Math.abs(projPct - 100) <= 10 ? "#0891b2" : projPct > 100 ? "#dc2626" : "#d97706";
  const paceC = pace == null ? "#94a3b8" : pace > 110 ? "#dc2626" : pace >= 45 ? "#0891b2" : "#d97706";
  const box = { background: "#fff", border: "1px solid #eaeeec", borderRadius: 14, boxShadow: "0 1px 3px rgba(16,42,31,.05),0 1px 2px rgba(16,42,31,.03)", padding: 15, marginBottom: 22 };
  const lbl = { fontSize: 10.5, color: "#94a3b8" };
  return (
    <div style={box}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 10 }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: "#0e3a46" }}>今月の予算（契約 ＋ 追加）</span>
        <span style={{ fontSize: 12, color: "#64748b" }}>{M}月</span>
        {eb.fromBench && <span style={{ fontSize: 10.5, color: "#b45309", background: "#fdf6e3", borderRadius: 6, padding: "1px 7px" }}>契約未設定（月予算から仮置き・目標設定で登録）</span>}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1.1fr 0.9fr", gap: 14, alignItems: "start" }}>
        {/* 契約 */}
        <div>
          <div style={{ ...lbl, marginBottom: 3 }}>契約（媒体別）{eb.contractMonth && eb.contractMonth !== month && eb.contractMonth !== "base" ? `・${eb.contractMonth.replace("-", "年")}月〜` : ""}</div>
          {eb.contract.length === 0 ? <div style={{ fontSize: 12, color: "#94a3b8" }}>—</div> : eb.contract.map((l, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "#334155", padding: "1px 0" }}>
              <span style={{ color: "#cbd5e1" }}>└</span><span style={{ fontWeight: 600 }}>{l.media || "（媒体未記入）"}</span>
              <span style={{ marginLeft: "auto", fontVariantNumeric: "tabular-nums", fontWeight: 700 }}>{fmtYen(l.amount)}</span>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 6, fontSize: 12, color: "#64748b", borderTop: "1px dashed #eef4f7", marginTop: 3, paddingTop: 3 }}>契約計 <b style={{ color: "#0e3a46" }}>{fmtYen(eb.contractTotal)}</b></div>
        </div>
        {/* 追加 */}
        <div>
          <div style={{ ...lbl, marginBottom: 3 }}>今月の追加（キャンペーン等）</div>
          {eb.adds.length === 0 ? <div style={{ fontSize: 12, color: "#94a3b8" }}>なし</div> : eb.adds.map((a, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "#334155", padding: "1px 0" }}>
              <span style={{ color: "#1a56db", fontWeight: 700 }}>＋</span><span style={{ fontWeight: 600 }}>{a.label || "追加"}{a.media ? `（${a.media}）` : ""}</span>
              <span style={{ marginLeft: "auto", fontVariantNumeric: "tabular-nums", fontWeight: 700, color: "#1a56db" }}>{fmtYen(a.amount)}</span>
            </div>
          ))}
          {eb.adds.length > 0 && <div style={{ display: "flex", justifyContent: "flex-end", gap: 6, fontSize: 12, color: "#64748b", borderTop: "1px dashed #eef4f7", marginTop: 3, paddingTop: 3 }}>追加計 <b style={{ color: "#1a56db" }}>{fmtYen(eb.addsTotal)}</b></div>}
        </div>
        {/* 今月の予算 */}
        <div style={{ background: "#f0f7f4", borderRadius: 10, padding: "10px 12px", textAlign: "center" }}>
          <div style={lbl}>今月の予算</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#0e3a46", fontVariantNumeric: "tabular-nums" }}>{fmtYen(eb.total)}</div>
          <div style={{ fontSize: 10.5, color: "#64748b" }}>契約 {fmtYen(eb.contractTotal)}{eb.addsTotal ? ` ＋ 追加 ${fmtYen(eb.addsTotal)}` : ""}</div>
        </div>
      </div>
      {/* 予算消化・月末着地（今月の予算基準） */}
      <div style={{ marginTop: 12, borderTop: "1px solid #f1f5f4", paddingTop: 10 }}>
        {spentMTD == null ? (
          <div style={{ fontSize: 12, color: "#94a3b8" }}>当月の実消化データがありません（monthly.json 未取得）。</div>
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 5, flexWrap: "wrap", gap: 4 }}>
              <span style={{ color: "#64748b" }}>予算消化（当月）</span>
              <span style={{ color: paceC, fontWeight: 700 }}>{fmtYen(spentMTD)} / {fmtYen(eb.total)}（{pace}%）・{elapsed}/{daysInMonth}日</span>
            </div>
            <div style={{ height: 7, background: "#eef1f4", borderRadius: 999, overflow: "hidden", marginBottom: 10 }}>
              <div style={{ width: Math.min(pace || 0, 100) + "%", height: "100%", background: paceC }} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
              <div><div style={lbl}>着地見込（費用）</div><div style={{ fontSize: 14, fontWeight: 700, color: projC }}>{fmtYen(projSpend)}</div><div style={lbl}>今月の予算比 {projPct}%</div></div>
              <div><div style={lbl}>着地見込（CV）</div><div style={{ fontSize: 14, fontWeight: 700, color: "#0e3a46" }}>{projCv}件</div><div style={lbl}>当月 {cvMTD}件</div></div>
              <div><div style={lbl}>残り予算</div><div style={{ fontSize: 14, fontWeight: 700, color: eb.total - spentMTD < 0 ? "#dc2626" : "#0e3a46" }}>{fmtYen(eb.total - spentMTD)}</div><div style={lbl}>残 {daysInMonth - elapsed}日</div></div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ===== 期間集計（任意の開始日〜終了日で集計・過去13か月）=====
// 修正依頼 2026-11-06（今井）「任意で設定した日付や期間で数値が集計できるように」。データは history.json（毎朝 fetch_daily_history.py が更新）。
// 日付は "YYYY-MM-DD" 文字列のまま UTC で計算（端末のタイムゾーンでずれないように）。
const _D = (s) => new Date(s + "T00:00:00Z");
const _S = (d) => d.toISOString().slice(0, 10);
const addDays = (s, n) => _S(new Date(_D(s).getTime() + n * 864e5));
const daysBetween = (s, e) => Math.round((_D(e) - _D(s)) / 864e5) + 1;
const monthStart = (s, back = 0) => { const d = _D(s); return _S(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - back, 1))); };
const monthEnd = (s, back = 0) => { const d = _D(s); return _S(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - back + 1, 0))); };
const yearAgo = (s) => { const d = _D(s); return _S(new Date(Date.UTC(d.getUTCFullYear() - 1, d.getUTCMonth(), d.getUTCDate()))); };
const zeroT = () => ({ cost: 0, imp: 0, clk: 0, cv: 0 });
const addT = (a, b) => ({ cost: a.cost + b.cost, imp: a.imp + b.imp, clk: a.clk + b.clk, cv: a.cv + b.cv });
const deriveT = (t) => ({ ...t, ctr: t.imp ? (t.clk / t.imp) * 100 : null, cpc: t.clk ? t.cost / t.clk : null,
  cvr: t.clk ? (t.cv / t.clk) * 100 : null, cpa: t.cv ? t.cost / t.cv : null });
function sumRows(d, s, e) { // d は日付昇順の [日付, 費用, 表示, クリック, CV]
  const t = zeroT();
  for (const r of d || []) { if (r[0] < s) continue; if (r[0] > e) break; t.cost += r[1]; t.imp += r[2]; t.clk += r[3]; t.cv += r[4]; }
  return t;
}
function periodPresets(from, last) {
  return [
    { id: "thisMonth", label: "今月", s: monthStart(last), e: last },
    { id: "lastMonth", label: "先月", s: monthStart(last, 1), e: monthEnd(last, 1) },
    { id: "d7", label: "直近7日", s: addDays(last, -6), e: last },
    { id: "d30", label: "直近30日", s: addDays(last, -29), e: last },
    { id: "m3", label: "過去3か月", s: monthStart(last, 3), e: monthEnd(last, 1) },
    { id: "ytd", label: "今年", s: last.slice(0, 4) + "-01-01", e: last },
    { id: "all", label: "13か月すべて", s: from, e: last },
  ].map((p) => ({ ...p, s: p.s < from ? from : p.s, e: p.e > last ? last : p.e }));
}
const fmtPct = (v) => (v == null ? "—" : v.toFixed(2) + "%");
const fmtCv = (v) => (Math.round(v * 10) / 10).toLocaleString("ja-JP");
const PERIOD_COLS = [ // good: 1=増えると良い / -1=減ると良い / 0=中立（費用）
  { k: "cost", label: "費用", f: (x) => yen(Math.round(x.cost)), good: 0 },
  { k: "imp", label: "表示回数", f: (x) => num(x.imp), good: 1 },
  { k: "clk", label: "クリック", f: (x) => num(x.clk), good: 1 },
  { k: "ctr", label: "CTR", f: (x) => fmtPct(x.ctr), good: 1 },
  { k: "cpc", label: "CPC", f: (x) => (x.cpc == null ? "—" : yen(Math.round(x.cpc))), good: -1 },
  { k: "cv", label: "CV", f: (x) => fmtCv(x.cv), good: 1 },
  { k: "cvr", label: "CVR", f: (x) => fmtPct(x.cvr), good: 1 },
  { k: "cpa", label: "CPA", f: (x) => (x.cpa == null ? "—" : yen(Math.round(x.cpa))), good: -1 },
];

// client を渡すとその社の口座（媒体）別、clientOptions を渡すと「全クライアント／各社」を切り替えて集計。
function PeriodSummary({ history, client, clientOptions, onClient }) {
  const from = history && history.from, to = history && history.to;
  const last = from && to ? (to > from ? addDays(to, -1) : to) : ""; // 既定は昨日まで（当日は取得時点の途中値のため）
  const presets = useMemo(() => (from && last ? periodPresets(from, last) : []), [from, last]);
  const [range, setRange] = useState(null);
  const [cmp, setCmp] = useState("prev");
  const [scope, setScope] = useState("");
  const [off, setOff] = useState({}); // 手法のスイッチ（修正依頼#17）。true のものを集計から外す
  const box = { background: "#fff", border: "1px solid #eaeeec", borderRadius: 14, boxShadow: "0 1px 3px rgba(16,42,31,.05),0 1px 2px rgba(16,42,31,.03)" };
  if (!history) {
    return <div style={{ ...box, padding: "14px 16px", fontSize: 12.5, color: "#94a3b8", marginBottom: 22 }}>期間集計のデータ（過去13か月の日次）はまだありません。翌朝の自動取得後に表示されます。</div>;
  }
  const r = range || presets.find((p) => p.id === "thisMonth") || { id: "all", s: from, e: last };
  const target = client || scope;
  const accs = history.accounts.filter((a) => !target || a.client === target);
  const n = daysBetween(r.s, r.e);
  let cs = null, ce = null;
  if (cmp === "prev") { ce = addDays(r.s, -1); cs = addDays(ce, -(n - 1)); }
  if (cmp === "yoy") { cs = yearAgo(r.s); ce = yearAgo(r.e); }
  const cmpOk = !!cs && cs >= from;

  // 手法：Google は手法別（検索/P-MAX/デマンドジェン等・history.json の t）、ほかの媒体は媒体ごと。
  // 全部オンの口座は従来どおり合計（a.d）を使う＝スイッチを触らなければ数字は今までと同じ。
  const methodsOf = (a) => (a.t && Object.keys(a.t).length
    ? Object.keys(a.t).map((lab) => ({ k: `google:${lab}`, label: `Google ${lab}`, rows: a.t[lab] }))
    : [{ k: a.media, label: platformLabel(a.media), rows: a.d }]);
  const methodList = [];
  for (const a of accs) for (const m of methodsOf(a)) if (!methodList.some((x) => x.k === m.k)) methodList.push(m);
  methodList.sort((x, y) => x.label.localeCompare(y.label, "ja"));
  const partsOf = (a) => { const ms = methodsOf(a); return ms.some((m) => off[m.k]) ? ms.filter((m) => !off[m.k]).map((m) => m.rows) : [a.d]; };
  const offCount = methodList.filter((m) => off[m.k]).length;

  const groups = {};
  for (const a of accs) {
    const key = target ? `${a.media}|${a.acct}` : a.client;
    const g = groups[key] || (groups[key] = { key, client: a.client, acct: a.acct, medias: [], cur: zeroT(), prev: zeroT(), err: false });
    if (!g.medias.includes(a.media)) g.medias.push(a.media);
    for (const rows of partsOf(a)) {
      g.cur = addT(g.cur, sumRows(rows, r.s, r.e));
      if (cmpOk) g.prev = addT(g.prev, sumRows(rows, cs, ce));
    }
    if (a.error) g.err = true;
  }
  const all = Object.values(groups);
  const rows = all.filter((g) => g.cur.cost || g.cur.imp || g.prev.cost || g.prev.imp).sort((x, y) => y.cur.cost - x.cur.cost);
  const idle = all.length - rows.length;
  const tot = rows.reduce((t, g) => ({ cur: addT(t.cur, g.cur), prev: addT(t.prev, g.prev) }), { cur: zeroT(), prev: zeroT() });
  const T = deriveT(tot.cur), P = deriveT(tot.prev);
  const errs = all.filter((g) => g.err);

  // 日別の費用（グラフ用）
  const dayMap = {};
  for (const a of accs) for (const rows of partsOf(a)) for (const x of rows) { if (x[0] < r.s || x[0] > r.e) continue; dayMap[x[0]] = (dayMap[x[0]] || 0) + x[1]; }
  const days = []; for (let i = 0; i < n && i < 800; i++) { const d = addDays(r.s, i); days.push([d, dayMap[d] || 0]); }
  const maxDay = Math.max(1, ...days.map((x) => x[1]));

  const Delta = ({ a, b, good }) => {
    if (!cmpOk || a == null || b == null || !b) return <span style={{ color: "#cbd5e1" }}>—</span>;
    const p = ((a - b) / b) * 100;
    if (Math.abs(p) < 0.05) return <span style={{ color: "#94a3b8" }}>±0%</span>;
    const up = p > 0;
    const col = good === 0 ? "#64748b" : (up ? good > 0 : good < 0) ? "#0891b2" : "#dc2626";
    return <span style={{ color: col }}>{up ? "▲" : "▼"}{Math.abs(p).toFixed(1)}%</span>;
  };
  const setS = (v) => { if (!v) return; setRange({ id: "custom", s: v, e: v > r.e ? v : r.e }); };
  const setE = (v) => { if (!v) return; setRange({ id: "custom", s: v < r.s ? v : r.s, e: v }); };
  const nameOf = (g) => (target ? `${platformLabel(g.medias[0])}（${g.acct}）` : g.client);
  const downloadCsv = () => {
    const head = ["名前", "媒体", ...PERIOD_COLS.map((c) => c.label), ...(cmpOk ? ["比較_費用", "比較_CV", "比較_CPA"] : [])];
    const vals = (t) => { const x = deriveT(t); return [Math.round(x.cost), x.imp, x.clk, x.ctr == null ? "" : x.ctr.toFixed(2) + "%", x.cpc == null ? "" : Math.round(x.cpc), Math.round(x.cv * 10) / 10, x.cvr == null ? "" : x.cvr.toFixed(2) + "%", x.cpa == null ? "" : Math.round(x.cpa)]; };
    const cmpVals = (t) => { const x = deriveT(t); return cmpOk ? [Math.round(x.cost), Math.round(x.cv * 10) / 10, x.cpa == null ? "" : Math.round(x.cpa)] : []; };
    const body = [head, ...rows.map((g) => [nameOf(g), g.medias.map(platformLabel).join("/"), ...vals(g.cur), ...cmpVals(g.prev)]),
      ["合計", "", ...vals(tot.cur), ...cmpVals(tot.prev)]];
    const text = "﻿" + `集計期間,${r.s}〜${r.e}` + (cmpOk ? `,比較期間,${cs}〜${ce}` : "") + "\r\n" + body.map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    const el = document.createElement("a"); el.href = url; el.download = `期間集計_${target || "全クライアント"}_${r.s}_${r.e}.csv`; el.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const inp = { padding: "6px 9px", border: "1px solid #d7e0db", borderRadius: 8, fontSize: 12.5, background: "#fff", color: "#0f172a" };
  const tmpl = "minmax(170px,1.7fr) repeat(8, minmax(78px,1fr))";

  return (
    <div style={{ marginBottom: 24 }}>
      <SectionTitle icon={<span style={{ fontSize: 15 }}>📅</span>} title={target && !client ? `期間集計（${target}）` : "期間集計"}
        note={`開始日〜終了日を指定して集計（データ範囲 ${from}〜${to}・毎朝更新）。当日分は取得時点までの途中値です。`} />
      <div style={{ ...box, padding: "14px 16px" }}>
        {/* 期間の指定 */}
        <div className="no-print" style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
          {clientOptions && (
            <select value={scope} onChange={(e) => setScope(e.target.value)} style={{ ...inp, minWidth: 190 }}>
              <option value="">全クライアント</option>
              {clientOptions.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          )}
          <input type="date" value={r.s} min={from} max={to} onChange={(e) => setS(e.target.value)} style={inp} />
          <span style={{ color: "#94a3b8" }}>〜</span>
          <input type="date" value={r.e} min={from} max={to} onChange={(e) => setE(e.target.value)} style={inp} />
          <span style={{ fontSize: 12, color: "#64748b" }}>{n}日間</span>
          <select value={cmp} onChange={(e) => setCmp(e.target.value)} style={{ ...inp, marginLeft: 6 }}>
            <option value="prev">比較：前の期間（同じ日数）</option>
            <option value="yoy">比較：前年同期</option>
            <option value="none">比較しない</option>
          </select>
          <button onClick={downloadCsv} style={{ ...inp, cursor: "pointer", fontWeight: 700, color: "#0e7490", marginLeft: "auto" }}>CSVダウンロード</button>
        </div>
        <div className="no-print" style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
          {presets.map((p) => {
            const on = (range ? range.id : "thisMonth") === p.id;
            return <button key={p.id} onClick={() => setRange(p)} style={{ padding: "4px 11px", borderRadius: 999, fontSize: 12, fontWeight: 600, cursor: "pointer",
              border: "1px solid " + (on ? "#0891b2" : "#e2e8f0"), background: on ? "#0891b2" : "#fff", color: on ? "#fff" : "#475569" }}>{p.label}</button>;
          })}
        </div>
        {methodList.length > 1 && (
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, color: "#475569" }}>手法</span>
            {methodList.map((m) => {
              const on = !off[m.k];
              return (
                <button key={m.k} role="switch" aria-checked={on} onClick={() => setOff((cur) => ({ ...cur, [m.k]: !cur[m.k] }))}
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "3px 10px 3px 4px", borderRadius: 999, cursor: "pointer", fontSize: 11.5, fontWeight: 600,
                    border: "1px solid " + (on ? "#0891b2" : "#e2e8f0"), background: on ? "#e6f5f8" : "#f8fafc", color: on ? "#0e7490" : "#94a3b8" }}>
                  <span style={{ width: 26, height: 14, borderRadius: 999, background: on ? "#0891b2" : "#cbd5e1", position: "relative", flexShrink: 0 }}>
                    <span style={{ position: "absolute", top: 2, left: on ? 14 : 2, width: 10, height: 10, borderRadius: 999, background: "#fff" }} />
                  </span>{m.label}
                </button>
              );
            })}
            {offCount > 0 && <button onClick={() => setOff({})} style={{ fontSize: 11, color: "#0891b2", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}>すべてオン</button>}
            {offCount > 0 && <span style={{ fontSize: 11, color: "#b45309" }}>（{offCount}件の手法を集計から外しています）</span>}
          </div>
        )}
        <div style={{ fontSize: 11.5, color: "#64748b", marginBottom: 12 }}>
          集計期間 <b style={{ color: "#0e3a46" }}>{r.s}〜{r.e}</b>
          {cmp !== "none" && (cmpOk ? <> ／ 比較 {cs}〜{ce}</> : <span style={{ color: "#b45309" }}> ／ 比較期間がデータ範囲（{from}〜）外のため比較なし</span>)}
        </div>

        {/* 合計KPI */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(118px,1fr))", gap: 10, marginBottom: 14 }}>
          {PERIOD_COLS.map((c) => (
            <div key={c.k} style={{ background: "#f8fafb", borderRadius: 10, padding: "9px 11px" }}>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>{c.label}</div>
              <div style={{ fontSize: 16.5, fontWeight: 700, color: "#0e3a46", fontVariantNumeric: "tabular-nums" }}>{c.f(T)}</div>
              <div style={{ fontSize: 10.5, marginTop: 1 }}><Delta a={T[c.k]} b={P[c.k]} good={c.good} /></div>
            </div>
          ))}
        </div>

        {/* 日別の費用 */}
        {n > 1 && (
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>日別の費用（最大 {yen(Math.round(maxDay))}）</div>
            <svg viewBox={`0 0 ${days.length} 40`} preserveAspectRatio="none" style={{ width: "100%", height: 56, display: "block", background: "#fbfcfc", borderRadius: 6 }}>
              {days.map(([d, v], i) => (
                <rect key={d} x={i + 0.12} width={0.76} y={40 - (v / maxDay) * 38} height={(v / maxDay) * 38} fill="#22a6c4"><title>{`${d} ${yen(Math.round(v))}`}</title></rect>
              ))}
            </svg>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#94a3b8", marginTop: 2 }}><span>{r.s}</span><span>{r.e}</span></div>
          </div>
        )}

        {/* 明細 */}
        {rows.length === 0 ? (
          <div style={{ fontSize: 12.5, color: "#94a3b8", padding: "6px 2px" }}>この期間の実績はありません。</div>
        ) : (
          <div style={{ overflowX: "auto", border: "1px solid #eef1f0", borderRadius: 10 }}>
            <div style={{ minWidth: 880 }}>
              <div style={{ display: "grid", gridTemplateColumns: tmpl, gap: 6, padding: "8px 12px", background: TH_BG, fontSize: 11, fontWeight: 700, color: TH_FG }}>
                <span>{target ? "口座（媒体）" : "クライアント"}</span>
                {PERIOD_COLS.map((c) => <span key={c.k} style={{ textAlign: "right" }}>{c.label}</span>)}
              </div>
              {[...rows, { key: "__total", total: true, cur: tot.cur, prev: tot.prev, medias: [] }].map((g) => {
                const x = deriveT(g.cur), y = deriveT(g.prev);
                const click = !g.total && !target && onClient;
                return (
                  <div key={g.key} onClick={click ? () => onClient(g.client) : undefined} style={{ display: "grid", gridTemplateColumns: tmpl, gap: 6, padding: "8px 12px", alignItems: "start",
                    borderTop: g.total ? "2px solid #e6ebe8" : "1px solid #f1f5f4", background: g.total ? "#f8faf9" : "#fff", cursor: click ? "pointer" : "default", fontSize: 12.5 }}>
                    <span style={{ fontWeight: 700, color: "#0e3a46", minWidth: 0 }}>
                      {g.total ? `合計（${rows.length}${target ? "口座" : "社"}）` : target ? <><MediaPill m={g.medias[0]} /> <span style={{ fontWeight: 500, fontSize: 11.5, color: "#64748b" }}>{g.acct}</span></> : g.client}
                      {!g.total && !target && <div style={{ marginTop: 2 }}>{g.medias.map((m) => <MediaPill key={m} m={m} />)}</div>}
                      {g.err && <div style={{ fontSize: 10.5, color: "#b45309", fontWeight: 500 }}>※取得失敗あり（前回までの値）</div>}
                    </span>
                    {PERIOD_COLS.map((c) => (
                      <span key={c.k} style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                        <div style={{ fontWeight: g.total ? 800 : 600, color: "#0f172a" }}>{c.f(x)}</div>
                        {cmpOk && <div style={{ fontSize: 10.5 }}><Delta a={x[c.k]} b={y[c.k]} good={c.good} /></div>}
                      </span>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 8, lineHeight: 1.6 }}>
          ・比較の色：CV・クリック等は増加＝青／CPA・CPCは減少＝青、悪化は赤。費用は中立（灰）。
          {idle > 0 && <> ・この期間に実績のない{target ? "口座" : "社"} {idle}件は省略。</>}
          {errs.length > 0 && <> ・取得に失敗した口座は前回までの蓄積で集計しています。</>}
          {!target && onClient && <> ・行をクリックで社別ページへ。</>}
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ icon, title, note }) {
  return (<div style={{ marginBottom: 10 }}><div style={{ display: "flex", alignItems: "center", gap: 7 }}>{icon}<span style={{ fontSize: 15, fontWeight: 700 }}>{title}</span></div>{note && <div style={{ fontSize: 11.5, color: "#94a3b8", marginTop: 2 }}>{note}</div>}</div>);
}
function TableHead({ cols, which }) {
  const tmpl = which === "conn" ? "1.4fr 0.8fr 1fr 0.9fr 0.9fr 0.6fr 0.8fr" : "1.4fr 0.7fr 0.9fr 0.9fr 1.1fr 0.6fr 0.5fr 0.7fr";
  return (<div style={{ display: "grid", gridTemplateColumns: tmpl, padding: "9px 14px", background: TH_BG, fontSize: 11, fontWeight: 700, color: TH_FG, letterSpacing: 0.3 }}>{cols.map((c) => <span key={c}>{c}</span>)}</div>);
}
function MediaPill({ m }) {
  // ゴースト（白地＋細い同色枠）でスタイリッシュに。ベタ塗りの色ブロックを避け情報密度を上げる
  const S = {
    google: { c: "#1a56db", label: "Google" },
    meta: { c: "#4338ca", label: "Meta" },
    yahoo_search: { c: "#d1341f", label: "Yahoo!検索" },
    yahoo_display: { c: "#d1341f", label: "Yahoo!ディスプレイ" },
    microsoft: { c: "#0078d4", label: "Microsoft" },
  };
  const s = S[m] ||(String(m).indexOf("yahoo") === 0 ? { c: "#d1341f", label: "Yahoo!" } : S.meta);
  return <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 6, margin: "0 3px", background: "#fff", border: `1px solid ${s.c}40`, color: s.c, whiteSpace: "nowrap" }}>{s.label}</span>;
}
// 媒体ごとの「◯◯を開く」リンク表記と色（Google/Meta/Yahoo検索/Yahooディスプレイ＋今後追加に対応）
function platformLabel(m) {
  if (m === "google") return "Google広告";
  if (m === "meta") return "Meta";
  if (m === "yahoo_search") return "Yahoo!検索";
  if (m === "yahoo_display") return "Yahoo!ディスプレイ";
  if (String(m).indexOf("yahoo") === 0) return "Yahoo!広告";
  if (m === "microsoft") return "Microsoft広告";
  return "媒体管理画面";
}
function platformColor(m) {
  if (m === "google") return "#1a56db";
  if (m === "microsoft") return "#0078d4";
  if (String(m).indexOf("yahoo") === 0) return "#d1341f";
  return "#4338ca"; // Meta・その他
}
function LargePill() {
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: 9.5, fontWeight: 700, padding: "1px 6px", borderRadius: 999, marginLeft: 6, background: "#fdf6e3", color: "#b45309" }}><Star size={9} fill="#b45309" color="#b45309" />大型</span>;
}
function MiniStat({ label, value, bad }) {
  return <div><div style={{ fontSize: 11, color: "#94a3b8" }}>{label}</div><div style={{ fontSize: 16.5, fontWeight: 700, color: bad ? "#dc2626" : "#0e3a46" }}>{value}</div></div>;
}
// 値＋前月比つきのセル（クライアント別カード用・列が揃うようgridで使う）
function StatCell({ label, value, d, dir, bad }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: "#94a3b8" }}>{label}</div>
      <div style={{ fontSize: 16.5, fontWeight: 700, color: bad ? "#dc2626" : "#0e3a46" }}>{value}</div>
      <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 1 }}>前月 <DeltaTag v={d} dir={dir} /></div>
    </div>
  );
}
function Empty({ text }) { return <div style={{ background: "#fff", border: "1px dashed #d7e0db", borderRadius: 10, padding: "18px 14px", fontSize: 12.5, color: "#94a3b8", textAlign: "center" }}>{text}</div>; }

// クライアントレポート用 内訳テーブル（項目×表示/クリック/CTR/CPC/費用/CV/CVR/CPA＋総計）。
// クリエイティブ（広告）ごとの週次推移。修正依頼 2026-10-26「クリック率などを週単位で」。
// 行=広告（期間費用上位）、列=週（月曜始まり・最後は今週途中）。色はその広告自身の期間平均との比較（CTR/CV/表示/クリックは上=緑、費用は色なし）。
function CreativeWeekly({ rows, weeks, media, generated }) {
  const isMeta = media === "meta";
  const METRICS = [
    { k: "ctr", label: isMeta ? "CTR(リンク)" : "CTR" },
    { k: "clk", label: isMeta ? "リンククリック" : "クリック" },
    { k: "imp", label: "表示" },
    { k: "cost", label: "費用" },
    { k: "cv", label: "CV" },
  ];
  const [mk, setMk] = useState("ctr");
  const [open, setOpen] = useState(false);
  const ws = weeks || [];
  const clkOf = (v) => (isMeta ? v.lclk : v.clk);
  const MIN_IMP = 100;
  const val = (v) => {
    if (!v) return null;
    if (mk === "ctr") return v.imp ? clkOf(v) / v.imp * 100 : null;
    if (mk === "clk") return clkOf(v);
    return v[mk];
  };
  const fmt = (x) => (x == null ? "—" : mk === "ctr" ? x.toFixed(2) + "%" : mk === "cost" ? yen(Math.round(x)) : mk === "cv" ? (Math.round(x * 10) / 10).toString() : Math.round(x).toLocaleString("ja-JP"));
  // 期間合計（CTRは合計クリック÷合計表示）
  const total = (r) => {
    const t = ws.reduce((a, w) => { const v = r.w[w.start]; return v ? { imp: a.imp + v.imp, clk: a.clk + v.clk, lclk: a.lclk + v.lclk, cost: a.cost + v.cost, cv: a.cv + v.cv } : a; }, { imp: 0, clk: 0, lclk: 0, cost: 0, cv: 0 });
    return val(t);
  };
  // 傾向：直近の完了週 vs その前3週の平均
  const trend = (r) => {
    const done = ws.filter((w) => !w.partial);
    if (done.length < 4) return null;
    const ok = (w) => !(mk === "ctr" && (r.w[w.start] || {}).imp < MIN_IMP);
    const lw = done[done.length - 1];
    const last = ok(lw) ? val(r.w[lw.start]) : null;
    const prev = done.slice(-4, -1).filter(ok).map((w) => val(r.w[w.start])).filter((x) => x != null);
    if (last == null || !prev.length) return null;
    const avg = prev.reduce((a, b) => a + b, 0) / prev.length;
    return avg ? Math.round((last / avg - 1) * 100) : null;
  };
  const shown = open ? rows : rows.slice(0, 8);
  const tmpl = `minmax(190px,2.2fr) repeat(${ws.length},minmax(58px,0.7fr)) minmax(62px,0.75fr) minmax(52px,0.6fr)`;
  const hd = { display: "grid", gridTemplateColumns: tmpl, gap: 4, padding: "7px 12px", minWidth: 240 + ws.length * 62 + 120 };
  const md = (s) => +s.slice(5, 7) + "/" + +s.slice(8, 10);
  return (
    <div style={{ marginTop: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 6 }}>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: "#0e3a46" }}>クリエイティブの週次推移（費用上位{rows.length}本）</div>
        <div style={{ display: "flex", gap: 4 }}>
          {METRICS.map((m) => (
            <button key={m.k} onClick={() => setMk(m.k)} style={{ padding: "3px 9px", fontSize: 11, borderRadius: 6, cursor: "pointer", border: "1px solid " + (mk === m.k ? "#0891b2" : "#d7e0db"), background: mk === m.k ? "#0891b2" : "#fff", color: mk === m.k ? "#fff" : "#475569", fontWeight: 600 }}>{m.label}</button>
          ))}
        </div>
      </div>
      <div style={{ border: "1px solid #eaeeec", borderRadius: 12, boxShadow: "0 1px 2px rgba(16,42,31,.04)", overflowX: "auto", overflowY: "hidden" }}>
        <div style={{ ...hd, background: TH_BG, fontSize: 10.5, fontWeight: 700, color: TH_FG }}>
          <span>広告</span>
          {ws.map((w) => <span key={w.start} style={{ textAlign: "right" }} title={`${w.start}〜${w.end}`}>{md(w.start)}〜{w.partial ? "（途中）" : ""}</span>)}
          <span style={{ textAlign: "right" }}>期間計</span><span style={{ textAlign: "right" }}>傾向</span>
        </div>
        {shown.map((r) => {
          const vals = ws.map((w) => val(r.w[w.start]));
          const nums = vals.filter((x, i) => x != null && x > 0 && !(mk === "ctr" && (r.w[ws[i].start] || {}).imp < MIN_IMP));
          const avg = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
          const tr = trend(r);
          return (
            <div key={r.id} style={{ ...hd, borderTop: "1px solid #f5f7f6", fontSize: 11.5, alignItems: "center" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 7, minWidth: 0 }}>
                {r.thumb && <img src={r.thumb} alt="" style={{ width: 30, height: 30, objectFit: "cover", borderRadius: 4, flex: "none", background: "#f1f5f4" }} />}
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: 600 }} title={r.name}>{r.name}</span>
                  <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 10, color: "#94a3b8" }} title={r.sub}>{r.sub}</span>
                </span>
              </span>
              {vals.map((x, i) => {
                const v = r.w[ws[i].start];
                const thin = mk === "ctr" && v && v.imp < MIN_IMP; // 表示が少ない週のCTRはブレが大きいので色を付けない
                const rel = x != null && avg ? x / avg - 1 : 0;
                const tint = mk === "cost" || thin || x == null || Math.abs(rel) < 0.1 ? "transparent" : rel > 0 ? `rgba(8,145,178,${Math.min(0.28, Math.abs(rel) * 0.4)})` : `rgba(220,38,38,${Math.min(0.22, Math.abs(rel) * 0.35)})`;
                return <span key={i} title={v ? `表示 ${v.imp.toLocaleString("ja-JP")} / クリック ${clkOf(v).toLocaleString("ja-JP")} / 費用 ${yen(v.cost)} / CV ${v.cv}` : ""} style={{ textAlign: "right", fontVariantNumeric: "tabular-nums", background: tint, borderRadius: 4, padding: "2px 4px", color: x == null || thin ? "#cbd5e1" : ws[i].partial ? "#64748b" : "#1f2937" }}>{fmt(x)}</span>;
              })}
              <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums", fontWeight: 700 }}>{fmt(total(r))}</span>
              <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums", fontWeight: 700, color: tr == null ? "#cbd5e1" : mk === "cost" ? "#64748b" : tr >= 0 ? "#0891b2" : "#dc2626" }}>{tr == null ? "—" : (tr > 0 ? "▲" : tr < 0 ? "▼" : "") + Math.abs(tr) + "%"}</span>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 5 }}>
        <div style={{ fontSize: 10.5, color: "#94a3b8" }}>週は月曜始まり。色はその広告の期間平均より上（青）／下（赤）。CTRは表示100未満の週を薄字（ブレが大きいため比較から除外）。セルにカーソルで内訳。傾向＝直近の完了週 vs その前3週の平均。{isMeta ? "MetaのCTRはリンククリック基準。" : ""}{generated ? ` 取得 ${generated}` : ""}</div>
        {rows.length > 8 && <button onClick={() => setOpen(!open)} style={{ fontSize: 11, color: "#0891b2", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>{open ? "上位8本に戻す" : `すべて表示（${rows.length}本）`}</button>}
      </div>
    </div>
  );
}

// 担当者が Yahoo!・Microsoft広告のアカウントを追加する（修正依頼 2026-09-09 田上）。
// 保存先は共有KV(mediaAccounts)。Mac側の取得（scripts/media_accounts.py）が翌朝からコンソールに、毎月3日からREPORT GLASSに反映する。
const MEDIA_ACCOUNT_KINDS = [
  { v: "yahoo_search", label: "Yahoo!検索" },
  { v: "yahoo_display", label: "Yahoo!ディスプレイ" },
  { v: "microsoft", label: "Microsoft広告" },
];
// 媒体ごとの番号の桁（2026-11-21 に、名簿の実物と Microsoft の API の口座一覧で確かめた形。_worker.js の ID_SHAPE と揃える）
const MEDIA_ID_SHAPE = {
  yahoo_search: { re: /^[0-9]{7,8}$/, digits: "7〜8桁" },
  yahoo_display: { re: /^[0-9]{10}$/, digits: "10桁" },
  microsoft: { re: /^[0-9]{8,10}$/, digits: "8〜10桁" },
};
function MediaAccountsPanel({ list, clients, operator, onSave }) {
  const empty = { client: "", media: "yahoo_search", accountId: "", customerId: "", slug: "" };
  const [f, setF] = useState(empty);
  const [msg, setMsg] = useState("");
  const set = (k, v) => { setMsg(""); setF((p) => ({ ...p, [k]: v })); };
  const isMs = f.media === "microsoft";
  const add = () => {
    const row = { ...f, client: f.client.trim(), accountId: f.accountId.replace(/[^0-9]/g, ""), customerId: f.customerId.replace(/[^0-9]/g, ""), slug: f.slug.trim().toLowerCase() };
    if (!row.client) return setMsg("クライアント名を入れてください（Google広告のMCC表示名と同じ書き方）");
    if (!row.accountId) return setMsg("アカウントIDを数字で入れてください");
    if (isMs && !row.customerId) return setMsg("Microsoftは顧客ID（Customer ID）も必要です");
    // 媒体ごとの桁の形（サーバー側の ID_SHAPE と同じ）。別の媒体の番号の入れ間違いを、保存の前に止める
    const shape = MEDIA_ID_SHAPE[row.media];
    if (shape && !shape.re.test(row.accountId)) return setMsg(`${label(row.media)}のアカウントIDは${shape.digits}の数字です。別の媒体の番号が入っていないか、管理画面で確かめてください`);
    if (isMs && !MEDIA_ID_SHAPE.microsoft.re.test(row.customerId)) return setMsg(`Microsoftの顧客IDは${MEDIA_ID_SHAPE.microsoft.digits}の数字です。アカウントIDやYahoo!の番号が入っていないか、管理画面で確かめてください`);
    if (row.slug && !/^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/.test(row.slug)) return setMsg("REPORT GLASS識別子は半角英小文字・数字・ハイフンのみです（例: tenjikai）");
    if (list.some((x) => x.accountId === row.accountId && x.media === row.media)) return setMsg("同じアカウントがすでに登録されています");
    const sameSlug = row.slug ? list.filter((x) => x.slug === row.slug) : [];
    if (sameSlug.some((x) => x.client !== row.client)) return setMsg(`識別子「${row.slug}」は別のクライアント名で使われています`);
    // 既存の識別子に別のアカウントを足すと、REPORT GLASS では同じレポートに合算される。明示の確認を取ってから送る
    if (sameSlug.length && !window.confirm(`識別子「${row.slug}」には既に ${sameSlug.length}件のアカウントが結び付いています。\n同じクライアントの別アカウントとして結び付け、レポートで合算しますか？`)) return setMsg("追加を取りやめました");
    if (!isMs) delete row.customerId;
    onSave([...list, { ...row, addedBy: operator || "", addedAt: new Date().toISOString().slice(0, 10) }], sameSlug.length ? row.slug : "").then((ok) => {
      if (!ok) return setMsg("保存できませんでした（理由は表示のとおり）");
      setF({ ...empty, client: row.client, slug: row.slug });
      setMsg("追加しました。翌朝の取得からコンソールに出ます。");
    });
  };
  const remove = (i) => { if (window.confirm(`${list[i].client} の ${list[i].accountId} を一覧から外しますか？（広告アカウント自体は消えません）`)) onSave(list.filter((_, idx) => idx !== i)); };
  const inp = { padding: "7px 10px", border: "1px solid #d7e0db", borderRadius: 8, fontSize: 12.5, background: "#fff", minWidth: 0 };
  const label = (m) => (MEDIA_ACCOUNT_KINDS.find((k) => k.v === m) || {}).label || m;
  return (
    <div style={{ marginTop: 22 }}>
      <SectionTitle icon={<Cable size={16} color="#0891b2" />} title="Yahoo!・Microsoft広告アカウントの追加" note="Google・Meta以外の媒体を担当者が追加できます。翌朝の取得からコンソールに、毎月3日の自動取得からREPORT GLASSに反映。" />
      <div style={{ background: "#fff", border: "1px solid #eaeeec", borderRadius: 14, padding: 14 }}>
        <datalist id="ma-clients">{clients.map((c) => <option key={c} value={c} />)}</datalist>
        <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr 1fr 0.9fr auto", gap: 8, alignItems: "end" }}>
          <label style={{ fontSize: 10.5, color: "#64748b" }}>クライアント名<input list="ma-clients" value={f.client} onChange={(e) => set("client", e.target.value)} placeholder="例: 【展示会ブース装飾】" style={{ ...inp, width: "100%", display: "block", marginTop: 3 }} /></label>
          <label style={{ fontSize: 10.5, color: "#64748b" }}>媒体<select value={f.media} onChange={(e) => set("media", e.target.value)} style={{ ...inp, width: "100%", display: "block", marginTop: 3 }}>{MEDIA_ACCOUNT_KINDS.map((k) => <option key={k.v} value={k.v}>{k.label}</option>)}</select></label>
          <label style={{ fontSize: 10.5, color: "#64748b" }}>アカウントID<input value={f.accountId} onChange={(e) => set("accountId", e.target.value)} placeholder={isMs ? "例: 189352838" : "例: 1454216"} style={{ ...inp, width: "100%", display: "block", marginTop: 3 }} /></label>
          <label style={{ fontSize: 10.5, color: isMs ? "#64748b" : "#cbd5e1" }}>顧客ID（Microsoftのみ）<input value={f.customerId} disabled={!isMs} onChange={(e) => set("customerId", e.target.value)} placeholder={isMs ? "例: 255052515" : "—"} style={{ ...inp, width: "100%", display: "block", marginTop: 3, background: isMs ? "#fff" : "#f8faf9" }} /></label>
          <label style={{ fontSize: 10.5, color: "#64748b" }}>REPORT GLASS識別子<input value={f.slug} onChange={(e) => set("slug", e.target.value)} placeholder="例: tenjikai" style={{ ...inp, width: "100%", display: "block", marginTop: 3 }} /></label>
          <button onClick={add} style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: "#0891b2", color: "#fff", fontWeight: 700, fontSize: 12.5, cursor: "pointer" }}>追加</button>
        </div>
        {msg && <div style={{ marginTop: 8, fontSize: 11.5, color: msg.startsWith("追加しました") ? "#0891b2" : "#dc2626" }}>{msg}</div>}
        <div style={{ marginTop: 8, fontSize: 10.5, color: "#94a3b8", lineHeight: 1.7 }}>
          ・アカウントIDは各媒体の管理画面に表示される数字。Yahoo!は検索とディスプレイで別IDなので、それぞれ追加してください。<br />
          ・REPORT GLASS識別子は、REPORT GLASSの社別URLに入っている英字（例: tenjikai）。空欄ならコンソールにだけ出ます。<br />
          ・取得用のユーザー（Yahoo!はMCC配下、Microsoftは promo@sc-scc.com）にそのアカウントの閲覧権限が必要です。
        </div>
        {list.length > 0 && (
          <div style={{ marginTop: 12, border: "1px solid #eaeeec", borderRadius: 10, overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr 1fr 0.9fr 0.9fr 50px", gap: 8, padding: "7px 12px", background: TH_BG, fontSize: 10.5, fontWeight: 700, color: TH_FG }}>
              <span>クライアント</span><span>媒体</span><span>アカウントID</span><span>顧客ID</span><span>識別子</span><span>追加</span><span />
            </div>
            {list.map((x, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr 1fr 0.9fr 0.9fr 50px", gap: 8, padding: "7px 12px", borderTop: "1px solid #f5f7f6", fontSize: 11.5, alignItems: "center" }}>
                <span style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{x.client}</span>
                <span>{label(x.media)}</span>
                <span style={{ fontFamily: "monospace" }}>{x.accountId}</span>
                <span style={{ fontFamily: "monospace", color: "#64748b" }}>{x.customerId || "—"}</span>
                <span style={{ color: "#64748b" }}>{x.slug || "—"}</span>
                <span style={{ fontSize: 10.5, color: "#94a3b8" }}>{x.addedAt}{x.addedBy ? ` ${x.addedBy}` : ""}</span>
                <button onClick={() => remove(i)} style={{ fontSize: 11, color: "#dc2626", background: "none", border: "none", cursor: "pointer" }}>外す</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// 媒体別の成果の各口座に、検索語句（月別・費用上位）を開いて見られる欄（修正依頼#18「効果測定のため検索語句も見たい」）。
// データは fetch_report_breakdowns.py の breakdowns.json（Google・直近3か月）。開くまでは閉じておく（カードを長くしない）。
function SearchTermsPanel({ byMonth }) {
  const months = Object.keys(byMonth || {}).filter((m) => ((byMonth[m] || {}).searchTerm || []).length).sort().reverse();
  const [m, setM] = useState(months[0] || "");
  if (!months.length) return null;
  const cur = months.includes(m) ? m : months[0];
  return (
    <details className="no-print" style={{ marginTop: 12 }}>
      <summary style={{ cursor: "pointer", fontSize: 12.5, fontWeight: 700, color: "#0e3a46" }}>検索語句（費用上位・{cur.replace("-", "年")}月）</summary>
      <div style={{ display: "flex", gap: 6, margin: "8px 0" }}>
        {months.map((x) => (
          <button key={x} onClick={() => setM(x)} style={{ padding: "4px 10px", borderRadius: 999, border: "1px solid " + (x === cur ? "#0891b2" : "#d7e0db"),
            background: x === cur ? "#e6f5f8" : "#fff", color: x === cur ? "#0e7490" : "#475569", fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}>{x.replace("-", "年")}月</button>
        ))}
      </div>
      <BreakdownTable title="" rows={byMonth[cur].searchTerm} col="検索語句" />
    </details>
  );
}

// 各社ページの「成果」：Report GLASS と同じレポートを、チャネルのタブ（全体/Google/Yahoo!/Microsoft/Meta）で出す（2026-11-25 秋葉さん指示）。
// レポートは Worker の /rg/<識別名>/ 経由（Report GLASS が作ったものをそのまま読む＝数字が一致する）。同じサイトの中なので、
// 外のタブから枠の中のタブを押して切り替える（Report GLASS の管理画面と同じ作り）。中の編集ボタンは Report GLASS 向けなので隠す。
// 出し方は Report GLASS の管理画面に合わせる（2026-11-25 秋葉さん指示）：タブの名前・並びはレポート自身のもの、
// 灰色の台に並べて選んだタブを紺で塗る、右上に「月」の選択。色は Report GLASS の管理画面の値。
const RG = { ink: "#1a1d24", sub: "#5b616e", line: "#e4e7ec", bg: "#f6f7f9", brand: "#0f3d5c" };
// 成果のタブ（2026-12-14 秋葉さん指示「全体／メディアごとでタブを分ける」）。並びは Report GLASS の管理画面と同じ。
const CH_ORDER = ["total", "google", "meta", "yahoo", "ms"];
const CH_LABEL = { total: "全体", google: "Google広告", meta: "Meta広告", yahoo: "Yahoo!広告", ms: "Microsoft広告" };
const chOf = (m) => ((m || "").indexOf("yahoo") === 0 ? "yahoo" : m === "microsoft" ? "ms" : m);
function ChannelTabs({ chs, value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 4, background: RG.bg, padding: 3, borderRadius: 10, width: "fit-content", marginBottom: 12, flexWrap: "wrap" }}>
      {chs.map((t) => (
        <button key={t} onClick={() => onChange(t)} style={{ fontSize: 12.5, fontWeight: 700, border: "none", borderRadius: 8, padding: "7px 18px", cursor: "pointer",
          background: t === value ? RG.brand : "transparent", color: t === value ? "#fff" : RG.sub }}>{CH_LABEL[t] || t}</button>
      ))}
    </div>
  );
}
// Report GLASS のレポート。タブは外の ChannelTabs が持ち、ここでは枠の中のタブを押して合わせる（枠の中のタブ列は Report GLASS の埋め込み表示で隠れている）。
function RgReport({ slug, tab, onTabs }) {
  const [months, setMonths] = useState(null);
  const [month, setMonth] = useState("");
  const [inner, setInner] = useState([]); // 枠の中にあるタブ（この月のレポートにある媒体）
  const [h, setH] = useState(640);
  const [err, setErr] = useState("");
  const ref = useRef(null);
  useEffect(() => {
    setMonths(null); setErr(""); setInner([]);
    if (!slug) return;
    fetch(`./rg/${slug}/months`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : r.json().catch(() => ({})).then((j) => Promise.reject(j.error || r.status))))
      .then((j) => { const ms = j.months || []; setMonths(ms); setMonth(ms[0] || ""); })
      .catch((e) => setErr(String(e)));
  }, [slug]);
  const doc = () => { try { return ref.current && ref.current.contentDocument; } catch (e) { return null; } };
  // 文書全体の高さは枠の高さ以上になって縮まないので、レポートの本体（body の中身）の高さで合わせる
  const fit = () => { const d = doc(); if (d && d.body) setH(Math.max(420, Math.ceil(d.body.getBoundingClientRect().height) + 16)); };
  const show = (t) => {
    const d = doc(); const b = d && d.querySelector(`#tabs .tab[data-t="${t}"]`);
    if (b) b.click();
    setTimeout(fit, 120);
  };
  const onLoad = () => {
    const d = doc(); if (!d) return;
    const st = d.createElement("style"); st.textContent = ".edit-tools{display:none!important}"; d.head.appendChild(st);
    const ts = [...d.querySelectorAll("#tabs .tab")].map((t) => t.dataset.t);
    setInner(ts); if (onTabs) onTabs(ts);
    show(tab || "total");
    setTimeout(fit, 300); setTimeout(fit, 1200);
  };
  useEffect(() => { show(tab || "total"); }, [tab]);
  const box = { background: "#fff", border: `1px solid ${RG.line}`, borderRadius: 10, marginBottom: 22 };
  const note = (t) => <div style={{ ...box, padding: "14px 16px", fontSize: 12.5, color: RG.sub }}>{t}</div>;
  if (!slug) return note("この社は Report GLASS の識別名が未設定のため、レポートを出せません（Report GLASS の対応表に登録すると出ます）。");
  if (err) return note(err === "rg_not_configured" ? "Report GLASS との接続が未設定です（RG_CONSOLE_TOKEN）。"
    : err === "rg_google_login_required" ? "Report GLASS のレポートは、会社の Google アカウントでログインした人だけが読めます。"
    : `Report GLASS のレポートを読めませんでした（${err}）。`);
  if (!months) return note("Report GLASS のレポートを読み込み中…");
  if (!months.length) return note("この社の Report GLASS のレポートはまだありません（Report GLASS で作成すると出ます）。");
  const missing = inner.length > 0 && tab && !inner.includes(tab);
  return (
    <div style={{ marginBottom: 22 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 0 8px", flexWrap: "wrap" }}>
        <span style={{ fontSize: 12.5, fontWeight: 700, color: RG.ink }}>Report GLASS のレポート</span>
        <span style={{ flex: 1 }} />
        <label style={{ fontSize: 11.5, color: RG.sub, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 5 }}>月
          <select value={month} onChange={(e) => { setInner([]); setMonth(e.target.value); }}
            style={{ fontSize: 12.5, fontWeight: 700, border: `1px solid ${RG.line}`, borderRadius: 7, padding: "5px 9px", background: "#fff", color: RG.ink, cursor: "pointer" }}>
            {months.map((m) => <option key={m} value={m}>{m.replace("-", "年")}月</option>)}
          </select>
        </label>
      </div>
      {missing && <div style={{ ...box, padding: "12px 14px", fontSize: 12.5, color: RG.sub, marginBottom: 8 }}>この月の Report GLASS のレポートには、{CH_LABEL[tab] || tab}の配信がありません。</div>}
      <iframe ref={ref} key={`${slug}-${month}`} title="Report GLASS" src={`./rg/${slug}/index.html?month=${month}&embed=1`} onLoad={onLoad}
        style={{ width: "100%", height: missing ? 0 : h, border: missing ? "none" : `1px solid ${RG.line}`, borderRadius: 10, background: "#fff", display: "block" }} />
    </div>
  );
}

// アセット別の成果（Google）：画像・動画はサムネイル、見出し・説明文は文字で。表示・クリック・費用・CV と、キーイベントごとの CV。
// 修正依頼 #11（サムネイルでパッと見でわかるように）・#15（アセットごと・画像や動画・キーイベント1つ1つの数値）。
// ===== 除外候補（修正依頼 #12・2026-12-25 Google のみ）=====
// データは fetch_exclusion_candidates.py の exclusions.json（直近30日）。見るための一覧で、除外・停止は担当が Google広告の画面で行う。
const EXCL_LABEL = { google: "Google", yahoo_search: "Yahoo! 検索", yahoo_display: "Yahoo! ディスプレイ", meta: "Meta", microsoft: "Microsoft" };
function ExclusionCandidates({ rec, period, generated, media = "google" }) {
  // 媒体ごとに出せる一覧が違う（Meta は検索語句なし、Yahoo! 検索は配信先なし、Yahoo! ディスプレイは検索語句なし）
  const tabs = [["terms", "検索語句"], ["placements", media === "meta" ? "配信面" : "プレースメント"], ["assets", media === "google" || media === "microsoft" ? "アセット" : "広告"]]
    .filter(([k]) => Array.isArray(rec[k]) || rec[k + "Error"]);
  const [tab0, setTab] = useState(tabs.length ? tabs[0][0] : "terms");
  const tab = tabs.some((t) => t[0] === tab0) ? tab0 : (tabs[0] || ["terms"])[0];
  const name = EXCL_LABEL[media] || media;
  const noExclInfo = media !== "google"; // Google 以外は、除外済みかどうかをレポートが出さない
  const [copied, setCopied] = useState(false);
  const rows = rec[tab] || [];
  const err = rec[tab + "Error"];
  const yen = (v) => "¥" + Math.round(v || 0).toLocaleString();
  const n = (v) => (v || 0).toLocaleString();
  const R = (v) => <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{v}</span>;
  const pill = (on) => ({ padding: "4px 10px", borderRadius: 999, fontSize: 11.5, fontWeight: 600, cursor: "pointer",
    border: "1px solid " + (on ? "#0891b2" : "#e2e8f0"), background: on ? "#e6f5f8" : "#fff", color: on ? "#0e7490" : "#475569" });
  const rule = tab === "terms" ? `CV0 で費用 ${yen(rec.threshold)} 以上（${rec.thresholdSrc || "全社既定値"}）。` + (noExclInfo ? "レポートが除外済みかどうかを出さないため、除外済みの語句も出ることがあります。" : "除外済みの語句は出しません。")
    : tab === "placements" ? (media === "meta" ? `配信面（Facebook のフィード・Instagram のストーリーズ・Audience Network など）ごとに、CV0 で費用 ${yen(rec.placementMin || 1000)} 以上（全社既定値）。`
      : media === "google" ? `ディスプレイ・動画の配信先で、CV0 で費用 ${yen(rec.placementMin || 1000)} 以上（全社既定値）。P-MAX の配信先は Google が費用を出さないため入りません。`
      : `配信先のサイト・アプリで、CV0 で費用 ${yen(rec.placementMin || 1000)} 以上（全社既定値）。`)
    : media === "google" ? `配信中のアセットで、Google の評価が「低」／CV0 で費用 ${yen(rec.threshold)} 以上／同じ広告グループ・種類の平均CTRの半分未満（表示1,000回以上）のどれか。`
    : `CV0 で費用 ${yen(rec.threshold)} 以上／同じ${media === "meta" ? "キャンペーン" : "広告グループ"}の平均CTRの半分未満（表示1,000回以上）のどちらか。止めている物も入ることがあります。`;
  const copyText = () => {
    const t = rows.map((r) => tab === "placements" ? (r.placement || r.text) : r.text).join("\n");
    try { navigator.clipboard.writeText(t).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }); } catch (e) {}
  };
  const tmpl = "minmax(200px,2.2fr) minmax(140px,1.4fr) 0.6fr 0.55fr 0.7fr 0.45fr minmax(150px,1.5fr)";
  return (
    <div style={{ marginBottom: 22 }}>
      <SectionTitle icon={<Target size={16} color="#0891b2" />} title={`除外候補（${name}）`} note={`直近30日（${period || ""}）・取得 ${generated || ""}。見るための一覧です。除外・停止は担当が ${name.replace(/ .*/, "")} の管理画面で行います（この画面からは変わりません）。`} />
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 8 }}>
        {tabs.map(([k, label]) => <button key={k} onClick={() => setTab(k)} style={pill(tab === k)}>{label} {(rec[k] || []).length}</button>)}
        {rows.length > 0 && tab !== "assets" && !(media === "meta" && tab === "placements") && <button onClick={copyText} style={{ ...pill(false), marginLeft: "auto" }}>{copied ? "コピーしました" : `${tabs.find((t) => t[0] === tab)[1]}をまとめてコピー`}</button>}
      </div>
      <div style={{ fontSize: 11.5, color: "#64748b", marginBottom: 8 }}>候補の決まり：{rule}（全社既定値は要確認）</div>
      {err ? <Empty text="この口座のこの一覧は取得できませんでした（実行の記録を確認）。" /> : rows.length === 0 ? <Empty text="候補はありません。" /> : (
        <div style={{ background: "#fff", border: "1px solid #eaeeec", borderRadius: 12, overflowX: "auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: tmpl, gap: 8, padding: "8px 12px", background: TH_BG, fontSize: 11, fontWeight: 700, color: TH_FG, minWidth: 900 }}>
            <span>{(tabs.find((t) => t[0] === tab) || ["", ""])[1]}</span><span>{media === "meta" ? "キャンペーン ／ 広告セット" : "キャンペーン ／ 広告グループ"}</span>
            {R("表示")}{R("クリック")}{R("費用")}{R("CV")}<span>候補にした理由</span>
          </div>
          {rows.map((r, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: tmpl, gap: 8, alignItems: "center", padding: "8px 12px", fontSize: 12, borderTop: "1px solid #f1f5f4", minWidth: 900 }}>
              <span style={{ minWidth: 0, overflowWrap: "anywhere", display: "flex", alignItems: "center", gap: 8 }}>
                {r.img && <img src={r.img} alt="" style={{ width: 44, height: 44, objectFit: "cover", borderRadius: 6, flexShrink: 0 }} />}
                {r.video && <img src={`https://i.ytimg.com/vi/${r.video}/default.jpg`} alt="" style={{ width: 56, height: 42, objectFit: "cover", borderRadius: 6, flexShrink: 0 }} />}
                <span>
                  {r.field && <span style={{ fontSize: 10.5, color: "#64748b", marginRight: 5 }}>[{r.field}]</span>}
                  {r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ color: "#0e3a46" }}>{r.text}</a> : <span style={{ color: "#0e3a46", fontWeight: 600 }}>{r.text || "（名前なし）"}</span>}
                  {r.added && <span title="キーワードとして登録済みの語句" style={{ fontSize: 10, marginLeft: 5, padding: "0 5px", borderRadius: 4, background: "#fff8e1", color: "#92400e" }}>登録済み</span>}
                </span>
              </span>
              <span style={{ color: "#64748b", fontSize: 11, overflowWrap: "anywhere" }}>{r.campaign}{r.adGroup ? ` ／ ${r.adGroup}` : ""}</span>
              {R(n(r.imp))}{R(n(r.clk))}{R(yen(r.cost))}{R(r.cv ? (Math.round(r.cv * 100) / 100).toLocaleString() : "0")}
              <span style={{ color: "#b45309", fontSize: 11.5 }}>{r.reason}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
// データは fetch_asset_performance.py の assets.json（当月＝月初〜昨日・先月）。P-MAX のアセットグループの中の素材は、Google が素材ごとの数値を出していないため入らない。
const ASSET_KINDS = [["all", "すべて"], ["img", "画像"], ["video", "動画"], ["head", "見出し"], ["desc", "説明文"], ["other", "その他"]];
const assetKind = (a) => a.img ? "img" : a.video ? "video" : /見出し/.test(a.field) ? "head" : /説明文/.test(a.field) ? "desc" : "other";
function AssetPerformance({ byMonth, months, generated }) {
  const ms = (months || []).filter((m) => byMonth[m]);
  const [m, setM] = useState(ms[0] || "");
  const [kind, setKind] = useState("all");
  const [sort, setSort] = useState("imp");
  const [open, setOpen] = useState({}); // 修正依頼 #20：キャンペーン／広告グループごとに折りたたむ（最初は閉じる）
  const cur = byMonth[ms.includes(m) ? m : ms[0]];
  if (!cur) return null;
  const rows = (cur.assets || []).filter((a) => kind === "all" || assetKind(a) === kind)
    .slice().sort((x, y) => (y[sort] || 0) - (x[sort] || 0));
  const groups = [];
  const gIdx = {};
  rows.forEach((a) => {
    const k = `${a.campaign || "（キャンペーン不明）"} ／ ${a.adGroup || "（広告グループなし）"}`;
    if (!(k in gIdx)) { gIdx[k] = groups.length; groups.push({ k, campaign: a.campaign || "（キャンペーン不明）", adGroup: a.adGroup || "", rows: [], imp: 0, clk: 0, cost: 0, cv: 0, ev: {} }); }
    const g = groups[gIdx[k]];
    g.rows.push(a); g.imp += a.imp || 0; g.clk += a.clk || 0; g.cost += a.cost || 0; g.cv += a.cv || 0;
    Object.entries(a.ev || {}).forEach(([e, v]) => { g.ev[e] = (g.ev[e] || 0) + (v || 0); });
  });
  groups.sort((x, y) => (y[sort] || 0) - (x[sort] || 0));
  const allOpen = groups.length > 0 && groups.every((g) => open[g.k]);
  const evs = (cur.events || []).slice(0, 6);
  const yen = (v) => "¥" + Math.round(v || 0).toLocaleString();
  const n = (v) => (v || 0).toLocaleString();
  const cvf = (v) => (v ? (Math.round(v * 100) / 100).toLocaleString() : "—");
  const tmpl = `64px minmax(180px,2.2fr) 0.8fr 0.7fr 0.55fr 0.8fr 0.6fr 0.8fr ${evs.map(() => "0.7fr").join(" ")}`;
  const R = (v) => <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{v}</span>;
  const pill = (on) => ({ padding: "4px 10px", borderRadius: 999, fontSize: 11.5, fontWeight: 600, cursor: "pointer",
    border: "1px solid " + (on ? "#0891b2" : "#e2e8f0"), background: on ? "#e6f5f8" : "#fff", color: on ? "#0e7490" : "#475569" });
  const head = (k, label) => <button onClick={() => setSort(k)} style={{ all: "unset", cursor: "pointer", textAlign: "right", color: sort === k ? "#0891b2" : TH_FG }}>{label}{sort === k ? " ▼" : ""}</button>;
  return (
    <div style={{ marginBottom: 22 }}>
      <SectionTitle icon={<Table2 size={16} color="#0891b2" />} title="アセット別の成果（Google）"
        note={`画像・動画・見出し・説明文ごとの数値（同じアセットでも、使われているキャンペーン・広告グループごとに分けて表示）。キーイベントごとの CV つき。P-MAX のアセットグループの中の素材は、Google が素材ごとの数値を出していないため入りません（上の Google広告のタブの P-MAX 欄を参照）。取得 ${generated || ""}`} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", marginBottom: 8 }}>
        {ms.map((x) => <button key={x} onClick={() => setM(x)} style={pill(x === (ms.includes(m) ? m : ms[0]))}>{x.replace("-", "年")}月{x === ms[0] && ms.length > 1 ? "（昨日まで）" : ""}</button>)}
        <span style={{ width: 12 }} />
        {ASSET_KINDS.map(([k, label]) => <button key={k} onClick={() => setKind(k)} style={pill(kind === k)}>{label}</button>)}
        <span style={{ width: 12 }} />
        {groups.length > 0 && <button onClick={() => setOpen(allOpen ? {} : Object.fromEntries(groups.map((g) => [g.k, true])))} style={pill(false)}>{allOpen ? "すべて閉じる" : "すべて開く"}</button>}
      </div>
      {cur.eventsError && <div style={{ fontSize: 11.5, color: "#b45309", marginBottom: 6 }}>この口座はキーイベントごとの数値を取れませんでした（アセットの数値は出ています）。</div>}
      <div style={{ border: "1px solid #eaeeec", borderRadius: 12, overflowX: "auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: tmpl, gap: 8, padding: "8px 12px", background: TH_BG, color: TH_FG, fontSize: 11, fontWeight: 700, minWidth: 820 + evs.length * 80, alignItems: "center" }}>
          <span /> <span>アセット</span>{head("imp", "表示")}{head("clk", "クリック")}<span style={{ textAlign: "right" }}>CTR</span>
          {head("cost", "費用")}{head("cv", "CV")}<span style={{ textAlign: "right" }}>CPA</span>
          {evs.map((e) => <span key={e} title={e} style={{ textAlign: "right", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e}</span>)}
        </div>
        {!rows.length && <div style={{ padding: "12px 14px", fontSize: 12, color: "#94a3b8" }}>この種類のアセットはありません。</div>}
        {groups.map((g) => [
          <div key={"g-" + g.k} onClick={() => setOpen((o) => ({ ...o, [g.k]: !o[g.k] }))} style={{ display: "grid", gridTemplateColumns: tmpl, gap: 8, padding: "8px 12px", borderTop: "1px solid #e6ebe8", fontSize: 12, alignItems: "center", minWidth: 820 + evs.length * 80, background: "#f6fafb", cursor: "pointer", fontWeight: 700 }}>
            <span style={{ color: "#0891b2", fontSize: 13 }}>{open[g.k] ? "▾" : "▸"}</span>
            <span style={{ minWidth: 0 }}>
              <span style={{ display: "block", color: "#0e3a46", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={g.k}>{g.campaign}</span>
              <span style={{ display: "block", fontSize: 10.5, fontWeight: 600, color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{g.adGroup ? `${g.adGroup} ・ ` : ""}アセット {g.rows.length}件</span>
            </span>
            {R(n(g.imp))}{R(n(g.clk))}{R(g.imp ? (g.clk / g.imp * 100).toFixed(1) + "%" : "—")}
            {R(yen(g.cost))}{R(cvf(g.cv))}{R(g.cv ? yen(g.cost / g.cv) : "—")}
            {evs.map((e) => <span key={e} style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{cvf(g.ev[e])}</span>)}
          </div>,
          ...(open[g.k] ? g.rows : []).map((a) => {
          const thumb = a.img || (a.video ? `https://i.ytimg.com/vi/${a.video}/mqdefault.jpg` : "");
          const link = a.video ? `https://www.youtube.com/watch?v=${a.video}` : a.img || "";
          return (
            <div key={`${a.id}-${a.agId || ""}`} style={{ display: "grid", gridTemplateColumns: tmpl, gap: 8, padding: "7px 12px", borderTop: "1px solid #f1f5f4", fontSize: 12, alignItems: "center", minWidth: 820 + evs.length * 80 }}>
              {thumb ? <a href={link} target="_blank" rel="noopener noreferrer"><img src={thumb} alt="" loading="lazy" referrerPolicy="no-referrer" style={{ width: 64, height: 40, objectFit: "cover", borderRadius: 6, background: "#f1f5f4", display: "block" }} /></a>
                : <span style={{ width: 64, height: 40, borderRadius: 6, background: "#f1f5f4", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "#94a3b8" }}>文字</span>}
              <span style={{ minWidth: 0 }}>
                <span style={{ display: "block", fontWeight: 600, color: "#0e3a46", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={a.text || a.title}>{a.text || a.title || `アセット #${a.id}`}</span>
                <span style={{ display: "block", fontSize: 10.5, color: "#94a3b8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                  title={`${a.campaign || ""} ／ ${a.adGroup || ""}`}>{a.field}</span>
              </span>
              {R(n(a.imp))}{R(n(a.clk))}{R(a.imp ? (a.clk / a.imp * 100).toFixed(1) + "%" : "—")}
              {R(yen(a.cost))}{R(cvf(a.cv))}{R(a.cv ? yen(a.cost / a.cv) : "—")}
              {evs.map((e) => <span key={e} style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{cvf((a.ev || {})[e])}</span>)}
            </div>
          );
        })])}
      </div>
      {(cur.events || []).length > evs.length && <div style={{ fontSize: 10.5, color: "#94a3b8", marginTop: 4 }}>キーイベントは CV の多い6種類まで表示（全{cur.events.length}種類）。</div>}
    </div>
  );
}

function BreakdownTable({ title, rows, col }) {
  if (!rows || !rows.length) return null;
  const t = rows.reduce((a, r) => ({ imp: a.imp + r.imp, clk: a.clk + r.clk, cost: a.cost + r.cost, cv: a.cv + r.cv }), { imp: 0, clk: 0, cost: 0, cv: 0 });
  const tmpl = "minmax(120px,1.7fr) minmax(58px,0.8fr) minmax(58px,0.8fr) minmax(46px,0.6fr) minmax(52px,0.7fr) minmax(72px,0.9fr) minmax(40px,0.55fr) minmax(48px,0.6fr) minmax(60px,0.8fr)";
  const R = (v) => <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{v}</span>;
  const ctr = (imp, clk) => imp ? (clk / imp * 100).toFixed(1) + "%" : "—";
  const cvr = (clk, cv) => clk ? (cv / clk * 100).toFixed(1) + "%" : "—";
  const hd = { display: "grid", gridTemplateColumns: tmpl, gap: 6, padding: "7px 12px", minWidth: 660 };
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 12.5, fontWeight: 700, color: "#0e3a46", margin: "0 0 6px" }}>{title}</div>
      <div style={{ border: "1px solid #eaeeec", borderRadius: 12, boxShadow: "0 1px 2px rgba(16,42,31,.04)", overflowX: "auto", overflowY: "hidden" }}>
        <div style={{ ...hd, background: TH_BG, fontSize: 10.5, fontWeight: 700, color: TH_FG }}>
          <span>{col}</span>{["表示", "クリック", "CTR", "CPC", "費用", "CV", "CVR", "CPA"].map((h) => <span key={h} style={{ textAlign: "right" }}>{h}</span>)}
        </div>
        {rows.map((r, i) => (
          <div key={i} style={{ ...hd, borderTop: "1px solid #f5f7f6", fontSize: 11.5, alignItems: "center" }}>
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.name}</span>
            {R(r.imp.toLocaleString("ja-JP"))}{R(r.clk.toLocaleString("ja-JP"))}{R(ctr(r.imp, r.clk))}{R(r.clk ? yen(Math.round(r.cost / r.clk)) : "—")}{R(yen(r.cost))}{R(Math.round(r.cv))}{R(cvr(r.clk, r.cv))}{R(r.cv ? yen(Math.round(r.cost / r.cv)) : "—")}
          </div>
        ))}
        <div style={{ ...hd, borderTop: "2px solid #e6ebe8", background: "#f8faf9", fontWeight: 700, fontSize: 11.5 }}>
          <span>総計</span>{R(t.imp.toLocaleString("ja-JP"))}{R(t.clk.toLocaleString("ja-JP"))}{R(ctr(t.imp, t.clk))}{R(t.clk ? yen(Math.round(t.cost / t.clk)) : "—")}{R(yen(t.cost))}{R(Math.round(t.cv))}{R(cvr(t.clk, t.cv))}{R(t.cv ? yen(Math.round(t.cost / t.cv)) : "—")}
        </div>
      </div>
    </div>
  );
}

// 1クライアントの契約・追加の編集フォーム（対象月）。契約=媒体別内訳（自由記述）、追加=キャンペーン等。保存で months[月] に反映。
function BudgetClientEditor({ eb, onSave }) {
  const [contract, setContract] = useState(() => (eb.fromBench || !eb.contract.length ? [{ media: "", amount: "" }] : eb.contract.map((l) => ({ media: l.media || "", amount: l.amount == null ? "" : String(l.amount) }))));
  const [adds, setAdds] = useState(() => eb.adds.map((a) => ({ label: a.label || "", media: a.media || "", amount: a.amount == null ? "" : String(a.amount) })));
  const [saved, setSaved] = useState(false);
  const touch = () => setSaved(false);
  const setC = (i, k, v) => { touch(); setContract((p) => p.map((l, idx) => (idx === i ? { ...l, [k]: v } : l))); };
  const setA = (i, k, v) => { touch(); setAdds((p) => p.map((a, idx) => (idx === i ? { ...a, [k]: v } : a))); };
  const inp = { padding: "6px 9px", border: "1px solid #d7e0db", borderRadius: 7, fontSize: 12.5, background: "#fff" };
  const cTotal = contract.reduce((s, l) => s + (Number(l.amount) || 0), 0);
  const aTotal = adds.reduce((s, a) => s + (Number(a.amount) || 0), 0);
  const save = () => {
    const c = contract.map((l) => ({ media: l.media.trim(), amount: l.amount === "" ? 0 : Number(l.amount) })).filter((l) => l.media || l.amount);
    const a = adds.map((x) => ({ label: x.label.trim(), media: x.media.trim(), amount: x.amount === "" ? 0 : Number(x.amount) })).filter((x) => x.label || x.amount);
    onSave(c, a); setSaved(true);
  };
  return (
    <div style={{ background: "#f8faf9", borderTop: "1px solid #eef1f4", padding: 13 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* 契約 */}
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: "#0e3a46", marginBottom: 6 }}>契約（媒体別・この月の契約）</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {contract.map((l, i) => (
              <div key={i} style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <span style={{ color: "#cbd5e1", fontSize: 13 }}>└</span>
                <input value={l.media} onChange={(e) => setC(i, "media", e.target.value)} placeholder="媒体（例：Google検索 / Meta / Yahoo!）" style={{ ...inp, flex: 1, minWidth: 130 }} />
                <input type="number" value={l.amount} onChange={(e) => setC(i, "amount", e.target.value)} placeholder="金額(円)" style={{ ...inp, width: 120, textAlign: "right" }} />
                <button onClick={() => { touch(); setContract((p) => (p.length <= 1 ? [{ media: "", amount: "" }] : p.filter((_, idx) => idx !== i))); }} title="削除" style={{ border: "none", background: "none", color: "#cbd5e1", cursor: "pointer", fontSize: 15, width: 18 }}>×</button>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 7 }}>
            <button onClick={() => { touch(); setContract((p) => [...p, { media: "", amount: "" }]); }} style={{ border: "1px dashed #c7d2cc", background: "#fff", color: "#0e7490", borderRadius: 7, padding: "4px 9px", fontSize: 11.5, cursor: "pointer" }}>＋ 媒体を追加</button>
            <span style={{ fontSize: 11.5, color: "#64748b" }}>契約計 <b style={{ color: "#0e3a46" }}>{fmtYen(cTotal)}</b></span>
          </div>
        </div>
        {/* 追加 */}
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: "#0e3a46", marginBottom: 6 }}>今月の追加（キャンペーン等）</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {adds.length === 0 && <div style={{ fontSize: 11.5, color: "#94a3b8" }}>追加なし</div>}
            {adds.map((a, i) => (
              <div key={i} style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <span style={{ color: "#1a56db", fontWeight: 700 }}>＋</span>
                <input value={a.label} onChange={(e) => setA(i, "label", e.target.value)} placeholder="名目（例：夏キャンペーン）" style={{ ...inp, flex: 1, minWidth: 110 }} />
                <input value={a.media} onChange={(e) => setA(i, "media", e.target.value)} placeholder="媒体(任意)" style={{ ...inp, width: 90 }} />
                <input type="number" value={a.amount} onChange={(e) => setA(i, "amount", e.target.value)} placeholder="金額(円)" style={{ ...inp, width: 110, textAlign: "right" }} />
                <button onClick={() => { touch(); setAdds((p) => p.filter((_, idx) => idx !== i)); }} title="削除" style={{ border: "none", background: "none", color: "#cbd5e1", cursor: "pointer", fontSize: 15, width: 18 }}>×</button>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 7 }}>
            <button onClick={() => { touch(); setAdds((p) => [...p, { label: "", media: "", amount: "" }]); }} style={{ border: "1px dashed #c7d2cc", background: "#fff", color: "#1a56db", borderRadius: 7, padding: "4px 9px", fontSize: 11.5, cursor: "pointer" }}>＋ キャンペーンを追加</button>
            {aTotal > 0 && <span style={{ fontSize: 11.5, color: "#64748b" }}>追加計 <b style={{ color: "#1a56db" }}>{fmtYen(aTotal)}</b></span>}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12, borderTop: "1px dashed #e6ebe8", paddingTop: 10 }}>
        <span style={{ fontSize: 12.5 }}>今月の予算 <b style={{ fontSize: 15, color: "#0e3a46" }}>{fmtYen(cTotal + aTotal)}</b></span>
        <button onClick={save} style={{ ...btnP, marginLeft: "auto" }}><Check size={15} /> この月を保存</button>
        {saved && <span style={{ fontSize: 12, color: "#0891b2", fontWeight: 700 }}>保存しました</span>}
      </div>
    </div>
  );
}

// 契約・予算エディタ（目標設定タブ）。対象月を選び、クライアント別に契約(媒体別)＋追加を編集。今月の予算＝契約＋追加。予算消化判定に連動。
function BudgetEditor({ clients, budgets, onSave }) {
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [open, setOpen] = useState(null);
  const applyClient = (client, contract, adds) => {
    const cur = budgets[client] || {};
    const months = { ...(cur.months || {}) };
    const m = { ...(months[month] || {}) };
    if (contract && contract.length) m.contract = contract; else delete m.contract;
    if (adds && adds.length) m.adds = adds; else delete m.adds;
    if (Object.keys(m).length) months[month] = m; else delete months[month];
    onSave({ ...budgets, [client]: { ...cur, months } });
  };
  const inp = { padding: "6px 10px", border: "1px solid #d7e0db", borderRadius: 8, fontSize: 12.5, background: "#fff" };
  return (
    <div style={{ marginTop: 26 }}>
      <SectionTitle icon={<span style={{ fontSize: 15 }}>💰</span>} title="契約・予算（媒体別）" note="契約（ベース月額）と、その月の追加（キャンペーン等）を登録。今月の予算＝契約＋追加。予算消化・月末着地予測がこの予算に連動します。契約は変更した月だけ登録すれば以降は引き継ぎます。" />
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        <span style={{ fontSize: 12.5, color: "#64748b" }}>対象月</span>
        <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} style={{ ...inp, width: 150 }} />
        <span style={{ fontSize: 11.5, color: "#94a3b8" }}>行をクリックで開閉。契約は変更月のみ・追加はその月のみ有効。</span>
      </div>
      <div style={{ background: "#fff", border: "1px solid #eaeeec", borderRadius: 14, boxShadow: "0 1px 3px rgba(16,42,31,.05),0 1px 2px rgba(16,42,31,.03)", overflow: "hidden" }}>
        {clients.map((cl, i) => {
          const eb = effectiveBudget(budgets[cl.client], month, cl.monthly);
          const isOpen = open === cl.client;
          return (
            <div key={cl.client}>
              <div onClick={() => setOpen(isOpen ? null : cl.client)} style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 0.9fr 1fr 24px", gap: 8, alignItems: "center", padding: "11px 14px", borderTop: i ? "1px solid #f1f5f4" : "none", cursor: "pointer", background: isOpen ? "#f8faf9" : "#fff" }}>
                <span style={{ fontWeight: 700, fontSize: 12.5 }}>{cl.client}{cl.tier === "large" && <LargePill />}</span>
                <span style={{ fontSize: 12, color: "#475569" }}>契約 {fmtYen(eb.contractTotal)}{eb.fromBench ? <span style={{ color: "#b45309", fontSize: 10.5 }}> (仮)</span> : ""}</span>
                <span style={{ fontSize: 12, color: eb.addsTotal ? "#1a56db" : "#94a3b8" }}>追加 {eb.addsTotal ? fmtYen(eb.addsTotal) : "—"}</span>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: "#0e3a46" }}>今月 {fmtYen(eb.total)}</span>
                <ChevronRight size={15} color="#cbd5e1" style={{ transform: isOpen ? "rotate(90deg)" : "none", transition: "transform .15s" }} />
              </div>
              {isOpen && <BudgetClientEditor key={cl.client + "|" + month} eb={eb} onSave={(c, a) => applyClient(cl.client, c, a)} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 目標入力ボックス：目標CPA(円)・月予算(万円)。保存=この端末(localStorage)へ→アラートに即反映。エクスポート=benchmarks.json用JSONをコピー。
function TargetEditor({ clients, targets, onSave }) {
  const [draft, setDraft] = useState(() => {
    const d = {};
    clients.forEach((cl) => {
      const t = targets[cl.client] || {};
      const bench = (cl.accts[0] && cl.accts[0].bench) || {};   // benchmarks.json 由来の現行値
      const mo = t.monthly != null ? t.monthly : cl.monthly;
      d[cl.client] = {
        targetCpa: t.targetCpa ?? bench.targetCpa ?? "",
        cpcMax: t.cpcMax ?? bench.cpcMax ?? "",
        monthly: mo != null ? mo / 10000 : "",
        cadence: t.cadence ?? bench.cadence ?? "",
      };
    });
    return d;
  });
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const set = (name, key, val) => { setSaved(false); setDraft((p) => ({ ...p, [name]: { ...(p[name] || {}), [key]: val } })); };
  const build = () => {
    const out = {};
    clients.forEach((cl) => {
      const v = draft[cl.client] || {};
      const tc = v.targetCpa === "" || v.targetCpa == null ? null : Number(v.targetCpa);
      const mo = v.monthly === "" || v.monthly == null ? null : Math.round(Number(v.monthly) * 10000);
      const cm = v.cpcMax === "" || v.cpcMax == null ? null : Number(v.cpcMax);
      const o = {};
      if (tc != null && !isNaN(tc)) o.targetCpa = tc;
      if (cm != null && !isNaN(cm)) o.cpcMax = cm;
      if (mo != null && !isNaN(mo)) o.monthly = mo;
      if (v.cadence === "daily" || v.cadence === "weekly") o.cadence = v.cadence;
      if (Object.keys(o).length) out[cl.client] = o;
    });
    return out;
  };
  const save = () => { onSave(build()); setSaved(true); };
  const exportJson = () => {
    const json = JSON.stringify({ _comment: "個社の基準（目標）。consoleの目標設定からエクスポート。キーは広告アカウント名(=client)。", byClient: build() }, null, 2);
    if (navigator.clipboard) navigator.clipboard.writeText(json);
    setCopied(true); setTimeout(() => setCopied(false), 1500);
  };
  const inp = { width: "90%", maxWidth: 120, padding: "6px 8px", border: "1px solid #d7e0db", borderRadius: 7, fontSize: 12.5, textAlign: "right", fontVariantNumeric: "tabular-nums" };
  const tmpl = "1.35fr 0.6fr 0.35fr 0.8fr 0.8fr 0.8fr 0.75fr";
  const head = { display: "grid", gridTemplateColumns: tmpl, padding: "9px 12px", background: TH_BG, fontSize: 11, fontWeight: 700, color: TH_FG };
  const sel = { padding: "5px 6px", border: "1px solid #d7e0db", borderRadius: 7, fontSize: 12, background: "#fff" };
  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 12, alignItems: "center", flexWrap: "wrap" }}>
        <button onClick={save} style={btnP}><Check size={15} /> 保存（この端末）</button>
        <button onClick={exportJson} style={btnS}>{copied ? "コピー済" : "benchmarks.json をコピー"}</button>
        {saved && <span style={{ fontSize: 12, color: "#0891b2", fontWeight: 700 }}>保存しました。アラート/基準チェックに反映されます。</span>}
      </div>
      <div style={{ background: "#fff", border: "1px solid #eaeeec", borderRadius: 14, boxShadow: "0 1px 3px rgba(16,42,31,.05),0 1px 2px rgba(16,42,31,.03)", overflow: "hidden" }}>
        <div style={head}>
          <span>クライアント</span><span style={{ textAlign: "right" }}>現CPA</span><span style={{ textAlign: "right" }}>CV</span>
          <span style={{ textAlign: "right" }}>目標CPA(円)</span><span style={{ textAlign: "right" }}>CPC上限(円)</span><span style={{ textAlign: "right" }}>月予算(万円)</span><span style={{ textAlign: "right" }}>監視頻度</span>
        </div>
        {clients.map((cl, i) => {
          const a = agg(cl.accts); const v = draft[cl.client] || {};
          return (
            <div key={cl.client} style={{ display: "grid", gridTemplateColumns: tmpl, alignItems: "center", padding: "8px 12px", borderTop: i ? "1px solid #f1f5f4" : "none" }}>
              <span style={{ fontWeight: 600, fontSize: 12.5 }}>{cl.client}{cl.tier === "large" && <LargePill />}</span>
              <span style={{ textAlign: "right", color: "#475569", fontVariantNumeric: "tabular-nums" }}>{a.cpa ? yen(a.cpa) : "—"}</span>
              <span style={{ textAlign: "right", color: "#94a3b8" }}>{a.cv}</span>
              <span style={{ textAlign: "right" }}><input type="number" value={v.targetCpa ?? ""} onChange={(e) => set(cl.client, "targetCpa", e.target.value)} placeholder="—" style={inp} /></span>
              <span style={{ textAlign: "right" }}><input type="number" value={v.cpcMax ?? ""} onChange={(e) => set(cl.client, "cpcMax", e.target.value)} placeholder="—" style={inp} /></span>
              <span style={{ textAlign: "right" }}><input type="number" value={v.monthly ?? ""} onChange={(e) => set(cl.client, "monthly", e.target.value)} placeholder="—" style={inp} /></span>
              <span style={{ textAlign: "right" }}>
                <select value={v.cadence ?? ""} onChange={(e) => set(cl.client, "cadence", e.target.value)} style={sel}>
                  <option value="">自動</option><option value="daily">日次</option><option value="weekly">週次</option>
                </select>
              </span>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 10, fontSize: 11, color: "#94a3b8", lineHeight: 1.7 }}>
        ※「保存」はこの端末(ブラウザ)に保存し、アラート/基準チェックへ即反映。恒久保存は「benchmarks.json をコピー」→ <code>clients/benchmarks.json</code> に貼付けてコミット。目標CPAを入れると「+20%＝悪化／+50%＝重度」を自動判定します。
      </div>
    </div>
  );
}

// 目標の変更履歴（誰が・いつ・何を・変更前→後）— CLAUDE.md §4 準拠
function TargetHistory({ history }) {
  const [copied, setCopied] = useState(false);
  const fmt = (field, v) => (v == null ? "未設定" : field === "月予算" ? man(v)
    : field === "監視頻度" ? (v === "daily" ? "日次" : v === "weekly" ? "週次" : v) : yen(v));
  const copyCsv = () => {
    const rows = [["日時", "クライアント", "項目", "変更前", "変更後", "担当"],
      ...history.map((h) => [h.at, h.client, h.field, h.from == null ? "未設定" : h.from, h.to == null ? "未設定" : h.to, h.by])];
    const csv = rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n");
    if (navigator.clipboard) navigator.clipboard.writeText(csv);
    setCopied(true); setTimeout(() => setCopied(false), 1500);
  };
  const tmpl = "1.2fr 1.6fr 0.7fr 1.5fr 0.7fr";
  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}><Clock size={16} color="#0891b2" /><span style={{ fontSize: 15, fontWeight: 700 }}>変更履歴</span></div>
          <div style={{ fontSize: 11.5, color: "#94a3b8", marginTop: 2 }}>{history.length ? "目標の変更を記録（誰が・いつ・変更前→後）。" : "まだ変更履歴はありません。目標を保存すると記録されます。"}</div>
        </div>
        {history.length > 0 && <button onClick={copyCsv} style={btnS}>{copied ? "コピー済" : "履歴をCSVでコピー"}</button>}
      </div>
      {history.length > 0 && (
        <div style={{ background: "#fff", border: "1px solid #eaeeec", borderRadius: 14, boxShadow: "0 1px 3px rgba(16,42,31,.05),0 1px 2px rgba(16,42,31,.03)", overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: tmpl, padding: "9px 12px", background: TH_BG, fontSize: 11, fontWeight: 700, color: TH_FG }}>
            <span>日時</span><span>クライアント</span><span>項目</span><span>変更前 → 変更後</span><span>担当</span>
          </div>
          {history.slice(0, 100).map((h, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: tmpl, alignItems: "center", padding: "8px 12px", fontSize: 12, borderTop: i ? "1px solid #f1f5f4" : "none" }}>
              <span style={{ color: "#94a3b8" }}>{h.at}</span>
              <span style={{ fontWeight: 600 }}>{h.client}</span>
              <span style={{ color: "#475569" }}>{h.field}</span>
              <span><span style={{ color: "#94a3b8" }}>{fmt(h.field, h.from)}</span> <span style={{ color: "#cbd5e1" }}>→</span> <span style={{ color: "#0e3a46", fontWeight: 700 }}>{fmt(h.field, h.to)}</span></span>
              <span style={{ color: "#475569" }}>{h.by}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function DeltaTag({ v, dir }) {
  if (v == null) return <span style={{ color: "#94a3b8" }}>—</span>;
  const up = v >= 0;
  const good = dir === 0 ? null : (dir === 1 ? up : !up);
  const color = good == null ? "#64748b" : good ? "#0891b2" : "#dc2626";
  return <span style={{ color, fontWeight: 700 }}>{up ? "▲" : "▼"}{Math.abs(v).toFixed(0)}%</span>;
}

const JUDGE = {
  good: { label: "良好", c: "#0891b2", bg: "#ecfdf5" },
  warn: { label: "注意", c: "#d97706", bg: "#fffbeb" },
  crit: { label: "要対応", c: "#dc2626", bg: "#fef2f2" },
  none: { label: "未設定", c: "#94a3b8", bg: "#f1f5f4" },
};

// 各指標を基準と照合して判定（運用サポート）。直近7日の実績で評価。
function BenchmarkChecks({ c }) {
  const m = c.metrics.d7;
  const b = c.bench || {};
  const checks = [];

  if (c.dailyBudget) {
    const pace = (m.spend / (c.dailyBudget * 7)) * 100;
    const hi = (b.pacingHigh ?? 1.1) * 100, lo = (b.pacingLow ?? 0.7) * 100;
    checks.push({ name: "予算ペース", actual: Math.round(pace) + "%", std: `${Math.round(lo)}–${Math.round(hi)}%`,
      gap: pace > hi ? `+${Math.round(pace - hi)}pt 超過` : pace < lo ? `${Math.round(pace - lo)}pt 未消化` : "適正",
      j: pace > hi || pace < lo ? "warn" : "good" });
  }
  checks.push({ name: "コンバージョン", actual: m.cv + "件", std: "1件以上",
    gap: m.cv === 0 && m.spend > 0 ? "費用消化中でCV0" : "—",
    j: m.cv === 0 && m.spend > 0 ? "crit" : "good" });
  checks.push({ name: "CTR", actual: m.ctr + "%", std: `≥ ${b.ctrMin ?? 1.0}%`,
    gap: m.ctr < (b.ctrMin ?? 1.0) ? `${(m.ctr - (b.ctrMin ?? 1.0)).toFixed(2)}pt` : "基準クリア",
    j: m.ctr < (b.ctrMin ?? 1.0) ? "warn" : "good" });
  if (b.cpcMax) {
    checks.push({ name: "CPC", actual: yen(m.cpc), std: `≤ ${yen(b.cpcMax)}`,
      gap: m.cpc > b.cpcMax ? `+${Math.round((m.cpc / b.cpcMax - 1) * 100)}%` : "基準クリア",
      j: m.cpc > b.cpcMax * 1.3 ? "crit" : m.cpc > b.cpcMax ? "warn" : "good" });
  }
  if (m.freq != null && m.freq > 0) {
    const fmax = b.freqMax ?? 3.5;
    checks.push({ name: "フリークエンシー", actual: m.freq.toFixed(2), std: `≤ ${fmax}`,
      gap: m.freq > fmax ? `+${(m.freq - fmax).toFixed(2)} 超過` : "適正",
      j: m.freq > fmax ? "warn" : "good" });
  }
  if (b.targetCpa) {
    const over = m.cpa ? m.cpa / b.targetCpa - 1 : null;
    checks.push({ name: "CPA", actual: m.cpa ? yen(m.cpa) : "—", std: `≤ ${yen(b.targetCpa)}`,
      gap: over == null ? "—" : `${over >= 0 ? "+" : ""}${Math.round(over * 100)}%`,
      j: over == null ? "none" : over >= (b.cpaSeverePct ?? 0.5) ? "crit" : over >= (b.cpaWarnPct ?? 0.2) ? "warn" : "good" });
  } else {
    checks.push({ name: "CPA", actual: m.cpa ? yen(m.cpa) : "—", std: "目標未設定", gap: "—", j: "none" });
  }
  if (b.targetRoas) {
    const under = m.roas ? 1 - m.roas / b.targetRoas : null;
    checks.push({ name: "ROAS", actual: m.roas ? m.roas + "x" : "—", std: `≥ ${b.targetRoas}x`,
      gap: under == null ? "—" : `${under > 0 ? "-" : "+"}${Math.abs(Math.round(under * 100))}%`,
      j: under == null ? "none" : under >= 0.2 ? "warn" : "good" });
  } else {
    checks.push({ name: "ROAS", actual: m.roas ? m.roas + "x" : "—", std: "目標未設定", gap: "—", j: "none" });
  }

  const cell = { padding: "7px 8px", fontSize: 12, fontVariantNumeric: "tabular-nums" };
  const head = { ...cell, background: TH_BG, color: TH_FG, fontWeight: 700, fontSize: 11, borderBottom: "1px solid #eef1f4", textAlign: "left" };
  return (
    <div style={{ marginTop: 4, marginBottom: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 700, color: "#0e3a46", marginBottom: 6 }}>
        <ShieldCheck size={14} color="#0891b2" /> 基準チェック（直近7日 / 基準：{b.source || "全社既定"}）
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 320 }}>
          <thead><tr>
            <th style={head}>指標</th><th style={{ ...head, textAlign: "right" }}>実績</th>
            <th style={{ ...head, textAlign: "right" }}>基準</th><th style={{ ...head, textAlign: "right" }}>ズレ</th>
            <th style={{ ...head, textAlign: "center" }}>判定</th>
          </tr></thead>
          <tbody>
            {checks.map((ch) => {
              const jj = JUDGE[ch.j];
              return (
                <tr key={ch.name} style={{ borderBottom: "1px solid #f6f8f7" }}>
                  <td style={{ ...cell, color: "#0e3a46", fontWeight: 600 }}>{ch.name}</td>
                  <td style={{ ...cell, textAlign: "right", color: "#0e3a46", fontWeight: 700 }}>{ch.actual}</td>
                  <td style={{ ...cell, textAlign: "right", color: "#64748b" }}>{ch.std}</td>
                  <td style={{ ...cell, textAlign: "right", color: jj.c }}>{ch.gap}</td>
                  <td style={{ ...cell, textAlign: "center" }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 9px", borderRadius: 999, background: jj.bg, color: jj.c }}>{jj.label}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// 月次トレンド（前年同月比＋最大13ヶ月の推移）。長期の伸び/落ちを把握。
function MonthlyTrend({ series, generated, target, bench }) {
  if (!series || !series.length) return null;
  const curM = generated ? generated.slice(0, 7) : null;
  const complete = curM ? series.filter((m) => m.month !== curM) : series;
  const base = complete.length ? complete : series;
  const latest = base[base.length - 1];
  const [yy, mm] = latest.month.split("-");
  const prevYM = `${+yy - 1}-${mm}`;
  const prev = series.find((m) => m.month === prevYM);
  const mJp = (s) => (s ? `${+s.split("-")[0]}年${+s.split("-")[1]}月` : "—");
  const pct = (a, b) => (a == null || b == null || b === 0 ? null : Math.round((a / b - 1) * 100));
  const chart = series.slice(-13);
  const maxC = Math.max(1, ...chart.map((m) => m.cost || 0));
  const W = 560, H = 130, padL = 40, padT = 8, padB = 22;
  const iw = W - padL - 10, ih = H - padT - padB;
  const bw = iw / chart.length;
  const fmtY = (n) => (n >= 10000 ? Math.round(n / 10000) + "万" : n >= 1000 ? Math.round(n / 1000) + "k" : "" + n);
  const cpaCol = (cpa) => cpaColor(cpa, target, bench);
  const cards = [
    { k: "費用", cur: yen(latest.cost), prev: prev ? yen(prev.cost) : "—", d: prev ? pct(latest.cost, prev.cost) : null, dir: 0 },
    { k: "CV", cur: Math.round(latest.cv) + "件", prev: prev ? Math.round(prev.cv) + "件" : "—", d: prev ? pct(latest.cv, prev.cv) : null, dir: 1 },
    { k: "CPA", cur: latest.cpa ? yen(latest.cpa) : "—", prev: prev && prev.cpa ? yen(prev.cpa) : "—", d: prev ? pct(latest.cpa, prev.cpa) : null, dir: -1, col: cpaCol(latest.cpa) },
  ];
  return (
    <div style={{ marginTop: 14, borderTop: "1px solid #eef1f4", paddingTop: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 700, color: "#0e3a46", marginBottom: 2 }}>
        <TrendingUp size={14} color="#0891b2" /> 月次トレンド（前年同月比）
      </div>
      <div style={{ fontSize: 10.5, color: "#94a3b8", marginBottom: 8 }}>{prev ? `${mJp(latest.month)}（確定月）と ${mJp(prevYM)} を比較。` : `${mJp(latest.month)}（前年同月のデータなし）。`}緑＝改善／赤＝悪化。</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 12 }}>
        {cards.map((c) => (
          <div key={c.k}>
            <div style={{ fontSize: 10.5, color: "#94a3b8" }}>{c.k}（{mJp(latest.month)}）</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: c.col || "#0e3a46" }}>{c.cur}</div>
            <div style={{ fontSize: 10.5, color: "#94a3b8", display: "flex", gap: 5, alignItems: "center" }}>前年 {c.prev} {c.d != null && <DeltaTag v={c.d} dir={c.dir} />}</div>
          </div>
        ))}
      </div>
      <div style={{ overflowX: "auto" }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", minWidth: 420, height: "auto" }}>
          {[0, 0.5, 1].map((f) => (
            <g key={f}>
              <line x1={padL} y1={padT + ih - f * ih} x2={W - 10} y2={padT + ih - f * ih} stroke="#eef1f4" />
              <text x={padL - 5} y={padT + ih - f * ih + 3} textAnchor="end" fontSize="9" fill="#94a3b8">{fmtY(maxC * f)}</text>
            </g>
          ))}
          {chart.map((m, i) => {
            const h = (m.cost / maxC) * ih;
            const hot = m.month === latest.month || m.month === prevYM;
            return (
              <g key={m.month}>
                <rect x={padL + i * bw + 1} y={padT + ih - h} width={Math.max(1, bw - 3)} height={h} fill={m.month === latest.month ? "#0f7a52" : m.month === prevYM ? "#c9a227" : "#cfe0d7"} rx="1" />
                {(i === 0 || i === chart.length - 1 || m.month.endsWith("-01")) &&
                  <text x={padL + i * bw + bw / 2} y={H - 6} textAnchor="middle" fontSize="8.5" fill="#94a3b8">{m.month.slice(2).replace("-", "/")}</text>}
              </g>
            );
          })}
        </svg>
      </div>
      <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 2 }}>棒＝月間費用（最大{chart.length}ヶ月）。<span style={{ color: "#0f7a52" }}>■</span>直近確定月 ／ <span style={{ color: "#c9a227" }}>■</span>前年同月。</div>
    </div>
  );
}

// 監査チェック（ads-google観点の機械監査）：スコア/グレード＋各項目の pass/warn/fail
function AuditReport({ a }) {
  if (!a || a.error) return null;
  const gradeColor = (a.grade === "A" || a.grade === "B") ? "#0891b2" : a.grade === "C" ? "#d97706" : "#dc2626";
  const SV = { pass: { c: "#0891b2", bg: "#ecfdf5", mk: "✓" }, warn: { c: "#d97706", bg: "#fffbeb", mk: "△" }, fail: { c: "#dc2626", bg: "#fef2f2", mk: "✗" } };
  const order = { fail: 0, warn: 1, pass: 2 };
  const fs = [...(a.findings || [])].sort((x, y) => (order[x.sev] ?? 3) - (order[y.sev] ?? 3));
  const nFail = fs.filter((f) => f.sev === "fail").length, nWarn = fs.filter((f) => f.sev === "warn").length, nPass = fs.filter((f) => f.sev === "pass").length;
  return (
    <div style={{ marginTop: 14, borderTop: "1px solid #eef1f4", paddingTop: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
        <ShieldCheck size={15} color="#0891b2" />
        <span style={{ fontSize: 12.5, fontWeight: 700, color: "#0e3a46" }}>監査チェック（ads-google 観点）</span>
        <span style={{ fontSize: 11, fontWeight: 800, color: "#fff", background: gradeColor, borderRadius: 6, padding: "1px 8px" }}>{a.grade} ・ {a.score}/100</span>
        <span style={{ fontSize: 11, color: "#64748b" }}>要対応{nFail}・注意{nWarn}・良好{nPass}</span>
      </div>
      <div style={{ fontSize: 11.5, color: "#475569", marginBottom: 8 }}>{a.summary}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {fs.map((f, i) => {
          const s = SV[f.sev] || SV.warn;
          return (
            <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
              <span style={{ flexShrink: 0, width: 18, height: 18, borderRadius: 5, background: s.bg, color: s.c, fontSize: 11, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{s.mk}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#0e3a46" }}>{f.title}</div>
                <div style={{ fontSize: 11, color: "#64748b", lineHeight: 1.6 }}>{f.detail}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 6 }}>※データから自動チェック（{a.period}）。コンバージョン計測・無駄消化KW・配信手法の効率差・入札整合・アカウント構造などを ads-google ルールで判定。表現/薬機など人の最終確認は別途。</div>
    </div>
  );
}

// 月末着地予測：当月の消化ペースから月末の 費用/CV/CPA を線形予測。予算・目標との対比つき。
function MonthEndProjection({ days, dailyBudget, target, bench }) {
  if (!days || !days.length) return null;
  const cur = days[days.length - 1].date.slice(0, 7);
  const md = days.filter((d) => d.date.slice(0, 7) === cur);
  if (!md.length) return null;
  const [Y, M] = cur.split("-").map(Number);
  const daysInMonth = new Date(Y, M, 0).getDate();
  const elapsed = Math.max(1, +md[md.length - 1].date.slice(8, 10));
  const spendMTD = md.reduce((s, d) => s + (d.cost || 0), 0);
  const cvMTD = md.reduce((s, d) => s + (d.cv || 0), 0);
  const projSpend = Math.round(spendMTD / elapsed * daysInMonth);
  const projCv = cvMTD / elapsed * daysInMonth;
  const projCpa = projCv ? Math.round(projSpend / projCv) : null;
  const expected = dailyBudget ? dailyBudget * daysInMonth : null;
  const overPct = expected ? Math.round((projSpend / expected - 1) * 100) : null;
  const overC = overPct == null ? "#475569" : Math.abs(overPct) <= 10 ? "#0891b2" : overPct > 0 ? "#dc2626" : "#d97706";
  const cell = { fontSize: 10.5, color: "#94a3b8" };
  return (
    <div style={{ marginBottom: 12, background: "#f8faf9", border: "1px solid #eef1f4", borderRadius: 8, padding: "9px 12px" }}>
      <div style={{ fontSize: 11.5, fontWeight: 700, color: "#0e3a46", marginBottom: 6 }}>月末着地予測（{M}月・{elapsed}/{daysInMonth}日 経過）</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
        <div>
          <div style={cell}>費用 着地予測</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: overC }}>{yen(projSpend)}</div>
          <div style={cell}>当月 {yen(spendMTD)}{expected ? ` / 予算 ${yen(expected)}${overPct != null ? `（${overPct > 0 ? "+" : ""}${overPct}%）` : ""}` : ""}</div>
        </div>
        <div>
          <div style={cell}>CV 着地予測</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#0e3a46" }}>{Math.round(projCv)}件</div>
          <div style={cell}>当月 {Math.round(cvMTD)}件</div>
        </div>
        <div>
          <div style={cell}>CPA 着地予測</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: cpaColor(projCpa, target, bench) }}>{projCpa ? yen(projCpa) : "—"}</div>
          <div style={cell}>{target ? `目標 ${yen(target)}` : "目標未設定"}</div>
        </div>
      </div>
    </div>
  );
}

// クライアント詳細の「レポート状態」：予算消化＋直近7日/前7日/手法別
function AccountReport({ c, days, byType }) {
  const d7 = c.metrics.d7, lm = c.metrics.lm;
  const lmDays = c.lmDays || 30;
  // rate=率(直接比較) / 総量は1日あたりに正規化して比較（7日÷7 vs 先月÷lmDays）
  const chg = (a, b, rate) => {
    if (a == null || b == null || b === 0) return null;
    return rate ? (a / b - 1) * 100 : ((a / 7) / (b / lmDays) - 1) * 100;
  };
  const cap7 = c.dailyBudget ? c.dailyBudget * 7 : 0;
  const pace = cap7 ? (d7.spend / cap7) * 100 : null;
  const paceC = pace == null ? "#94a3b8" : pace > 110 ? "#dc2626" : pace >= 90 ? "#d97706" : "#0891b2";
  const rows = [
    { k: "費用", a: yen(d7.spend), b: yen(lm.spend), d: chg(d7.spend, lm.spend, false), dir: 0 },
    { k: "表示回数", a: num(d7.imp), b: num(lm.imp), d: chg(d7.imp, lm.imp, false), dir: 1 },
    { k: "クリック", a: num(d7.clk), b: num(lm.clk), d: chg(d7.clk, lm.clk, false), dir: 1 },
    { k: "CTR", a: d7.ctr + "%", b: lm.ctr + "%", d: chg(d7.ctr, lm.ctr, true), dir: 1 },
    { k: "CPC", a: yen(d7.cpc), b: yen(lm.cpc), d: chg(d7.cpc, lm.cpc, true), dir: -1 },
    { k: "CV", a: d7.cv + "件", b: lm.cv + "件", d: chg(d7.cv, lm.cv, false), dir: 1 },
    { k: "CPA", a: d7.cpa ? yen(d7.cpa) : "—", b: lm.cpa ? yen(lm.cpa) : "—", d: chg(d7.cpa, lm.cpa, true), dir: -1 },
  ];
  const cell = { padding: "6px 8px", fontSize: 13, textAlign: "right", fontVariantNumeric: "tabular-nums" };
  const head = { ...cell, background: TH_BG, color: TH_FG, fontWeight: 700, fontSize: 11, borderBottom: "1px solid #eef1f4" };
  return (
    <div>
      {/* 予算消化（直近7日） */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 5 }}>
          <span style={{ color: "#64748b" }}>予算消化（直近7日）</span>
          {c.dailyBudget ? (
            <span style={{ color: paceC, fontWeight: 700 }}>
              {yen(d7.spend)} / 想定 {yen(cap7)}（{Math.round(pace)}%）
            </span>
          ) : <span style={{ color: "#94a3b8" }}>予算情報なし</span>}
        </div>
        {c.dailyBudget && (
          <div style={{ height: 7, background: "#eef1f4", borderRadius: 999, overflow: "hidden" }}>
            <div style={{ width: Math.min(pace, 100) + "%", height: "100%", background: paceC }} />
          </div>
        )}
      </div>
      {/* 月末着地予測（当月の消化ペースから月末を予測） */}
      {days && days.length >= 3 && <MonthEndProjection days={days} dailyBudget={c.dailyBudget} target={c.target || (c.bench && c.bench.targetCpa)} bench={c.bench} />}
      {/* 基準チェック（運用サポート） */}
      {c.bench && <BenchmarkChecks c={c} />}
      {/* 指標テーブル（直近7日 / 先月 / 先月比）— 日次データが無いアカウント(Meta)のみ表示 */}
      {(!days || days.length < 7) && (
        <>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 300 }}>
              <thead><tr>
                <th style={{ ...head, textAlign: "left" }}>指標</th>
                <th style={head}>直近7日</th>
                <th style={head}>先月</th>
                <th style={head}>先月比</th>
              </tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.k} style={{ borderBottom: "1px solid #f6f8f7" }}>
                    <td style={{ ...cell, textAlign: "left", color: "#0e3a46", fontWeight: 600 }}>{r.k}</td>
                    <td style={{ ...cell, color: "#0e3a46", fontWeight: 700 }}>{r.a}</td>
                    <td style={{ ...cell, color: "#64748b" }}>{r.b}</td>
                    <td style={cell}><DeltaTag v={r.d} dir={r.dir} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ fontSize: 10.5, color: "#94a3b8", marginTop: 6 }}>※日次データが無いため<b>先月</b>と比較（<b>1日あたり</b>換算：費用/表示/クリック/CVは 直近7日÷7 vs 先月÷{lmDays}日、CTR/CPC/CPAは率のため直接）。緑＝改善／赤＝悪化。</div>
        </>
      )}
      {/* ② 週次：直近7日 vs 前7日（同じ長さ）＋手法別＋14/28日＋日次推移グラフ（Googleのみ日次あり） */}
      {days && days.length >= 7 && <TrendReport days={days} byType={byType} bench={c.bench} />}
    </div>
  );
}

// 日次配列から直近n日（offset日前まで遡る）を集計
function sumDays(days, n, offset) {
  offset = offset || 0;
  const end = days.length - offset;
  const slice = days.slice(Math.max(0, end - n), end);
  const t = slice.reduce((a, d) => ({ imp: a.imp + (d.imp || 0), clk: a.clk + (d.clk || 0), cost: a.cost + (d.cost || 0), cv: a.cv + (d.cv || 0) }), { imp: 0, clk: 0, cost: 0, cv: 0 });
  t.cpa = t.cv ? Math.round(t.cost / t.cv) : null;
  t.cpc = t.clk ? Math.round(t.cost / t.clk) : null;
  t.ctr = t.imp ? +((t.clk / t.imp) * 100).toFixed(2) : null;
  return t;
}

// 日次配列の合計（CPA付き）
function aggList(list) {
  const t = (list || []).reduce((a, d) => ({ imp: a.imp + (d.imp || 0), clk: a.clk + (d.clk || 0), cost: a.cost + (d.cost || 0), cv: a.cv + (d.cv || 0) }), { imp: 0, clk: 0, cost: 0, cv: 0 });
  t.cpa = t.cv ? Math.round(t.cost / t.cv) : null;
  t.cpc = t.clk ? Math.round(t.cost / t.clk) : null;
  return t;
}

// 目標CPAに対する色（緑=目標内／橙=+20%超／赤=+50%超）
function cpaColor(cpa, target, bench) {
  if (!target || cpa == null) return "#475569";
  const over = cpa / target - 1;
  const sev = bench && bench.cpaSeverePct != null ? bench.cpaSeverePct : 0.5;
  const warn = bench && bench.cpaWarnPct != null ? bench.cpaWarnPct : 0.2;
  return over >= sev ? "#dc2626" : over >= warn ? "#d97706" : "#0891b2";
}

// 週次分解（当月の第1週〜）。社別詳細・月次の両方で使う。
function WeeklyBreakdown({ days, target, bench }) {
  const months = [...new Set(days.map((d) => d.date.slice(0, 7)))].sort();
  const curM = months[months.length - 1];
  const curDays = days.filter((d) => d.date.slice(0, 7) === curM);
  const weeks = {};
  curDays.forEach((d) => { const w = Math.ceil(parseInt(d.date.slice(8, 10), 10) / 7); (weeks[w] = weeks[w] || []).push(d); });
  const rows = Object.keys(weeks).map((w) => { const ds = weeks[w]; return { w: +w, from: ds[0].date.slice(5), to: ds[ds.length - 1].date.slice(5), ...aggList(ds) }; }).sort((a, b) => a.w - b.w);
  if (!rows.length) return null;
  const maxW = Math.max(1, ...rows.map((r) => r.cost));
  const cell = { padding: "6px 8px", fontSize: 13, textAlign: "right", fontVariantNumeric: "tabular-nums" };
  const head = { ...cell, background: TH_BG, color: TH_FG, fontWeight: 700, fontSize: 11, borderBottom: "1px solid #eef1f4" };
  return (
    <div>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#0e3a46", marginBottom: 6 }}>週次分解（当月 {+curM.slice(5, 7)}月）</div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 300 }}>
          <thead><tr>
            <th style={{ ...head, textAlign: "left" }}>週</th><th style={{ ...head, textAlign: "left" }}>期間</th>
            <th style={head}>費用</th><th style={head}>CV</th><th style={head}>CPA</th><th style={{ ...head, textAlign: "left", width: "24%" }}>推移</th>
          </tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.w} style={{ borderBottom: "1px solid #f6f8f7" }}>
                <td style={{ ...cell, textAlign: "left", fontWeight: 700, color: "#0e3a46" }}>第{r.w}週</td>
                <td style={{ ...cell, textAlign: "left", color: "#94a3b8" }}>{r.from}〜{r.to}</td>
                <td style={{ ...cell, color: "#0e3a46", fontWeight: 600 }}>{yen(r.cost)}</td>
                <td style={{ ...cell, color: "#475569" }}>{Math.round(r.cv)}件</td>
                <td style={{ ...cell, color: cpaColor(r.cpa, target, bench), fontWeight: 600 }}>{r.cpa ? yen(r.cpa) : "—"}</td>
                <td style={{ padding: "6px 8px" }}><div style={{ height: 8, background: "#eef1f4", borderRadius: 999, overflow: "hidden" }}><div style={{ width: (r.cost / maxW) * 100 + "%", height: "100%", background: "#9ec7b4" }} /></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ③ 月次：当月を週別（第1週〜）に分解＋前月比＋目標CPA照合＋手法別。月初レポート・振り返り用。
function MonthlyReport({ c, days, byType }) {
  const months = [...new Set(days.map((d) => d.date.slice(0, 7)))].sort();
  const curM = months[months.length - 1];
  const prevM = months.length > 1 ? months[months.length - 2] : null;
  const curDays = days.filter((d) => d.date.slice(0, 7) === curM);
  const prevDays = prevM ? days.filter((d) => d.date.slice(0, 7) === prevM) : [];
  const cur = aggList(curDays), prev = aggList(prevDays);
  const target = c.target || (c.bench && c.bench.targetCpa) || null;
  const mLabel = (m) => (m ? +m.slice(5, 7) + "月" : "—");
  const weeks = {};
  curDays.forEach((d) => { const w = Math.ceil(parseInt(d.date.slice(8, 10), 10) / 7); (weeks[w] = weeks[w] || []).push(d); });
  const weekRows = Object.keys(weeks).map((w) => {
    const ds = weeks[w]; const a = aggList(ds);
    return { w: +w, from: ds[0].date.slice(5), to: ds[ds.length - 1].date.slice(5), ...a };
  }).sort((a, b) => a.w - b.w);
  const maxW = Math.max(1, ...weekRows.map((r) => r.cost));
  const cpaJudge = (cpa) => {
    if (!target || cpa == null) return "#475569";
    const over = cpa / target - 1;
    return over >= (c.bench && c.bench.cpaSeverePct != null ? c.bench.cpaSeverePct : 0.5) ? "#dc2626" : over >= (c.bench && c.bench.cpaWarnPct != null ? c.bench.cpaWarnPct : 0.2) ? "#d97706" : "#0891b2";
  };
  const pct = (a, b) => (a == null || b == null || b === 0 ? null : Math.round((a / b - 1) * 100));
  const cell = { padding: "6px 10px", fontSize: 12, textAlign: "right", fontVariantNumeric: "tabular-nums" };
  const head = { ...cell, background: TH_BG, color: TH_FG, fontWeight: 700, fontSize: 11 };
  return (
    <div style={{ background: "#fff", border: "1px solid #eaeeec", borderRadius: 14, boxShadow: "0 1px 3px rgba(16,42,31,.05),0 1px 2px rgba(16,42,31,.03)", padding: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
        <span style={{ fontWeight: 700, fontSize: 14 }}>{c.client}{c.tier === "large" && <LargePill />}</span>
        <MediaPill m={c.media} />
        <span style={{ fontSize: 11.5, color: "#94a3b8", fontFamily: "monospace" }}>{c.acct}</span>
      </div>
      {/* 当月サマリー vs 前月 vs 目標 */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(110px,1fr))", gap: 10, marginBottom: 14 }}>
        {[
          { label: `当月(${mLabel(curM)})費用`, v: yen(cur.cost), sub: prevM ? `前月 ${yen(prev.cost)}` : "", d: pct(cur.cost, prev.cost), dir: 0 },
          { label: "当月CV", v: Math.round(cur.cv) + "件", sub: prevM ? `前月 ${Math.round(prev.cv)}件` : "", d: pct(cur.cv, prev.cv), dir: 1 },
          { label: "当月CPA", v: cur.cpa ? yen(cur.cpa) : "—", sub: prevM ? `前月 ${prev.cpa ? yen(prev.cpa) : "—"}` : "", d: pct(cur.cpa, prev.cpa), dir: -1, color: cpaJudge(cur.cpa) },
          { label: "目標CPA", v: target ? yen(target) : "未設定", sub: target && cur.cpa ? `対目標 ${cur.cpa > target ? "+" : ""}${Math.round((cur.cpa / target - 1) * 100)}%` : "" },
        ].map((k) => (
          <div key={k.label}>
            <div style={{ fontSize: 10.5, color: "#94a3b8" }}>{k.label}</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: k.color || "#0e3a46" }}>{k.v}</div>
            <div style={{ fontSize: 10.5, color: "#94a3b8", display: "flex", gap: 5, alignItems: "center" }}>{k.sub}{k.d != null && <DeltaTag v={k.d} dir={k.dir} />}</div>
          </div>
        ))}
      </div>
      {/* 当月の手法別（検索/PMax等） */}
      {byType && Object.keys(byType).length > 0 && (() => {
        const mrows = Object.keys(byType).map((label) => {
          const a = aggList((byType[label] || []).filter((d) => d.date.slice(0, 7) === curM));
          return { label, ...a };
        }).filter((r) => r.cost > 0).sort((a, b) => b.cost - a.cost);
        if (!mrows.length) return null;
        return (
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#0e3a46", marginBottom: 6 }}>当月の手法別</div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 340 }}>
                <thead><tr>
                  <th style={{ ...head, textAlign: "left" }}>手法</th><th style={head}>費用</th><th style={head}>構成比</th><th style={head}>CV</th><th style={head}>CPA</th>
                </tr></thead>
                <tbody>
                  {mrows.map((r) => (
                    <tr key={r.label} style={{ borderBottom: "1px solid #f6f8f7" }}>
                      <td style={{ ...cell, textAlign: "left", color: "#0e3a46", fontWeight: 700 }}>{r.label}</td>
                      <td style={{ ...cell, color: "#0e3a46", fontWeight: 600 }}>{yen(r.cost)}</td>
                      <td style={{ ...cell, color: "#94a3b8" }}>{cur.cost ? Math.round((r.cost / cur.cost) * 100) : 0}%</td>
                      <td style={{ ...cell, color: "#475569" }}>{Math.round(r.cv)}件</td>
                      <td style={{ ...cell, color: cpaJudge(r.cpa), fontWeight: 600 }}>{r.cpa ? yen(r.cpa) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}

      {/* 週次分解 */}
      <div style={{ fontSize: 12, fontWeight: 700, color: "#0e3a46", marginBottom: 6 }}>週次分解（合計）</div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 420 }}>
          <thead><tr>
            <th style={{ ...head, textAlign: "left" }}>週</th><th style={{ ...head, textAlign: "left" }}>期間</th>
            <th style={head}>費用</th><th style={head}>CV</th><th style={head}>CPA</th>
            <th style={{ ...head, textAlign: "left", width: "26%" }}>費用の推移</th>
          </tr></thead>
          <tbody>
            {weekRows.map((r) => (
              <tr key={r.w} style={{ borderBottom: "1px solid #f6f8f7" }}>
                <td style={{ ...cell, textAlign: "left", fontWeight: 700, color: "#0e3a46" }}>第{r.w}週</td>
                <td style={{ ...cell, textAlign: "left", color: "#94a3b8" }}>{r.from}〜{r.to}</td>
                <td style={{ ...cell, color: "#0e3a46", fontWeight: 600 }}>{yen(r.cost)}</td>
                <td style={{ ...cell, color: "#475569" }}>{Math.round(r.cv)}件</td>
                <td style={{ ...cell, color: cpaJudge(r.cpa), fontWeight: 600 }}>{r.cpa ? yen(r.cpa) : "—"}</td>
                <td style={{ padding: "6px 10px" }}>
                  <div style={{ height: 8, background: "#eef1f4", borderRadius: 999, overflow: "hidden" }}>
                    <div style={{ width: (r.cost / maxW) * 100 + "%", height: "100%", background: "#9ec7b4" }} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {target && <div style={{ fontSize: 10.5, color: "#94a3b8", marginTop: 6 }}>※CPAの色：緑=目標内／橙=+20%超／赤=+50%超（目標 {yen(target)}）。</div>}
    </div>
  );
}

// 指定した日付集合に含まれる日次レコードを合計
function sumSet(arr, dateSet) {
  const t = (arr || []).reduce((a, d) => dateSet.has(d.date) ? { imp: a.imp + (d.imp || 0), clk: a.clk + (d.clk || 0), cost: a.cost + (d.cost || 0), cv: a.cv + (d.cv || 0) } : a, { imp: 0, clk: 0, cost: 0, cv: 0 });
  t.cpa = t.cv ? Math.round(t.cost / t.cv) : null;
  t.cpc = t.clk ? Math.round(t.cost / t.clk) : null;
  return t;
}

// 手法別（検索/PMax/デマンドジェン等）の直近7日サマリー＋前7日比。Googleの合計は手法ミックスで歪むため必須。
function MethodBreakdown({ days, byType }) {
  const labels = Object.keys(byType || {});
  if (!labels.length) return null;
  const dset7 = new Set(days.slice(-7).map((d) => d.date));
  const dsetp7 = new Set(days.slice(-14, -7).map((d) => d.date));
  const pct = (a, b) => (a == null || b == null || b === 0 ? null : Math.round((a / b - 1) * 100));
  let rows = labels.map((label) => {
    const c7 = sumSet(byType[label], dset7), cp = sumSet(byType[label], dsetp7);
    return { label, cost: c7.cost, cv: c7.cv, cpa: c7.cpa, cpc: c7.cpc, costD: pct(c7.cost, cp.cost), cpaD: pct(c7.cpa, cp.cpa) };
  }).sort((a, b) => b.cost - a.cost);
  const tot = sumSet(days, dset7), totp = sumSet(days, dsetp7);
  rows.push({ label: "合計", cost: tot.cost, cv: tot.cv, cpa: tot.cpa, cpc: tot.cpc, costD: pct(tot.cost, totp.cost), cpaD: pct(tot.cpa, totp.cpa), total: true });
  const cell = { padding: "6px 8px", fontSize: 13, textAlign: "right", fontVariantNumeric: "tabular-nums" };
  const head = { ...cell, background: TH_BG, color: TH_FG, fontWeight: 700, fontSize: 11, borderBottom: "1px solid #eef1f4" };
  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#0e3a46", marginBottom: 6 }}>手法別（直近7日／前7日比）</div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 380 }}>
          <thead><tr>
            <th style={{ ...head, textAlign: "left" }}>手法</th>
            <th style={head}>費用</th><th style={head}>費用比</th><th style={head}>CV</th><th style={head}>CPA</th><th style={head}>CPA比</th><th style={head}>CPC</th>
          </tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} style={{ borderBottom: "1px solid #f6f8f7", background: r.total ? "#f8faf9" : "transparent" }}>
                <td style={{ ...cell, textAlign: "left", color: "#0e3a46", fontWeight: 700 }}>{r.label}</td>
                <td style={{ ...cell, color: "#0e3a46", fontWeight: r.total ? 700 : 600 }}>{yen(r.cost)}</td>
                <td style={cell}><DeltaTag v={r.costD} dir={0} /></td>
                <td style={{ ...cell, color: "#475569" }}>{Math.round(r.cv)}件</td>
                <td style={{ ...cell, color: "#0e3a46" }}>{r.cpa ? yen(r.cpa) : "—"}</td>
                <td style={cell}><DeltaTag v={r.cpaD} dir={-1} /></td>
                <td style={{ ...cell, color: "#475569" }}>{yen(r.cpc)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ② 期間比較（7/14/28日）＋手法別＋日次推移グラフ。運用者が「本物の悪化か」を判断し急変を目視できる。
function TrendReport({ days, byType, bench }) {
  const d7 = sumDays(days, 7, 0), p7 = sumDays(days, 7, 7);
  const d14 = sumDays(days, 14, 0), p14 = sumDays(days, 14, 14);
  const d28 = sumDays(days, 28, 0), p28 = sumDays(days, 28, 28);
  const enough14 = days.length >= 28, enough28 = days.length >= 56;
  const pct = (a, b) => (a == null || b == null || b === 0 ? null : Math.round((a / b - 1) * 100));
  const cvfmt = (v) => Math.round(v) + "件";
  const ctrfmt = (v) => (v == null ? "—" : v + "%");
  const cpafmt = (v) => (v ? yen(v) : "—");
  // 指標定義：値の取り出し(get)・表示(fmt)・良し悪し方向(dir)
  const metrics = [
    { k: "費用", get: (o) => o.cost, fmt: yen, dir: 0 },
    { k: "表示回数", get: (o) => o.imp, fmt: num, dir: 1 },
    { k: "クリック", get: (o) => o.clk, fmt: num, dir: 1 },
    { k: "CTR", get: (o) => o.ctr, fmt: ctrfmt, dir: 1 },
    { k: "CPC", get: (o) => o.cpc, fmt: yen, dir: -1 },
    { k: "CV", get: (o) => o.cv, fmt: cvfmt, dir: 1 },
    { k: "CPA", get: (o) => o.cpa, fmt: cpafmt, dir: -1 },
  ];
  const cell = { padding: "6px 8px", fontSize: 13, textAlign: "right", fontVariantNumeric: "tabular-nums" };
  const head = { ...cell, background: TH_BG, color: TH_FG, fontWeight: 700, fontSize: 11, borderBottom: "1px solid #eef1f4" };
  return (
    <div style={{ marginTop: 14, borderTop: "1px solid #eef1f4", paddingTop: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 700, color: "#0e3a46", marginBottom: 2 }}>
        <TrendingUp size={14} color="#0891b2" /> 期間比較・推移（日次データより）
      </div>
      <div style={{ fontSize: 10.5, color: "#94a3b8", marginBottom: 8 }}>各期間は<b>同じ長さの直前期間</b>と比較（7日比=前7日／14日比=前14日／28日比=前28日）。緑＝改善／赤＝悪化。データ不足の期間は「—」。</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 18 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#0e3a46", marginBottom: 6 }}>全体（期間比較）</div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 460 }}>
              <thead><tr>
                <th style={{ ...head, textAlign: "left" }}>指標</th>
                <th style={head}>直近7日</th><th style={head}>前7日</th><th style={head}>7日比</th>
                <th style={head}>直近14日</th><th style={head}>14日比</th>
                <th style={head}>直近28日</th><th style={head}>28日比</th>
              </tr></thead>
              <tbody>
                {metrics.map((m) => (
                  <tr key={m.k} style={{ borderBottom: "1px solid #f6f8f7" }}>
                    <td style={{ ...cell, textAlign: "left", color: "#0e3a46", fontWeight: 600 }}>{m.k}</td>
                    <td style={{ ...cell, color: "#0e3a46", fontWeight: 700 }}>{m.fmt(m.get(d7))}</td>
                    <td style={{ ...cell, color: "#64748b" }}>{m.fmt(m.get(p7))}</td>
                    <td style={cell}><DeltaTag v={pct(m.get(d7), m.get(p7))} dir={m.dir} /></td>
                    <td style={{ ...cell, color: "#64748b" }}>{m.fmt(m.get(d14))}</td>
                    <td style={cell}>{enough14 ? <DeltaTag v={pct(m.get(d14), m.get(p14))} dir={m.dir} /> : <span style={{ color: "#cbd5e1" }}>—</span>}</td>
                    <td style={{ ...cell, color: "#64748b" }}>{m.fmt(m.get(d28))}</td>
                    <td style={cell}>{enough28 ? <DeltaTag v={pct(m.get(d28), m.get(p28))} dir={m.dir} /> : <span style={{ color: "#cbd5e1" }}>—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <MethodBreakdown days={days} byType={byType} />
        <WeeklyBreakdown days={days} target={bench && bench.targetCpa} bench={bench} />
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#0e3a46", marginBottom: 6 }}>日次推移（直近30日）</div>
          <DailyChart days={days.slice(-30)} target={bench && bench.targetCpa} />
        </div>
      </div>
    </div>
  );
}

// 日次推移グラフ（直近30日）：費用=棒、CV=折れ線。縦軸に数値目盛り。急変を目視。
function DailyChart({ days, target }) {
  if (!days || !days.length) return null;
  const W = 560, H = 150, padL = 44, padR = 40, padT = 12, padB = 22;
  const iw = W - padL - padR, ih = H - padT - padB;
  const maxCost = Math.max(1, ...days.map((d) => d.cost || 0));
  const maxCv = Math.max(1, ...days.map((d) => d.cv || 0));
  const bw = iw / days.length;
  const x = (i) => padL + i * bw;
  const yCost = (v) => padT + ih - (v / maxCost) * ih;
  const yCv = (v) => padT + ih - (v / maxCv) * ih;
  const niceMax = (m) => { const p = Math.pow(10, Math.floor(Math.log10(m))); return Math.ceil(m / p) * p; };
  const cMax = niceMax(maxCost), vMax = niceMax(maxCv);
  const cvPts = days.map((d, i) => `${x(i) + bw / 2},${yCv(d.cv || 0)}`).join(" ");
  const fmtY = (n) => (n >= 10000 ? (n / 10000) + "万" : n >= 1000 ? (n / 1000) + "k" : "" + n);
  const lab = (d) => d.date.slice(5); // MM-DD
  return (
    <div style={{ overflowX: "auto" }}>
      <div style={{ display: "flex", gap: 14, fontSize: 11, color: "#64748b", marginBottom: 4 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 10, height: 10, background: "#9ec7b4", borderRadius: 2, display: "inline-block" }} />費用</span>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 12, height: 3, background: "#0f7a52", borderRadius: 2, display: "inline-block" }} />CV</span>
        <span style={{ color: "#94a3b8" }}>直近{days.length}日</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", minWidth: 420, height: "auto" }}>
        {/* y軸グリッド（費用・左） */}
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={padL} y1={padT + ih - f * ih} x2={W - padR} y2={padT + ih - f * ih} stroke="#eef1f4" />
            <text x={padL - 5} y={padT + ih - f * ih + 3} textAnchor="end" fontSize="9" fill="#94a3b8">{fmtY(Math.round(cMax * f))}</text>
            <text x={W - padR + 4} y={padT + ih - f * ih + 3} textAnchor="start" fontSize="9" fill="#0f7a52">{Math.round(vMax * f)}</text>
          </g>
        ))}
        {/* 費用の棒 */}
        {days.map((d, i) => (
          <rect key={i} x={x(i) + 1} y={yCost(d.cost || 0)} width={Math.max(1, bw - 2)} height={padT + ih - yCost(d.cost || 0)} fill="#9ec7b4" rx="1" />
        ))}
        {/* CVの折れ線 */}
        <polyline points={cvPts} fill="none" stroke="#0f7a52" strokeWidth="1.6" />
        {days.map((d, i) => <circle key={i} cx={x(i) + bw / 2} cy={yCv(d.cv || 0)} r="1.6" fill="#0f7a52" />)}
        {/* x軸ラベル（両端＋中央） */}
        {[0, Math.floor(days.length / 2), days.length - 1].map((i) => (
          <text key={i} x={x(i) + bw / 2} y={H - 6} textAnchor="middle" fontSize="9" fill="#94a3b8">{lab(days[i])}</text>
        ))}
      </svg>
      <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 2 }}>左軸=費用（{fmtY(cMax)}）／右軸=CV（{vMax}）。棒の急な立ち上がり/途切れ・CV折れ線の急降下は要確認。</div>
    </div>
  );
}

// ===== 履歴（2026-12-14 秋葉さん指示・修正依頼 #14）=====
// 各社の設定・変更・修正と、その理由を残す。毎朝のアラート（scripts/changelog_rules.py）がこの記録を読み、
//  ①停止・休業の期間は急変のアラートを出さない ②記録で説明がつくアラートに記録を添える
//  ③効果確認を選んだ記録は、その日数のあとに前後の比較を出す ④Google広告の大きな変更で記録の無いものを知らせる
// 決まりを変えるときは changelog_rules.py と _worker.js の checkChangeLog も合わせる。
const CL_KIND_JP = { budget: "予算", bid: "入札", creative: "クリエイティブ", lp: "LP", tracking: "計測", pause: "停止・休業", other: "その他" };
const CL_CHECK_DEFAULT = { budget: 7, bid: 7, creative: 14, lp: 14, tracking: 7, pause: 0, other: 0 };
function ChangeLogPanel({ cl, log, gChanges, operator, onSave }) {
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // 日本の日付
  const chs = CH_ORDER.filter((t) => t !== "total" && cl.accts.some((a) => chOf(a.media) === t));
  const [f, setF] = useState({ date: today, until: "", media: "all", kind: "budget", text: "", checkDays: 7 });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [mf, setMf] = useState("all");
  const [showG, setShowG] = useState(true);
  const [bigOnly, setBigOnly] = useState(true);
  const mine = ((log && log.entries) || []).filter((e) => e.client === cl.client);
  const gRows = ((gChanges && gChanges.byAccount && gChanges.byAccount[`${cl.client}|google`]) || []);
  const near = (d, media) => mine.some((e) => (e.media === "all" || e.media === media) && Math.abs((new Date(e.date) - new Date(d.slice(0, 10))) / 864e5) <= 3);
  const rows = [
    ...mine.filter((e) => mf === "all" || e.media === "all" || e.media === mf).map((e) => ({ t: "log", d: e.date, e })),
    ...(showG && (mf === "all" || mf === "google") ? gRows.filter((r) => !bigOnly || r.big).map((r) => ({ t: "g", d: r.at, r })) : []),
  ].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : a.t === "log" ? -1 : 1));
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const add = () => {
    const text = f.text.trim();
    if (!text) { setMsg({ ng: true, t: "内容を書いてください。" }); return; }
    if (f.kind === "pause" && f.until && f.until < f.date) { setMsg({ ng: true, t: "終わりの日は、始めの日より後にしてください。" }); return; }
    const e = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), client: cl.client, media: f.media, kind: f.kind,
      date: f.date, text: text.slice(0, 1000), checkDays: Number(f.checkDays) || 0, by: ((operator || "").trim() || "担当").slice(0, 40), at: new Date().toISOString() };
    if (f.kind === "pause" && f.until) e.until = f.until;
    setBusy(true); setMsg(null);
    onSave((entries) => [e, ...entries]).then(() => { setMsg({ t: "記録しました。" }); setF((x) => ({ ...x, text: "", until: "" })); })
      .catch((er) => setMsg({ ng: true, t: `記録できませんでした（${er.message}）。もう一度お試しください。` })).finally(() => setBusy(false));
  };
  const del = (e) => {
    if (!window.confirm(`この記録を消しますか？（元に戻せません）\n${e.date} ${CL_KIND_JP[e.kind]}「${e.text.slice(0, 40)}」`)) return;
    setBusy(true); setMsg(null);
    onSave((entries) => entries.filter((x) => x.id !== e.id)).then(() => setMsg({ t: "消しました。" }))
      .catch((er) => setMsg({ ng: true, t: `消せませんでした（${er.message}）。` })).finally(() => setBusy(false));
  };
  const inp = { padding: "6px 9px", border: "1px solid #d7e0db", borderRadius: 8, fontSize: 12.5, background: "#fff" };
  const lbl = { fontSize: 11, color: "#64748b", marginBottom: 3, fontWeight: 600 };
  const pill = (bg, fg, t) => <span style={{ fontSize: 10.5, fontWeight: 700, padding: "1px 8px", borderRadius: 999, background: bg, color: fg, whiteSpace: "nowrap" }}>{t}</span>;
  const chLabel = (m) => (m === "all" ? "全媒体" : CH_LABEL[m] || m);
  return (
    <>
      <SectionTitle icon={<span style={{ fontSize: 15 }}>🗂</span>} title="履歴（設定・変更・修正と理由）"
        note="変えたこと・変えた理由・休業などを残します。毎朝のアラートがこの記録を読みます：停止・休業の期間は急変を出さない／近い記録をアラートに添える／効果確認の日に前後を比べる／Google広告の大きな変更で記録が無いものを知らせる。" />
      <Card>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 10 }}>
          <div><div style={lbl}>日付</div><input type="date" value={f.date} max={today} onChange={(e) => set("date", e.target.value)} style={{ ...inp, width: "100%" }} /></div>
          <div><div style={lbl}>媒体</div>
            <select value={f.media} onChange={(e) => set("media", e.target.value)} style={{ ...inp, width: "100%" }}>
              <option value="all">全媒体</option>{chs.map((c) => <option key={c} value={c}>{CH_LABEL[c]}</option>)}
            </select></div>
          <div><div style={lbl}>種類</div>
            <select value={f.kind} onChange={(e) => setF((x) => ({ ...x, kind: e.target.value, checkDays: CL_CHECK_DEFAULT[e.target.value] }))} style={{ ...inp, width: "100%" }}>
              {Object.entries(CL_KIND_JP).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select></div>
          {f.kind === "pause"
            ? <div><div style={lbl}>終わりの日（空なら1日だけ）</div><input type="date" value={f.until} min={f.date} onChange={(e) => set("until", e.target.value)} style={{ ...inp, width: "100%" }} /></div>
            : <div><div style={lbl}>効果確認のアラート</div>
                <select value={f.checkDays} onChange={(e) => set("checkDays", Number(e.target.value))} style={{ ...inp, width: "100%" }}>
                  <option value={0}>出さない</option><option value={7}>7日後</option><option value={14}>14日後</option><option value={30}>30日後</option>
                </select></div>}
        </div>
        <div style={{ marginTop: 10 }}>
          <div style={lbl}>内容と理由</div>
          <textarea value={f.text} maxLength={1000} rows={2} onChange={(e) => set("text", e.target.value)}
            placeholder={f.kind === "pause" ? "例：年末年始の休業のため全キャンペーン停止（1/5 再開予定）" : "例：CPAが目標内で推移しているため、日予算を ¥5,000 → ¥6,000 に増額"}
            style={{ ...inp, width: "100%", boxSizing: "border-box", resize: "vertical", fontFamily: "inherit" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8, flexWrap: "wrap" }}>
          <button disabled={busy} onClick={add} style={{ padding: "7px 18px", borderRadius: 8, border: "none", background: busy ? "#94a3b8" : "#0891b2", color: "#fff", fontSize: 12.5, fontWeight: 700, cursor: busy ? "default" : "pointer" }}>記録する</button>
          <span style={{ fontSize: 11.5, color: "#64748b" }}>記入者：{(operator || "").trim() || "担当"}（右上の名前の欄で変えられます）</span>
          {msg && <span style={{ fontSize: 12, fontWeight: 700, color: msg.ng ? "#dc2626" : "#059669" }}>{msg.t}</span>}
        </div>
      </Card>

      <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "16px 0 8px", flexWrap: "wrap", fontSize: 12.5 }}>
        <select value={mf} onChange={(e) => setMf(e.target.value)} style={inp}>
          <option value="all">すべての媒体</option>{chs.map((c) => <option key={c} value={c}>{CH_LABEL[c]}</option>)}
        </select>
        {gChanges && cl.accts.some((a) => a.media === "google") && <>
          <label style={{ display: "inline-flex", gap: 5, alignItems: "center", cursor: "pointer" }}><input type="checkbox" checked={showG} onChange={(e) => setShowG(e.target.checked)} />Google広告の変更履歴も並べる</label>
          {showG && <label style={{ display: "inline-flex", gap: 5, alignItems: "center", cursor: "pointer" }}><input type="checkbox" checked={bigOnly} onChange={(e) => setBigOnly(e.target.checked)} />予算・入札・配信状態の変更だけ</label>}
          <span style={{ fontSize: 11, color: "#94a3b8" }}>Google広告の変更履歴は直近30日（{gChanges.generated}取得・Google広告エディタからの変更は入りません）</span>
        </>}
      </div>
      {rows.length === 0 ? <Empty text="記録はまだありません。上の欄から書けます。" /> : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {rows.slice(0, 300).map((x) => x.t === "log" ? (
            <div key={"l" + x.e.id} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 12px", border: "1px solid #d9ecf1", borderRadius: 10, background: "#f7fbfc" }}>
              <div style={{ minWidth: 92, fontSize: 12, fontWeight: 700, color: "#0e3a46" }}>{x.e.date}{x.e.until ? <div style={{ fontWeight: 600, color: "#64748b" }}>〜{x.e.until}</div> : null}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                  {pill("#0891b2", "#fff", "記録")}{pill("#e0f2f7", "#0e3a46", chLabel(x.e.media))}{pill("#fff8e1", "#92400e", CL_KIND_JP[x.e.kind] || x.e.kind)}
                  {x.e.checkDays ? pill("#ecfdf5", "#047857", `効果確認 ${x.e.checkDays}日後`) : null}
                </div>
                <div style={{ fontSize: 12.5, color: "#1f2937", marginTop: 4, whiteSpace: "pre-wrap" }}>{x.e.text}</div>
                <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 3 }}>{x.e.by || "担当"}{x.e.at ? ` ・ ${new Date(x.e.at).toLocaleString("ja-JP")}` : ""}</div>
              </div>
              <button disabled={busy} onClick={() => del(x.e)} style={{ fontSize: 11, padding: "2px 8px", borderRadius: 6, border: "1px solid #e5d5d5", background: "#fff", color: "#b91c1c", cursor: "pointer" }}>消す</button>
            </div>
          ) : (
            <div key={"g" + x.r.at + x.r.fields + x.r.campaign + x.r.adGroup} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "8px 12px", border: "1px solid #eef1f3", borderRadius: 10, background: "#fff" }}>
              <div style={{ minWidth: 92, fontSize: 12, color: "#475569" }}>{x.r.at.slice(0, 10)}<div style={{ color: "#94a3b8" }}>{x.r.at.slice(11)}</div></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                  {pill("#eef2ff", "#3730a3", "Google広告")}{pill("#f1f5f9", "#334155", `${x.r.kind}の${x.r.op}`)}
                  {x.r.big && !near(x.r.at, "google") ? pill("#fef3c7", "#b45309", "記録なし") : null}
                  {x.r.detail ? <span style={{ fontSize: 12, fontWeight: 700, color: "#0e3a46" }}>{x.r.detail}</span> : null}
                </div>
                <div style={{ fontSize: 11.5, color: "#64748b", marginTop: 3 }}>{[x.r.campaign, x.r.adGroup].filter(Boolean).join(" ／ ") || "（アカウント全体）"}</div>
                <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{x.r.user || "—"} ・ {x.r.via}{x.r.fields ? ` ・ ${x.r.fields.slice(0, 80)}` : ""}</div>
              </div>
            </div>
          ))}
          {rows.length > 300 && <div style={{ fontSize: 11.5, color: "#94a3b8" }}>新しい300件を表示しています（全{rows.length}件）。</div>}
        </div>
      )}
    </>
  );
}
