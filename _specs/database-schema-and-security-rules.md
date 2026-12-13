# Spec for Database Schema And Security Rules

branch: claude/feature/database-schema-and-security-rules

## Summary
Create the database that every later feature depends on: the `departments`, `profiles` and `use_cases` tables, the automatic creation of a profile at sign-up, and the security rules that decide who can read and change what. The rules are enforced by the database itself, so they hold even if someone skips the app and calls the database from the browser console. The full setup is saved in `supabase/migrations/` so the database can be rebuilt from the code. This feature has no user interface.

## Functional Requirements

**Tables**
- The three tables have the column names, types, references, allowed values and defaults listed in the Database section of `CLAUDE.md`, including its implementation choices.
- `updated_at` on a use case changes every time the row changes.
- The departments Sales, Marketing, Finance, HR and IT exist after setup.

**Profiles**
- Every new sign-up automatically gets a profile with the full name entered at sign-up and the role `employee`.
- A role sent along with the sign-up request is ignored.
- The manager role can only be set by hand in the Supabase dashboard.
- The app cannot create, change or delete profiles.

**Who can do what**
- Row Level Security is on for all three tables.
- Logged-out visitors can read and change nothing.
- All logged-in users can read departments, and nobody can change them from the app.
- Employees can read only their own profile. Managers can read all profiles, so that author names can be shown.
- Employees can create, read, edit and delete only their own use cases, and cannot create one in someone else's name.
- Managers can read all use cases.
- On other people's use cases, managers can change only `status` and `manager_comment`, and cannot delete them.

**Protected fields**
- A use case created by an employee always starts as `Idea` with no manager comment, whatever the request contains.
- Employees cannot change `status` or `manager_comment`, even on their own use cases. The attempt is rejected with an error.
- Nobody using the app can change who the author of a use case is or when it was created.
- Changes made by the project owner in the Supabase dashboard or SQL editor are not restricted, so sample data can have any status.

**Approval and deletion**
- A use case counts as approved once its status has been `In use`, however that status was set. It stays approved from then on.
- When an employee changes the content of their own `In use` use case (title, problem, tool, department or hours), its status goes back to `Testing` until a manager approves it again. The manager comment is kept. Saving without changes does nothing.
- An employee can delete their own use case straight away only if it was never approved.
- For an approved use case the employee can only request deletion, and can withdraw the request. A manager confirms it (the use case is deleted) or declines it (the request is cleared).
- A use case waiting for deletion still counts on the dashboard until the manager confirms.
- A manager's edits and deletions of their own use cases need no approval.
- These rules go beyond the course PDF, which lets employees edit and delete their own use cases without approval. New use cases are unaffected.

## Possible Edge Cases
- An employee creates a use case with status `In use` directly from the browser console.
- An employee changes a harmless field and `status` in the same request: the whole change must be rejected.
- An employee saves an edit form that sends the unchanged `status` and `manager_comment` back: this must succeed.
- An employee tries to move their use case to another user.
- An employee tries to set their own role to `manager`, through sign-up or afterwards.
- A title or problem that contains only spaces, negative hours, or a tool or status outside the list.
- A sign-up with no full name.
- An account created before this setup has no profile.
- A manager editing their own use case is both author and manager.
- An employee edits an approved use case (now `Testing`) and then tries to delete it directly.
- An employee tries to clear the approval mark, or to delete an approved use case from the browser console.

## Acceptance Criteria
- The migration runs in the Supabase SQL editor on the empty project without errors.
- All three tables exist with the agreed columns, and Row Level Security is shown as enabled for each.
- Signing up a new user creates a profile with role `employee`.
- As an employee, reading another employee's use case returns nothing.
- As an employee, changing your own `status` or `manager_comment` fails.
- As an employee, changing your own role fails.
- A manager can read every use case and change its status and comment, but not its title.
- Logged-out requests return no data.
- Editing the content of an `In use` use case as its employee author returns it to `Testing`.
- An employee cannot delete an approved use case but can request it; a manager can then confirm or decline.
- Invalid values are rejected.
- No `service_role` or secret key appears in the repository.

## Open Questions
None. Decisions taken:
- `status` and `manager_comment` are protected by a database trigger.
- An edited `In use` use case goes back to `Testing`.
- A use case that was ever approved needs a manager's confirmation to be deleted.
- Deleting a user deletes their use cases.
- Deleting a department that is in use is blocked.
- The manager comment is limited to 500 characters.

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature and create meaningful tests for the following cases, without going too heavy:
- The tests run against the real Supabase project using only the publishable key and two throwaway employee accounts. Their login details stay in the local `.env` file and are never committed.
- The tests are skipped, with a clear message, when those login details are not available.
- An employee cannot read, change or delete another employee's use case.
- An employee cannot set or change `status` or `manager_comment`, on creation or later.
- An employee can create, edit and delete their own use case.
- An employee cannot change their own role.
- A logged-out visitor cannot read departments or use cases.
- An employee can request and withdraw deletion, but cannot mark a use case as approved or clear that mark.
- Manager permissions, re-approval and confirmed deletion are checked by hand, with the demo manager account, once it exists.
