# AI Use-Case Tracker

Employees log how they use AI at work; a manager reviews the entries. The app shows how many hours per week AI saves the company, by tool and by department. Course project (AI Implementers Academy).

**Live:** https://ai-use-case-tracker-ok06.netlify.app/

The login page shows the demo manager's account. New sign-ups are employees.

## What it does

| Role | Can do |
|---|---|
| Employee | Sign up, log in, and create, see, edit and delete their own use cases |
| Manager | Everything an employee can, plus review all use cases, filter them, change status, comment, and see the dashboard |

- An employee can attach one screenshot to a use case. It is stored privately: only the author and managers can view it.
- A new use case starts as `Idea`. Only a manager changes the status.
- Once an entry has been `Testing` or `In use`, deleting it needs a manager's confirmation.
- Editing an `In use` entry sends it back to `Testing`.

These rules are enforced in the database (Row Level Security and triggers), not only in the screens.

## Built with

React, Vite, Tailwind CSS, React Router, Supabase (Auth, Postgres and Storage), Netlify. Tests use Vitest and Testing Library.

## Run it locally

1. `npm install`
2. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the publishable key, never the service_role key).
3. `npm run dev`

## Set up a new database

1. Create a Supabase project and turn email confirmation off.
2. In the SQL editor, run the files in `supabase/migrations/` in name order.
3. Sign up in the app. To make a manager, set `role` to `manager` for that row in the `profiles` table.
4. Optional: run `supabase/seed.sql` for the sample data.

The demo account shown on the login page is set in `src/lib/demoAccount.js`.

## Tests

`npm test` runs the tests. The security tests in `tests/rls.test.js` run against the real database when the `RLS_TEST_*` logins (two employees and one manager) are in `.env`; otherwise they are skipped.

## Deployment

Netlify builds from the `main` branch, with the two `VITE_` variables set in the site's environment variables.

## Project notes

- Project rules: `CLAUDE.md`
- Build plan and design guide: `_plan/`
- Feature specs: `_specs/`
- Claude Code command and skills: `.claude/`
