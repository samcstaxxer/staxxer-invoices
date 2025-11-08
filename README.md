## Staxxer Invoice Extraction Prototype

A Next.js 14 prototype that lets accountants upload purchase invoices, normalise them via a pluggable parser layer, review corrections with confidence scores, and export structured bookkeeping data. The stack emphasises clear separation of concerns (API, parsing adapters, UI) and local developer ergonomics (Prisma + SQLite, mock parser, MinIO-compatible storage helper).

### Key features

- Drag & drop upload (PDF/JPG/PNG) with immediate parsing queue.
- Parser abstraction with a deterministic mock adapter (fixtures) and hooks for Mindee, Google Doc AI, or AWS Textract.
- Review workspace with keyboard shortcuts, supplier matching, confidence badges, audit trail, and export JSON preview/copy.
- Supplier catalog & settings pages to maintain metadata and switch parser providers.
- Audit log for parse/save/export actions.

---

## Getting started

1. **Install dependencies**

   ```bash
   pnpm install
   ```

2. **Environment variables**

   Copy `.env.example` to `.env` and adjust as needed. The defaults work for local development with SQLite and the mock parser. For S3-compatible uploads set the `UPLOAD_S3_*` values (MinIO works great).

   ```bash
   cp .env.example .env
   ```

3. **Generate Prisma client & seed data**

   ```bash
   pnpm db:push
   pnpm db:seed
   ```

   The seed creates:

   - Login: `accountant@staxxer.local`
   - Password: `staxxer123`
   - Three reference suppliers & mock parser configuration.

4. **Run the dev server**

   ```bash
   pnpm dev
   ```

   Visit [http://localhost:3000](http://localhost:3000) and sign in with the seeded credentials.

---

## Available scripts

| Script            | Description                                               |
| ----------------- | --------------------------------------------------------- |
| `pnpm dev`        | Run Next.js in development mode.                          |
| `pnpm build`      | Production build.                                         |
| `pnpm start`      | Serve the production build.                               |
| `pnpm lint`       | ESLint (max warnings = 0).                                |
| `pnpm format`     | Check formatting with Prettier.                           |
| `pnpm format:fix` | Fix formatting.                                           |
| `pnpm type-check` | TypeScript type checking.                                 |
| `pnpm test`       | Vitest unit suite (JSDOM).                                |
| `pnpm e2e`        | Playwright end-to-end flow (requires `pnpm dev` running). |
| `pnpm db:*`       | Prisma helpers (`generate`, `push`, `migrate`, `seed`).   |

---

## Storage notes

The storage helper writes to S3-compatible buckets. If the upload fails (e.g. MinIO not running) it gracefully falls back to a local filesystem cache at `.data/uploads` and serves files via `/api/files/:key`. For production point `UPLOAD_S3_ENDPOINT` to your object storage and ensure credentials are configured.

---

## Testing

- **Unit tests** (parser fixtures, validation, supplier matching):

  ```bash
  pnpm test
  ```

- **End-to-end run-through** (login → upload → parse → review → export):

  ```bash
  pnpm dev   # in one terminal
  pnpm e2e   # in another terminal
  ```

Playwright uses the fixture at `tests/fixtures/bol_nl_simple.pdf` to validate the full happy path.

---

## CI/CD

Two GitHub Actions workflows are included:

- `.github/workflows/ci.yml` — install, lint, test, and build on pushes/PRs.
- `.github/workflows/deploy.yml` — example Fly.io deployment invocation (runs after successful CI).

Populate repository secrets (e.g. `FLY_API_TOKEN`, `NEXTAUTH_SECRET`, storage credentials) before enabling deploys.

---

## Project structure highlights

- `app/` — Next.js App Router routes grouped into auth + protected segments.
- `src/lib/` — shared utilities (parser abstraction, env validation, supplier matching, validation schemas).
- `src/server/` — Prisma client, storage helper, audit logging utilities.
- `app/api/` — RESTful route handlers for uploads, parsing, invoices, suppliers, and settings.
- `tests/` — Vitest unit tests & Playwright scenarios with fixtures.

Enjoy! ✨
