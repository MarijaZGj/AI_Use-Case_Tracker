# AI Use-Case Tracker

Employees log how they use AI at work; a manager reviews the entries and sees hours saved per week.
Course project, graded pass/fail on the live Netlify URL.

- Plan: `_plan/build-plan.md`
- Design guide: `_plan/design.md` (follow it for all UI)
- Feature specs: `_specs/`

## Stack
Vite, React (JavaScript), Tailwind 4, React Router, supabase-js. Vitest and Testing Library.
Supabase for auth and database, Netlify for hosting. Free tiers only.

## Commands
- `npm install`: install dependencies
- `npm run dev`: run locally (needs `.env`, see `.env.example`)
- `npm test`: run the tests
- `npm run build`: production build into `dist/`

## Folder structure
- `src/pages/`: one file per route
- `src/components/`: reusable UI
- `src/auth/`: session provider and route guards
- `src/lib/`: Supabase client and pure functions
- `supabase/migrations/`: schema, triggers and RLS policies
- `supabase/seed.sql`: sample data
- `tests/`: all tests
- `public/`: static files, including `_redirects`

## Database
Three tables. Keep these names.
- `departments`: id, name
- `profiles`: id, full_name, department_id, role (`employee` | `manager`), created_at
- `use_cases`: id, user_id, title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment, created_at, updated_at

`ai_tool`: ChatGPT, Claude, Copilot, Gemini, Other.
`status`: Idea (default), Testing, In use, Rejected.

## Rules
- Security lives in the database (RLS and triggers). Hiding a button is not security.
- RLS is on for every table.
- Only the anon (publishable) key goes in the frontend. The service_role key never goes in code, the repo or Netlify.
- Never commit `.env`.
- Sign-ups are always `employee`. The manager role is set by hand in the Supabase dashboard.
- Employees can never change `status` or `manager_comment`.
- Before writing the guard trigger, explain the options to the user.
- Schema changes go in a new file in `supabase/migrations/`; never edit one that has been run.

## Workflow
- Every feature starts with `/spec`, which creates `claude/feature/<slug>` and `_specs/<slug>.md`.
- Then: review the spec, plan, implement with tests, `npm test`, `npm run build`, pull request, merge.
- `main` must always be deployable. No direct feature commits to `main`.
- Commit often, with messages that say what changed.
- Update this file when the project changes.
