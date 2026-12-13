# AI Use-Case Tracker: build plan

## Context
The course assignment is a web app where employees log how they use AI at work and a manager reviews the entries and sees hours saved. It is pass/fail: the live Netlify URL must pass all 11 checks in the project spec PDF. Each feature is built spec-first with the `/spec` command in `.claude/commands/spec.md`.

**On approval:** save this plan as `_plan/build-plan.md` ("a_plan folder" read as `_plan`, matching `_specs`). Building starts when you say so.

**Current state:** the folder holds only the PDF, `.claude/commands/spec.md` and `_specs/template.md`. No Git repo yet. Node 26, npm 11 and Git are installed. The GitHub CLI is not, so pull requests are opened on github.com.

## Decisions
| Topic | Choice |
|---|---|
| Stack | Vite, React (JavaScript), Tailwind, supabase-js, React Router |
| Tests | Vitest and Testing Library, in `tests/` (required by the spec template) |
| Protecting `status` and `manager_comment` | Database trigger (options are explained to you before it is written, as the PDF asks) |
| Sign-up fields | Full name, email, password. No department, because logged-out visitors may not read departments |
| Dashboard | Hours totals and hours by department count only **In use**. Tool usage and status counts include all entries |
| Custom skill | `new-dashboard-card` |
| Approval changes (your addition) | An edited **In use** entry goes back to **Testing**. Deleting a once-approved entry needs manager confirmation. Database in Phase 1, employee screens in Phase 3, manager screens in Phase 4 |
| Stretch goals | Optional last phase (7), only if there is time. They don't affect the grade |

## Design direction
Inspired by your screenshots: warm, rounded, colourful and calm. The app gets its own name ("AI Use-Case Tracker"), logo, wording and layouts. No Taskly branding, text or photos.

**Colours** (estimated from the screenshots)
| Use | Colour |
|---|---|
| Page background / card background | `#F8F5F2` / `#FFFFFF` |
| Text, primary buttons, footer | `#130B0C` |
| Purple: active nav, status **Idea** | `#9886FE` |
| Yellow: highlights, status **Testing** | `#FFD970` |
| Lime: chart bars, status **In use** | `#C9FF85` |
| Pink: status **Rejected** | `#D987FF` |
| Cyan: progress bars | `#7DE2FF` |

**Type** (free Google fonts that look close): Bricolage Grotesque for headings, Figtree for body, Instrument Serif italic for one circled accent word, DM Mono for small labels.

**Shapes:** large rounded corners, beige panels with white inner cards, pill buttons and tabs, a slightly tilted sticker label above page titles, solid-colour icon tiles, hairline borders instead of heavy shadows.

**Screen by screen**
| Screen | Treatment |
|---|---|
| Navigation | Floating white rounded bar, purple pill on the current page, dark log-out button |
| Login and sign-up | Big headline with the circled italic word beside a white form card. Demo manager login in a yellow box |
| My use cases | Greeting with date, "New use case" pill with a dark plus circle, cards with tool tag, hours and status pill |
| Create / edit form | White card inside a beige panel, rounded inputs, dark submit button |
| Manager review | Pill filters for status and department, cards with an author-initial circle, manager comment as a chat bubble |
| Dashboard | Dark card with the total hours in large lime figures, half-ring for status counts, rounded lime bars by department, tool ranking with cyan bars |
| Footer | Dark, with the GitHub link and a large purple app name |

**Rules:** works on phone and desktop; dark text on every bright colour so it stays readable; status is always written as text, not colour alone; numbers are printed next to every chart. Charts are plain CSS/SVG, with no chart library.

The full guide is saved as `_plan/design.md`, and `CLAUDE.md` tells every feature to follow it. Your screenshots are not committed to the public repo.

## The spec cycle (used for every feature)
1. Switch to `main`, pull, and check the working tree is clean (`/spec` aborts otherwise, untracked files included).
2. Run `/spec <idea>`. It creates branch `claude/feature/<slug>` and `_specs/<slug>.md`.
3. You review the spec and answer its Open Questions. Commit the spec.
4. Plan mode: plan the implementation from the spec. You approve it.
5. Implement, with tests in `tests/`. Commit often.
6. Run `npm test` and `npm run build`, then try the feature locally.
7. Push, open a pull request, merge into `main`.
8. Check the feature on the live Netlify site, against the spec's Acceptance Criteria.

## Steps
**[You]** = done by you in a browser. **[Claude]** = done by me.

### Phase 0: setup
1. **[You]** Create a Supabase project. In Authentication settings, turn off email confirmation. Note the project URL and anon (publishable) key.
2. **[You]** Create an empty **public** GitHub repository (the grader follows the footer link). Create a Netlify account.
3. **[Claude]** `git init`, then write:
   - `.gitignore` (`.env`, `node_modules`, `dist`, `.claude/settings.local.json`, the course PDF)
   - `.env.example` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, no values
   - the Vite scaffold with Tailwind and Vitest
   - `public/_redirects` containing `/* /index.html 200`
   - `.nvmrc` so Netlify uses a supported Node version
