import { ArrowRight, FileText, Send, Settings2 } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-16 px-6 pb-24 pt-24 lg:px-10">
      <section className="grid gap-6 text-center lg:grid-cols-[1.2fr_1fr] lg:gap-12 lg:text-left">
        <div className="flex flex-col gap-6">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-dashed border-primary/40 bg-primary/10 px-4 py-1 text-sm font-medium text-primary">
            Prototype • Internal
          </span>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Invoice extraction workflow your accountants will actually enjoy.
          </h1>
          <p className="text-lg text-muted-foreground lg:max-w-xl">
            Upload purchase invoices, run them through pluggable parsers, review
            confidence-backed results, and export structured accounting data in minutes.
          </p>
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Sign in to continue
              <ArrowRight className="ml-2 size-4" aria-hidden />
            </Link>
            <Link
              href="/settings"
              className="inline-flex items-center justify-center rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-muted-foreground transition hover:border-primary/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Configure parsers
            </Link>
          </div>
        </div>
        <div className="flex items-center justify-center">
          <div className="w-full max-w-xs rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between text-xs uppercase tracking-wide text-muted-foreground">
              <span>Next steps</span>
              <span>10 min setup</span>
            </div>
            <ul className="mt-4 space-y-3 text-left text-sm">
              <li className="flex items-start gap-3 rounded-lg bg-muted/35 p-3">
                <FileText className="mt-0.5 size-4 text-primary" aria-hidden />
                <div>
                  <p className="font-medium text-foreground">Upload invoices</p>
                  <p className="text-muted-foreground">
                    Drag PDF, JPG, or PNG files into the uploader.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3 rounded-lg p-3">
                <Settings2 className="mt-0.5 size-4 text-blue-500" aria-hidden />
                <div>
                  <p className="font-medium text-foreground">Parse with confidence</p>
                  <p className="text-muted-foreground">
                    Select mock, Mindee, Google Doc AI, or AWS Textract.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3 rounded-lg p-3">
                <Send className="mt-0.5 size-4 text-emerald-500" aria-hidden />
                <div>
                  <p className="font-medium text-foreground">Export in JSON</p>
                  <p className="text-muted-foreground">
                    Download or send results straight to downstream systems.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
