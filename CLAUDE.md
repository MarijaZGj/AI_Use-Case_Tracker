# AI Use-Case Tracker

Employees log how they use AI at work; a manager reviews the entries and sees hours saved per week. The app shows how many hours per week AI saves the company, by tool and by department.
Course project, graded pass/fail on the live Netlify URL.

- Plan: `_plan/build-plan.md`
- Design guide: `_plan/design.md` (follow it for all UI)
- Feature specs: `_specs/`
- Setup and usage for readers: `README.md`

## Stack
Vite, React (JavaScript), Tailwind 4, React Router, supabase-js. Vitest and Testing Library.
Supabase for auth, database and file storage, Netlify for hosting. Free tiers only.

## Commands
- `npm install`: install dependencies
- `npm run dev`: run locally (needs `.env`, see `.env.example`)
- `npm test`: run the tests, including live database tests when the `RLS_TEST_*` logins are in `.env`
- `npm run build`: production build into `dist/`

## Folder structure
- `src/pages/`: one file per route
- `src/components/`: reusable UI
- `src/auth/`: session provider and route guards
- `src/lib/`: Supabase client, database calls and pure functions
- `supabase/migrations/`: schema, triggers, RLS policies and the storage bucket
- `supabase/seed.sql`: sample data, exported from the app; safe to run twice
- `tests/`: all tests
- `public/`: static files, including `_redirects`

## Database
Three tables in Supabase. Columns may be added, but these names and types must be kept.

### `departments`
| Column | Type | Rules |
|---|---|---|
| `id` | uuid | Primary key |
| `name` | text | For example Sales, Marketing, Finance, HR, IT |

### `profiles`
| Column | Type | Rules |
|---|---|---|
| `id` | uuid | Primary key, references `auth.users` |
| `full_name` | text | Entered at sign-up |
| `department_id` | uuid | References `departments` |
| `role` | text | `employee` or `manager`, default `employee` |
| `created_at` | timestamptz | Default `now()` |

### `use_cases`
| Column | Type | Rules |
|---|---|---|
| `id` | uuid | Primary key |
| `user_id` | uuid | References `profiles`; the author |
| `title` | text | Required |
| `problem` | text | Required |
| `ai_tool` | text | `ChatGPT`, `Claude`, `Copilot`, `Gemini` or `Other` |
| `department_id` | uuid | References `departments` |
| `hours_saved_per_week` | numeric | 0 or more |
| `status` | text | `Idea`, `Testing`, `In use` or `Rejected`, default `Idea` |
| `manager_comment` | text | Optional, written by the manager |
| `created_at` | timestamptz | Default `now()` |
| `updated_at` | timestamptz | Updated on every change |
| `approved_at` | timestamptz | Added column. Set when `status` first becomes `Testing` or `In use`; never cleared |
| `delete_requested_at` | timestamptz | Added column. Set while an employee's deletion request is waiting |
| `image_path` | text | Added column. Optional screenshot: `author-id/use-case-id/random-name` |

### Implementation choices (not in the course PDF)
- `id` in `departments` and `use_cases` defaults to `gen_random_uuid()`.
- `ai_tool`, `department_id` and `hours_saved_per_week` are also required (`not null`) in `use_cases`.
- Department names are unique and not empty. `title` and `problem` cannot be blank.
- Sign-up does not ask for a department, so `profiles.department_id` may be empty.
- A new use case from an employee is forced to `Idea` with no manager comment.
- On other people's rows, managers can change only `status` and `manager_comment`, decline a deletion request, or delete a row whose deletion was requested.
- The app cannot update `profiles` at all.
- Dashboard calculations are pure functions in `src/lib/dashboardStats.js`, so they can be tested.

## Roles
The app has two roles. Every new sign-up becomes an employee. The manager role is set by hand in the
Supabase dashboard and can never be chosen by the user.

Employee (role), can do: Sign up, log in, create use cases, see, edit and delete only their own use cases, see the
status and manager comment on their own use cases

Manager (role), can do: Everything an employee can do, plus see all use cases, filter them, change their
status, add a comment, and see the dashboard

## Required features
All must work on the live link.

**Authentication**
- Sign up, log in and log out with email and password (Supabase Auth).
- Pages behind login redirect to the login page when logged out.
- The login page shows the demo manager's email and password.

