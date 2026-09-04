import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getUserById } from "@/lib/db";
import { maybeResetCycle, remainingCredits } from "@/lib/entitlements";
import { BrandMark } from "@/components/BrandMark";
import { SignOutButton } from "@/components/SignOutButton";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login?next=/app");
  let user = await getUserById(session.id);
  if (!user) redirect("/login");
  user = await maybeResetCycle(user);
  const remaining = remainingCredits(user);

  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-copper/25 bg-paper/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <Link href="/app">
            <BrandMark />
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <span className={`chip ${remaining > 0 ? "chip-teal" : "chip-amber"}`}>
              {remaining} credit{remaining === 1 ? "" : "s"}
              {user.plan !== "free" ? ` · ${user.plan}` : ""}
            </span>
            <Link href="/app/new" className="btn btn-copper py-2 px-4 text-sm">
              New diagnosis
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>
      <div className="mx-auto w-full max-w-6xl flex-1 px-5 py-8">{children}</div>
    </div>
  );
}
