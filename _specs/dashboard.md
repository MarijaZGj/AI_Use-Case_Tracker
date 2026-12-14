# Spec for Dashboard

branch: claude/feature/dashboard

## Summary
Build the manager Dashboard, which shows how many hours per week AI saves the company, by department and by tool. It replaces the "coming soon" placeholder and follows `_plan/design.md`. Each card is built with the `new-dashboard-card` skill.

## Functional Requirements

**Cards**
- Total hours saved per week, counting only `In use` entries.
- Number of use cases for each of the four statuses, including statuses with none.
- Hours saved per week by department, counting only `In use` entries.
- Most used AI tools, ranked by the number of use cases with any status, with the hours saved per tool counting only `In use` entries.

**Page**
- Only managers can open the page. Employees do not see the link and are sent away if they type the address.
- The numbers reflect the data at the time the page is opened.
- Every number is written as text, also next to bars and shapes.
- Charts are simple shapes drawn by the app itself, with no chart library.

**Feedback**
- While loading, the page says so.
- If loading fails, a plain message is shown and no misleading zeros.
- With no use cases at all, each card says there is nothing to show yet.

## Possible Edge Cases
- No entries with status `In use`, so the total is 0.
- Entries with 0 hours.
- Decimal hours, whose sum should not show long decimals.
- Two departments or tools with the same number.
- A department or tool with entries but none `In use`.
- Long department names and large numbers on a phone.

## Acceptance Criteria
- The total equals the sum of hours of all `In use` entries shown in Review.
- The count per status matches what the Review filters show.
- The hours by department add up to the total.
- The hours by tool add up to the total.
- After a manager changes a status, the dashboard shows the new numbers.
- An employee cannot reach the Dashboard.
- Refreshing the page on the live site gives no 404.
- Everything is usable on a phone.
- Automated tests pass and the production build succeeds.

## Open Questions
- Should departments with no hours saved be listed? Suggested: no, only departments with at least one `In use` entry.
- Should tools that nobody uses be listed? Suggested: no, only tools with at least one use case.
- Should entries with a waiting deletion request still be counted? Suggested: yes, until a manager confirms the deletion.

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature and create meaningful tests for the following cases, without going too heavy:
- The calculations are tested on made-up entries, so no real data is read or changed.
- Total hours count only `In use` entries.
- All four statuses are counted, including those with none.
- Hours by department count only `In use` entries, largest first.
- Tools are ranked by number of use cases, with `In use` hours per tool.
- Empty data gives zeros and empty lists.
- The page shows the numbers, and an employee cannot open it.
