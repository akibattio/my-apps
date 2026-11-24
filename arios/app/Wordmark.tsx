import Link from "next/link";

// ヘッダー用の横型ロゴ（シンボル＋LIFE LINE GARAGE）。クリックでトップ（/）へ戻る。
// ブランド方針: LIFE LINE GARAGE が主役。ARIOS はトップのフッターに「Operated by ARIOS」と小さく出すだけ。
// 白（クリーム）とゴールドが基本。スマホでは全体を少し小さくして、文字がつぶれないようにする。
export default function Wordmark({
  align = "center",
}: {
  align?: "center" | "left";
}) {
  const justify = align === "center" ? "justify-center" : "justify-start";
  return (
    <Link
      href="/"
      aria-label="LIFE LINE GARAGE — トップへ戻る"
      className={`inline-flex ${justify} items-center gap-2.5 sm:gap-3`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo-llg-symbol.png"
        alt=""
        aria-hidden
        className="h-8 w-auto sm:h-10"
      />
      <span
        className="flex flex-col items-stretch text-left leading-none text-[#f4f0e6]"
        style={{ fontFamily: "var(--font-logo), system-ui, sans-serif" }}
      >
        <span className="text-[17px] font-bold tracking-[0.18em] sm:text-[20px]">LIFE LINE</span>
        <span className="mt-1 flex items-center gap-1.5">
          <span className="h-px flex-1 bg-accent" />
          <span className="text-[9px] font-semibold tracking-[0.42em] sm:text-[10.5px]">
            GARAGE
          </span>
          <span className="h-px flex-1 bg-accent" />
        </span>
      </span>
    </Link>
  );
}

// トップページ用のメインロゴ（縦型・ダークチャコールの背景の上に置く）。
export function MainLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="LIFE LINE GARAGE — トップへ戻る"
      className={`block rounded-3xl border border-white/5 bg-charcoal ${
        compact ? "px-5 py-6 sm:px-8 sm:py-7" : "px-5 py-8 sm:px-8 sm:py-10"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo-llg.png"
        alt="LIFE LINE GARAGE"
        className="mx-auto h-auto w-full max-w-[340px]"
      />
    </Link>
  );
}
