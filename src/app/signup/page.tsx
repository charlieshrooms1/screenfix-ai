import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AuthForm } from "@/components/AuthForm";

export const metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <>
      <SiteHeader />
      <main className="hero-wash px-5 py-16">
        <Suspense>
          <AuthForm mode="signup" />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
