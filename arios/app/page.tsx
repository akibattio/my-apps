import Link from "next/link";
import { MainLogo } from "./Wordmark";
import LangToggle from "./LangToggle";
import { getCurrentUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { STATUS_ACTIVE } from "@/app/admin/inquiries/constants";
import { getLang } from "@/lib/lang";
import { tr } from "@/lib/i18n";
import { carKey } from "@/lib/carname";
import { throwIfDbError } from "@/lib/db";

// Top（公開）。未ログイン=会員登録/ログイン。ログイン後=マッチ通知＋売りたい/買いたい/マイページ。
// 打ち出しは「一台ごとの歴史を、未来へ繋ぐ」（鈴木さん A案 2026-11-07）。売買はその中で生まれるもの。
export const dynamic = "force-dynamic";

// メインキャッチ＋サブコピー（未ログイン/ログイン後で共通）。
// トップのメッセージは英日の2行で固定（ブランド表示。2026-11-23 秋葉さんの依頼）。サブコピーは言語に合わせる。
function Hero({ t, compact = false }: { t: (k: string) => string; compact?: boolean }) {
  return (
    <>
      <h1
        className={`${compact ? "mt-6 text-xl" : "mt-8 text-2xl"} leading-snug font-semibold`}
        style={{ fontFamily: "var(--font-logo), system-ui, sans-serif" }}
      >
        Every car&apos;s history,
        <br />
        carried into the future.
      </h1>
      <p className="mt-2 text-[15px] font-medium text-accent">一台ごとの歴史を、100年残す。</p>
      <p className="mt-4 text-left text-[13px] leading-relaxed whitespace-pre-line text-muted">
        {t("top_sub")}
      </p>
    </>
  );
}

// 運営表示（ARIOS は目立たせない）。
function OperatedBy({ className = "" }: { className?: string }) {
  return <p className={`text-center text-[11px] tracking-wide text-muted/70 ${className}`}>Operated by ARIOS</p>;
}

// メーカー×車種のマッチ判定キー（日英の表記ゆれ・空白の違いをそろえる）。
const key = carKey;

export default async function Home() {
  const lang = await getLang();
  const t = tr(lang);
  const user = await getCurrentUser();

  // 未ログイン: 会員登録 / ログイン
  if (!user) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-12">
        <div className="mb-6 flex justify-end">
          <LangToggle lang={lang} />
        </div>
        <header className="text-center">
          <MainLogo />
          <Hero t={t} />
          <p className="mt-5 text-xs text-muted">{t("top_lead_guest")}</p>
        </header>

        <div className="mt-8 space-y-3">
          <Link
            href="/signup"
            className="block rounded-full bg-primary px-6 py-4 text-center font-semibold text-black"
          >
            {t("top_cta_signup")}
          </Link>
          <Link
            href="/login"
            className="block rounded-full border border-border px-6 py-4 text-center text-sm"
          >
            {t("login")}
          </Link>
        </div>

        <OperatedBy className="mt-10" />

        <p className="mt-6 text-center">
          <Link
            href="/admin-login"
            className="text-[11px] text-muted/70 underline-offset-4 hover:underline"
          >
            {t("top_adminlogin")}
          </Link>
        </p>
      </main>
    );
  }

  // ログイン後: マッチ状況を計算
  const email = (user.email ?? "").toLowerCase();
  const supabase = createAdminClient();
  const [{ data: mineData, error: mineError }, { data: activeData, error: activeError }] = await Promise.all([
    supabase
      .from("inquiries")
      .select("id, kind, manufacturer, model, status")
      .eq("auth_user_id", user.id)
      .in("status", STATUS_ACTIVE),
    supabase.from("inquiries").select("kind, manufacturer, model").in("status", STATUS_ACTIVE),
  ]);
  throwIfDbError(mineError ?? activeError, "top");
  void email;
  const present = new Set<string>();
  for (const r of activeData ?? []) present.add(`${r.kind}:${key(r.manufacturer, r.model)}`);
  const matchedCount = (mineData ?? []).filter((r) => {
    const opposite = r.kind === "BUY" ? "SELL" : "BUY";
    return present.has(`${opposite}:${key(r.manufacturer, r.model)}`);
  }).length;

  const ENTRIES = [
    {
      href: "/sell",
      icon: (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/icon-sell.png" alt="" className="h-12 w-12 object-contain" />
      ),
      color: "text-accent",
      title: t("top_sell_title"),
      lead: t("top_sell_lead"),
      body: t("top_sell_body"),
      accent: "border-accent/40 bg-accent/[0.06] hover:border-accent",
    },
    {
      href: "/buy",
      icon: (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/icon-buy.png" alt="" className="h-12 w-12 object-contain" />
      ),
      color: "text-sky-400",
      title: t("top_buy_title"),
      lead: t("top_buy_lead"),
      body: t("top_buy_body"),
      accent: "border-sky-400/40 bg-sky-400/[0.06] hover:border-sky-400",
    },
    {
      href: "/garage",
      icon: (
        <svg viewBox="0 0 48 48" fill="none" className="h-9 w-9" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M6 22 L24 9 L42 22 V40 H6 Z" />
          <path d="M14 40 V28 H34 V40" />
        </svg>
      ),
      color: "text-amber-300",
      title: t("top_garage_title"),
      lead: t("top_garage_lead"),
      body: t("top_garage_body"),
      accent: "border-amber-300/30 bg-amber-300/[0.04] hover:border-amber-300",
    },
    {
      href: "/cars",
      icon: (
        <svg viewBox="0 0 48 48" fill="none" className="h-9 w-9" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M10 14h28M10 24h28M10 34h18" />
        </svg>
      ),
      color: "text-muted",
      title: t("top_cars_title"),
      lead: t("top_cars_lead"),
      body: t("top_cars_body"),
      accent: "border-border bg-card hover:border-primary",
    },
    {
      href: "/mypage",
      icon: (
        <svg viewBox="0 0 48 48" fill="none" className="h-9 w-9" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="24" cy="18" r="7" />
          <path d="M11 39 Q11 28 24 28 Q37 28 37 39" />
        </svg>
      ),
      color: "text-emerald-400",
      title: t("top_mypage_title"),
      lead: "",
      body: t("top_mypage_body"),
      accent: "border-border bg-card hover:border-primary",
    },
  ];

  return (
    <main className="mx-auto max-w-xl px-6 pt-10 pb-16">
      <div className="mb-4 flex justify-end">
        <LangToggle lang={lang} />
      </div>
      <header className="text-center">
        <MainLogo compact />
        <Hero t={t} compact />
      </header>

      {matchedCount > 0 && (
        <Link
          href="/mypage"
          className="mt-8 flex items-center justify-between rounded-2xl border border-accent/50 bg-accent/10 p-4 hover:border-accent"
        >
          <span>
            <span className="block text-sm font-semibold text-accent">{t("top_match_title")}</span>
            <span className="mt-0.5 block text-xs text-muted">
              {t("top_match_body")}（{matchedCount}）
            </span>
          </span>
          <span className="text-accent">›</span>
        </Link>
      )}

      <section className={`${matchedCount > 0 ? "mt-4" : "mt-9"} space-y-3`}>
        {ENTRIES.map((e) => (
          <Link
            key={e.href}
            href={e.href}
            className={`flex items-center gap-4 rounded-2xl border p-5 transition-colors ${e.accent}`}
          >
            <span className={`shrink-0 ${e.color}`}>{e.icon}</span>
            <span className="min-w-0">
              <span className="block text-lg font-semibold">{e.title}</span>
              {e.lead && <span className="mt-0.5 block text-sm font-medium text-foreground/90">{e.lead}</span>}
              <span className="mt-1 block text-xs leading-relaxed text-muted">{e.body}</span>
            </span>
            <span className="ml-auto text-xl text-muted">›</span>
          </Link>
        ))}
      </section>

      <OperatedBy className="mt-12" />
    </main>
  );
}
