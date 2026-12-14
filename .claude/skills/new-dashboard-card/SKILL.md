---
name: new-dashboard-card
description: Add a new number, list or chart to the manager Dashboard, as a calculation function, its test and a card. Use when the user asks for a new dashboard card, statistic, metric or chart.
---

# Add a dashboard card

Do the three steps in this order, once per card.

## 1. Calculation
- Add a pure function to `src/lib/dashboardStats.js`. It takes the use cases as returned by `listAllUseCases` (`src/lib/useCases.js`) and returns plain data.
- No database calls, no React, no current date.
- Say in a comment which statuses it counts. Hours saved count only `In use` entries.
- `hours_saved_per_week` may arrive as a string: convert with `Number`. Round sums to two decimals so `0.1 + 0.2` shows as `0.3`.
- Sort results so the order is stable: largest first, then by name.

## 2. Test
- Add tests to `tests/dashboardStats.test.js`.
- Cover: a normal case with a hand-worked expected number, an empty list, and entries that must not be counted.
- Run `npm test`.

## 3. Card
- Add `src/components/<Name>Card.jsx` using `Card`. It gets the function's result as a prop and does no calculating.
- Follow `_plan/design.md`. Charts are plain CSS or SVG, no chart library.
- Print every number as text next to its bar or shape.
- Give the card a heading that says which entries it counts, and a message for no data.
- Place it in `src/pages/Dashboard.jsx` and check that it fits a phone screen.

Finish with `npm test` and `npm run build`.
