# Spec for Use Case Form

branch: claude/feature/use-case-form

## Summary
Build the My use cases page: each user sees their own use cases and can create, edit and delete them. It replaces the "coming soon" placeholder and follows `_plan/design.md`. The database rules for ownership, approval and deletion already exist; this feature gives them screens.

## Functional Requirements

**List**
- Shows only the logged-in user's own use cases, newest first. This also applies to managers, who can read everyone's entries.
- Each entry shows title, AI tool, hours saved per week and status, plus the department and the manager comment if there is one.
- Status and manager comment are read-only.
- When there are no entries, a friendly message invites the user to create the first one.
- A greeting with the user's name and today's date, and a "New use case" button.

**Create**
- Fields: title (required), problem it solves (required, several lines), AI tool (ChatGPT, Claude, Copilot, Gemini, Other), department (loaded from the database), hours saved per week (a number, 0 or more).
- After saving, the new entry appears at the top of the list with status `Idea`.
- The user can cancel without saving.

**Edit**
- The form opens filled with the current values.
- Before editing an `In use` entry, an employee is told that saving changes sends it back to `Testing` for approval.
- Saving never sends status or manager comment.

**Delete**
- An entry that was never approved is deleted after the user confirms.
- For an approved entry, an employee requests deletion instead. The entry is then marked "Deletion requested", and the request can be withdrawn.
- A manager deletes their own entries directly, after confirming.

**Feedback**
- Missing or invalid fields are explained next to the field.
- Buttons are disabled while saving or deleting.
- If loading, saving or deleting fails, a plain message is shown and nothing the user typed is lost.

## Possible Edge Cases
- Title or problem containing only spaces.
- Hours left empty, negative, or not a number; decimals such as 1.5.
- A manager changes the status while the employee has the edit form open.
- The entry was deleted in the meantime, or belongs to someone else.
- A deletion that the database refuses without an error.
- The departments cannot be loaded.
- Very long titles, problems or comments, especially on a phone.
- Saving twice by clicking quickly.
- Refreshing while on the create or edit form.

## Acceptance Criteria
- As an employee, a new use case can be created and appears in My use cases with status `Idea`.
- The employee can edit and delete their own use case.
- The employee does not see use cases created by other users.
- The status and comment set by a manager are visible to the employee.
- Editing an `In use` entry returns it to `Testing`.
- An approved entry cannot be deleted directly by an employee, and deletion can be requested and withdrawn.
- Refreshing any of these pages on the live site gives no 404.
- Everything is usable on a phone.
- Automated tests pass and the production build succeeds.

## Open Questions
- Should the create and edit form be its own page, or open on top of the list? Its own page, so refreshing works.
- Should there be length limits? 200 characters for the title and 2500 for the problem, checked in the form.
- Should there be an upper limit for hours per week? 168, the hours in a week, checked in the form.
- When a manager declines a deletion request, should the employee be told? No separate notice; the "Deletion requested" mark simply disappears.

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature and create meaningful tests for the following cases, without going too heavy:
- These tests simulate the database, so they change no real data. The security rules are already tested in `tests/rls.test.js`.
- The list asks only for the user's own entries and shows them newest first.
- The form refuses missing or invalid values without sending them.
- Creating sends the entered values, with no status or comment.
- Editing an `In use` entry shows the warning.
- Deleting asks for confirmation.
- An approved entry offers a deletion request instead of deletion, and it can be withdrawn.
