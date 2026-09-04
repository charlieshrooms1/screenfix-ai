import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-teal-deep text-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="mono text-xs tracking-wide uppercase text-copper">ScreenFix · Show me what broke.</p>
        <div className="flex gap-5 text-paper/80">
          <Link href="/privacy" className="hover:text-paper">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-paper">
            Terms
          </Link>
          <Link href="/pricing" className="hover:text-paper">
            Pricing
          </Link>
        </div>
      </div>
    </footer>
  );
}
