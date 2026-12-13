# Spec for Authentication

branch: claude/feature/auth

## Summary
Let people sign up, log in and log out with email and password, and keep every other page behind login. This feature also builds the shared frame of the app (navigation, page layout and reusable design pieces) that later features fill in, following `_plan/design.md`. It replaces the "Coming soon" page.

## Functional Requirements

**Sign up**
- A visitor creates an account with full name, email and password. All three are required.
- A new account is logged in straight away, with no email confirmation, and is an employee.
- The password must be at least 6 characters.

**Log in and log out**
- A user logs in with email and password and lands on My use cases.
- A logged-in user can log out from every page and returns to the login page.
- A user stays logged in after refreshing the page or reopening the tab.

**Protected pages**
- Every page except login and sign-up requires login. A logged-out visitor is redirected to the login page.
- After logging in, the user is taken to the page they first asked for, if they are allowed to see it.
- A logged-in user who opens the login or sign-up page is sent to My use cases.
- Manager pages (Review and Dashboard) are available only to managers. An employee who opens one is sent to My use cases.
- An unknown address leads to My use cases, or to login when logged out.

**Navigation and layout**
- Employees see My use cases. Managers also see Review and Dashboard.
- The current page is highlighted, and the user's name is shown.
- My use cases, Review and Dashboard are placeholder pages until their own features are built.

**Design**
- Login and sign-up follow the design guide: a big headline with a circled accent word beside a white form card.
- Reusable button, card, text input and status pill pieces are created for this and later features.
- Everything works on phone and desktop.

**Feedback**
- Errors are shown next to the form in plain language.
- While a request is running, the submit button is disabled and shows that it is working.

## Possible Edge Cases
- Wrong password or unknown email: one general message that does not reveal which was wrong.
- Signing up with an email that already has an account.
- Blank or spaces-only full name, an invalid email, or a password that is too short.
- Refreshing a protected page while logged in must not flash the login page.
- An employee types a manager page address directly.
- The session expires or the account is deleted while the app is open.
- The database cannot be reached, for example because the Supabase project is paused.
- The user's profile cannot be loaded after login.
- Submitting a form twice quickly.

## Acceptance Criteria
- A new user can sign up, log in and log out on the live site.
- A logged-out visitor who opens any protected page sees the login page.
- An employee cannot open Review or Dashboard.
- The demo manager sees the Review and Dashboard links.
- Refreshing any page on the live site gives no 404 and keeps the user logged in.
- The login page loads over https without errors.
- Automated tests pass and the production build succeeds.

## Open Questions
- Should the login page show the demo manager's email and password now? The plan puts this in Phase 4, but the account already exists. Now.
- Should the footer with the GitHub link be added now? The plan puts it in Phase 6, but the layout is built here. Now.

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature and create meaningful tests for the following cases, without going too heavy:
- These tests simulate the authentication service, so they create no real accounts.
- A logged-out visitor is redirected to login from a protected page.
- An employee is redirected away from manager pages, and a manager is not.
- A logged-in user is redirected away from the login page.
- The sign-up form refuses missing or invalid values without sending them.
- A failed login shows an error.
- Log out returns the user to the login page.
