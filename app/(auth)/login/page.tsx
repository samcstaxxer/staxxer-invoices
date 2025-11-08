import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Access the Staxxer invoice extraction workspace.",
};

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center gap-8 px-6 py-16">
      <header className="space-y-2 text-center">
        <p className="text-xs font-medium uppercase tracking-wide text-primary/80">
          Staxxer Internal Prototype
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Sign in to continue</h1>
        <p className="text-sm text-muted-foreground">
          Upload, parse, and review invoices in one streamlined workspace.
        </p>
      </header>
      <Suspense
        fallback={<div className="rounded-xl border border-border p-6">Loading…</div>}
      >
        <LoginForm />
      </Suspense>
      <footer className="text-center text-xs text-muted-foreground">
        <span className="mr-1 text-muted-foreground/80">Need an account?</span>
        <Link
          href="mailto:engineering@staxxer.com?subject=Invoice%20Prototype%20Access"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Contact engineering
        </Link>
      </footer>
    </div>
  );
}
