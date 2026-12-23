# Oasium Wellness

Website and booking platform for a fictional wellness studio in Singapore. Portfolio project: no account, no real
payment, and an admin demo open to everyone. The full scope is in
[docs/oasium-wellness-claude-code-prompt.md](docs/oasium-wellness-claude-code-prompt.md).

**Status:** V1 works on real data: public website, guest booking (search, class calendar, checkout), retreat requests
and the full admin (bookings, calendar, activities, staff, customers, retreats, settings). Not deployed yet.

## Setup

Requires Node 22+, pnpm, the Supabase CLI and a hosted Supabase project. Docker is not needed.

1. Install: `pnpm install`
2. Copy `.env.example` to `.env.local` and fill it in.
3. Connect the CLI: `supabase login`. The project ref is the first part of `SUPABASE_URL`.
4. Create the tables and demo data: `supabase db push --remote=<ref> --include-seed`. Name the project explicitly: without `--remote` the CLI targets a local stack, and a saved link can point to another project.
5. Start: `pnpm dev`, then open http://localhost:3000/admin to check the connection.

## Commands

| Command                                     | Purpose                                                                                       |
| ------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `pnpm dev`                                  | Development server                                                                            |
| `pnpm test`                                 | Tests. Database tests use an embedded PostgreSQL, never the hosted project                    |
| `pnpm test:e2e`                             | Browser tests of the built app (`pnpm build` first). Books on the hosted demo, then resets it |
| `pnpm check:concurrency`                    | Simultaneous bookings on the hosted demo, then a full demo reset                              |
| `pnpm lint`, `pnpm typecheck`, `pnpm build` | Checks                                                                                        |
| `pnpm format`                               | Formatting                                                                                    |

## Contributing

`main` only changes through pull requests. `pnpm install` turns on a Git hook that refuses direct pushes. See
[CLAUDE.md](CLAUDE.md) for the workflow and the project rules.

## How it works

- **Building needs the database:** catalogue pages are prerendered, so the Supabase variables must be set.
- **Database access is server only.** RLS is enabled without policies and public roles have no privileges.
- **Booking rules live in PostgreSQL** (`supabase/migrations`): capacity, qualifications and staff conflicts hold
  whatever the caller.
- **The admin is open to everyone, on purpose.** Names, emails and notes typed by visitors are masked by the
  database views it reads, so no page and no search can reveal them. Writes are rate-limited.
- **The demo resets every night** at 02:00 Singapore time (18:00 UTC) through `/api/cron/reset-demo`.

Database diagram: see [docs/database.md](docs/database.md) (in French).

Photographs: see [docs/photo-credits.md](docs/photo-credits.md).