4. **[Claude, with you]** Write `_plan/design.md` and `CLAUDE.md`: stack, folder structure, table names, run commands, rules (security lives in the database, never use the service_role key, spec cycle, one branch per feature, follow the design guide). Set the colours and fonts up in Tailwind.
5. **[Claude]** Fix the output path in `spec.md` (it reports `specs/`, the folder is `_specs/`). Commit everything, including `_plan/` and `_specs/`, and push `main`.
6. **[You]** Create `.env` with your two values. Connect Netlify to the repo (build `npm run build`, publish `dist`), add the two variables, deploy.
7. **[You]** Set the Netlify URL as the Site URL in Supabase Authentication.

### Phase 1: `/spec database schema and security rules`
- Migration in `supabase/migrations/`:
  - Tables `departments`, `profiles`, `use_cases` with the PDF's column names and check constraints (tool list, status list, hours ≥ 0, non-empty title and problem)
  - Seed rows for the departments
  - Explicit grants to `authenticated`
  - Sign-up trigger that creates a profile with role always `employee`
  - `is_manager()` helper, to avoid recursive policies
  - RLS on all three tables. Employees reach only their own use cases. Managers read all. Nobody can update `profiles` from the app
  - Guard trigger: employees' new rows are forced to `Idea` with no comment, and they cannot change either field. Managers can change only those two on other people's rows. `updated_at` is set on every change
- **[You]** Run the SQL in the Supabase SQL editor.
- `tests/rls.test.js` signs in as two real test employees and checks that reading the other's use case and changing one's own status both fail.

### Phase 2: `/spec auth`
Includes the demo manager login on the login page and the GitHub footer link (moved here from Phases 4 and 6). Sign-up, login, logout, protected routes, manager-only routes, shared layout and navigation, and the reusable design pieces (button, card, input, status pill). Merge and confirm the live site right away, including a page refresh.

### Phase 3: `/spec use case form`
My use cases: newest first (title, tool, hours, status), create, edit, delete with confirmation, department dropdown from the database, read-only status and manager comment.

### Phase 4: `/spec manager review`
- **[You]** First sign up the demo manager in the app, then set `role = manager` in the Supabase Table Editor. Use a password you use nowhere else.
- Review list with author names, filters by status and department, status change, comment.
- Show the demo manager's email and password on the login page.

### Phase 5: `/spec dashboard`
- First write and commit `.claude/skills/new-dashboard-card/SKILL.md`: add a pure calculation function, its test, and a card.
- Then use that skill to build the four numbers: total hours, count per status, hours by department, most used tools.
- Calculations go in `src/lib/dashboardStats.js` so they are easy to test.

### Phase 6: `/spec sample data and footer link`
- **[You]** Sign up 2–3 sample employees in the app.
- `supabase/seed.sql`: at least 10 use cases across at least 3 departments, several of them **In use**. **[You]** run it in the SQL editor.
- Footer link to the GitHub repository on every page, including login.
- Update `CLAUDE.md` and add a short `README.md`.

### Phase 7 (optional): stretch goals
Start only if there is time and all 11 checks below already pass on the live site. Each goal is its own spec cycle and pull request, so it can be left unmerged if it isn't ready.

**7a. `/spec auto categorization`**
- New migration: `category` column on `use_cases` (Writing, Analysis, Customer support, Coding, Research, Automation, Other).
- Edge Function `supabase/functions/categorize-use-case/` receives title and problem, calls an LLM API (Claude or OpenAI) and returns one category.
- Called after a use case is created; the result is saved in `category`. Creating still works if the call fails.
- **[You]** Get an LLM API key. API calls are usually billed separately from a chat subscription, so this part may not be free. Store it with `supabase secrets set`, never in the frontend or repo.
- Deploy with `supabase functions deploy` (CLI run through `npx`).
- Dashboard shows the number of use cases per category (use the `new-dashboard-card` skill).

**7b. `/spec screenshot attachment`**
- Employees attach one image to a use case.
- Private Supabase Storage bucket, with policies so only the author and managers can view it.
- New migration for the image path column and the storage policies.

After merging either one, run the 11 checks again.

## Files to be created
- `CLAUDE.md`, `.claude/skills/new-dashboard-card/SKILL.md`
- `_plan/build-plan.md`, `_specs/<slug>.md` (one per feature)
- `src/lib/`, `src/auth/`, `src/pages/`, `src/components/`
- `supabase/migrations/*.sql`, `supabase/seed.sql`
- `tests/`, `public/_redirects`, `.env.example`, `.gitignore`

## Verification before you submit
Run on the live URL in a private window:
- [ ] Opens over https and the login page loads without errors
- [ ] A new user can sign up, log in and log out
- [ ] A new use case appears in My use cases with status Idea
- [ ] The employee can edit and delete it
- [ ] The employee sees no one else's use cases
- [ ] The demo manager sees all use cases, including the new user's
- [ ] The manager can filter by status and department, change a status and add a comment
- [ ] The employee sees the new status and comment
- [ ] Dashboard numbers match the data
- [ ] Refreshing any page gives no 404
- [ ] The footer links to the GitHub repository

Also check: no `.env` or service_role key in the repo, and RLS tests pass. Keep the Supabase project active until graded (free projects pause after about a week idle). Then submit the Netlify URL.
