@AGENTS.md

# Oasium Wellness

Portfolio website and booking platform for a fictional Singapore wellness studio. The website itself
presents the studio as real: no "demo" or "fictional" wording in the interface, but never a false statement about
payments, emails or personal data. Setup and commands are in
[README.md](README.md), the scope and design rules in
[docs/oasium-wellness-claude-code-prompt.md](docs/oasium-wellness-claude-code-prompt.md), the database in
[docs/database.md](docs/database.md).

## Changes go through pull requests

Never commit on `main` or push to it, even for a one-line fix.

1. Start from an up-to-date `main`: `git switch main && git pull`, then `git switch -c <type>/<subject>`
   (`feat/`, `fix/`, `docs/`, `chore/`).
2. Commit there, push the branch and open the pull request with `gh pr create`. Say what changes, why, and what was
   and was not tested.
3. Stop there. The owner merges, unless they ask you to.

The `pre-push` hook in `.githooks` refuses pushes to `main`; `pnpm install` turns it on. Do not bypass it with
`--no-verify`.

## Checks before a pull request

- Always: `pnpm lint`, `pnpm typecheck`, `pnpm test`.
- `pnpm build` when pages, data loading or configuration change. It reads the hosted database.
- `pnpm test:e2e` and `pnpm check:concurrency` write to the hosted demo, then **reset it**, which erases everything
  entered by hand. Look for such entries first (`customers` where `is_demo` is false) and ask before losing them.

## Database

- There is one hosted Supabase project and no local stack. `pnpm test` uses an embedded PostgreSQL instead.
- Never edit a migration that has been applied: add a new file in `supabase/migrations`.
- Always name the project: `supabase db push --remote=<ref> --dry-run`, then without `--dry-run`. `<ref>` is the first
  part of `SUPABASE_URL`. The CLI's saved link may point to another project.
- A migration changes the shared database before its pull request is merged. Keep it compatible with the code on
  `main`, and say in the pull request whether it has been applied.
- Demo data lives in the `seed_demo()` function, not in `seed.sql`. Changes show after the next reset.

## Rules to keep

- Booking rules (capacity, conflicts, qualifications, opening hours) belong in PostgreSQL functions and triggers, not
  only in TypeScript.
- Only the server reads the database, with the secret key. RLS is on without policies: new tables need it too, and
  public roles get no privileges.
- The admin has no login, on purpose. It must read visitor names, emails and notes only through the views that mask
  them.
- Every public write is validated with Zod and rate-limited with `allowWrite`.
- Times are stored as instants and shown in `Asia/Singapore`. Use the helpers in `src/lib/format.ts`.
- Prices are integer cents, in US dollars. Payments are simulated.
- IDs change at every reset: cached code and public links to the catalogue use slugs.
- After an admin change that affects the public catalogue, call `updateTag(CATALOGUE_TAG)`; otherwise `refresh()`.
- Next.js keeps visited pages mounted but hidden: reset client state on cleanup, and use role queries in Playwright.

## Code layout

- `src/features/<domain>`: schemas, queries and server actions.
- `src/components`: interface, by area. `src/app`: routes, kept thin.
- `src/lib/photos.ts`: photo library. `src/components/public/portrait.tsx`: team portraits, by slug.
- `tests/db` for database rules, `tests/e2e` for browser journeys.

The website is written in English; answer the owner in the language they use. Never commit `.env.local` or a secret.