**Employee: My use cases**
- Own use cases only, newest first, showing title, AI tool, hours saved per week and status.
- Create form: title (required), problem it solves (required, multi-line), AI tool (dropdown), department (dropdown loaded from the database), hours saved per week (number, 0 or more).
- The form limits the title to 200 characters, the problem to 2500 and hours to 168.
- Edit and delete own use cases.
- Attach, replace or remove one screenshot (optional). The author sees it in My use cases, a manager in Review.
- Editing the content of an `In use` use case returns it to `Testing` for re-approval.
- A use case that was ever `Testing` or `In use` cannot be deleted directly: the employee requests deletion and a manager confirms or declines.
- New use cases start as Idea. Status and manager comment are visible but read-only.

**Manager: Review**
- All use cases from all employees, with the author's name.
- Filters by status and by department.
- Change status; add or edit a short manager comment (500 characters at most).
- Confirm or decline deletion requests.

**Manager: Dashboard**
- Total hours saved per week, counting only In use.
- Number of use cases per status.
- Hours saved per week by department (In use only).
- Most used AI tools (all use cases), with hours saved per tool (In use only).
- Charts are optional; cards or a simple table are enough.

**Other**
- At least 10 sample use cases across at least 3 departments.
- Footer link to the GitHub repository: https://github.com/MarijaZGj/AI_Use-Case_Tracker

## Security
- Rules live in the database (RLS, triggers, functions), not the frontend. Hiding a button is not security.
- RLS is on for every table.
- Employees read, create, edit and delete only their own use cases. Deleting one that was ever `Testing` or `In use` needs a manager.
- Employees can never change `status` or `manager_comment`, even on their own rows. RLS works per row, not per column, so this needs a trigger or database function. Explain the options to the user before writing it.
- Managers read all use cases and update `status` and `manager_comment`.
- Users cannot change their own role. New profiles always get `employee`.
- All logged-in users can read departments.
- Only the anon (publishable) key goes in the frontend. The service_role key never goes in code, the repo or Netlify.
- Never commit `.env`.
- Screenshots are in the private `screenshots` bucket (PNG, JPEG or WebP, 2 MB at most). The author and managers view them; only the author uploads; a file a use case points to cannot be deleted or overwritten.
- Changing the screenshot counts as editing the content.
- Test every rule. As an employee, reading another employee's use case and changing your own status must both fail.

## Database changes
- Schema, triggers and RLS policies are saved in `supabase/migrations/`, so the database can be rebuilt from the code.
- Changes go in a new migration file; never edit one that has been run.

## Definition of done
Submit the live Netlify URL. Graded 1 if the app works, 0 if not. Check in a private window:
- [ ] Opens over https; login page loads without errors
- [ ] New user can sign up, log in and log out
- [ ] Employee creates a use case; it appears in My use cases as Idea
- [ ] Employee can edit and delete it
- [ ] Employee sees no other users' use cases
- [ ] Demo manager sees all use cases, including the new user's
- [ ] Manager can filter by status and department, change a status, add a comment
- [ ] Employee sees the new status and comment
- [ ] Dashboard numbers match the data
- [ ] Refreshing any page gives no 404
- [ ] Footer links to the GitHub repository

## Stretch goals (optional, last)
Only if there is time, and only after every check above passes. See Phase 7 in `_plan/build-plan.md`.
1. Auto-categorization with a Supabase Edge Function.
2. One screenshot attachment per use case. (Built.)

## Workflow
- Every feature starts with `/spec`, which creates `claude/feature/<slug>` and `_specs/<slug>.md`.
- Then: review the spec, plan, implement with tests, `npm test`, `npm run build`, pull request, merge.
- `main` must always be deployable. No direct feature commits to `main`.
- Commit often, with messages that say what changed.
- Update this file when the project changes.
- `/spec` needs a clean working tree, so commit first.
- Commit `.env.example` with variable names and no values.

## Custom skill (required by the course)
- At least one skill in `.claude/skills/<skill-name>/SKILL.md`, for a task repeated in this project.
- Ours is `new-dashboard-card`: add a calculation function, its test and a dashboard card.
- Written before the dashboard feature and used for its four cards.
- There is also a `dev` skill that starts the local server.

## Hosting and settings
- Netlify is connected to the GitHub repository, so every merge into `main` deploys automatically.
- Netlify environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
- `public/_redirects` must contain `/* /index.html 200`, or refreshing a page gives a 404.
- Supabase: email confirmation off; Site URL set to the Netlify URL.
- Free Supabase projects pause after about a week without activity. Keep it active until graded.
- The demo manager's password is shown publicly, so it must not be used anywhere else.
