# Spec for Manager Review

branch: claude/feature/manager-review

## Summary
Build the Review page, where a manager sees every use case from everyone, filters them, changes their status, comments on them and answers deletion requests. It replaces the "coming soon" placeholder and follows `_plan/design.md`. The database rules for what a manager may do already exist; this feature gives them a screen.

## Functional Requirements

**List**
- Shows all use cases from all users, newest first.
- Each entry shows the author's name, title, problem, AI tool, department, hours saved per week, date created, status and the manager comment.
- Only managers can open the page. Employees do not see the link and are sent away if they type the address.

**Filters**
- By status and by department, separately or together.
- Each filter has an "All" choice, which is the default.
- The page says how many entries match, and shows a friendly message when none do.

**Review**
- The manager can change the status to `Idea`, `Testing`, `In use` or `Rejected`.
- The manager can add, edit or remove a comment of at most 500 characters.
- The manager cannot change the content of other people's entries.
- The author sees the new status and comment in My use cases.

**Deletion requests**
- Entries with a waiting request are clearly marked.
- The manager can confirm the request, which deletes the entry for good after a confirmation step, or decline it, which keeps the entry and removes the mark.

**Feedback**
- Buttons are disabled while saving or deleting.
- If loading, saving or deleting fails, a plain message is shown and nothing the manager typed is lost.

## Possible Edge Cases
- The author edits or deletes an entry while the manager has the page open.
- The author withdraws a deletion request just before the manager confirms it.
- A change that the database refuses without an error.
- A filter is active and a status change means the entry no longer matches it.
- An author with no name.
- A comment that is only spaces, or longer than 500 characters.
- Very long titles, problems or comments, especially on a phone.
- The use cases or departments cannot be loaded.

## Acceptance Criteria
- The demo manager sees all use cases, including a new user's.
- The manager can filter by status and by department.
- The manager can change a status and add a comment, and both are still there after a refresh.
- The employee sees the new status and comment.
- A deletion request can be confirmed or declined.
- An employee cannot reach the Review page.
- Refreshing the page on the live site gives no 404.
- Everything is usable on a phone.
- Automated tests pass and the production build succeeds.

## Open Questions
- Should status and comment be saved together with a "Save" button, or should the status save as soon as it is picked? One "Save" button, so nothing changes by accident.
- Should there also be a filter for waiting deletion requests? Yes, a "Deletion requests only" checkbox.
- Should the manager's own use cases appear in Review? Yes, the page shows all use cases.

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature and create meaningful tests for the following cases, without going too heavy:
- These tests simulate the database, so they change no real data. The security rules are already tested in `tests/rls.test.js`.
- The page lists entries from several authors with their names.
- The status and department filters work, alone and together.
- Saving sends only the status and comment.
- A comment over 500 characters is not sent.
- Confirming a deletion request asks first; declining it keeps the entry.
- An employee cannot open the page.
