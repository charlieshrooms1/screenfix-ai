import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { getSession } from "@/lib/auth";

export async function SiteHeader() {
  const session = await getSession();
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
        <Link href="/" className="text-[15px]">
          <BrandMark />
        </Link>
        <nav className="flex items-center gap-5 text-sm text-ink-soft">
          <Link href="/pricing" className="hidden sm:inline hover:text-ink">
            Pricing
          </Link>
          <Link href="/examples/windows-installer-failed" className="hidden sm:inline hover:text-ink">
            Examples
          </Link>
          <Link href="/embed" className="hidden md:inline hover:text-ink">
            Embed
          </Link>
          {session ? (
            <Link href="/app" className="btn btn-primary py-2 px-4 text-sm">
              Dashboard
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="hover:text-ink">
                Sign in
              </Link>
              <Link href="/signup" className="btn btn-primary py-2 px-4 text-sm">
                Get started
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
