import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-xl px-5 py-24 text-center">
        <p className="chip">404</p>
        <h1 className="mt-4 text-4xl">That page is not on the bench.</h1>
        <Link href="/" className="btn btn-primary mt-8">
          Back home
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
