# Issue 0005 — "Forgot password" by email

| | |
|---|---|
| **Status** | Open |
| **Date** | 2026-12-30 |
| **Resolve before** | Nothing in the MVP; to be done when the app can send email |
| **Related** | [PRD](../PRD.md) sections 6 (US-5) and 7.1; [TRD](../TRD.md) sections 5.2 and 8; [issue 0004](0004-replace-invitation-command-with-admin-users.md) |

## Problem

A user who forgets their password cannot recover the account alone. The first
release sends no email, so the login page has no "Forgot password?" option.

The TRD proposes a command with which the operator creates a reset link, but it
does not exist yet either. Until one of the two is built, nobody can set a new
password for a user who lost theirs, except by changing the database.

## Proposed solution

Once the app can send email, for invitations and other messages:

- The login page has a "Forgot password?" link to a page that asks for the
  email.
- The answer is the same, and takes similar time, whether or not the email has
  an account, so that it does not reveal who is registered.
- If there is an account, it receives a link to a page that sets a new
  password. As in sign-up, the token goes in the URL fragment.
- The link works once, for 1 hour, and only its hash is stored (TRD section
  5.2). A new request replaces the earlier link.
- Setting the new password ends all the user's sessions.
- Requests are limited per IP address, and also per account, so that nobody
  can fill someone's inbox.

The reset page can reuse the password field and rules of the sign-up form.

## To decide

- How the app sends email: the service or SMTP server, its settings, and the
  library. This is shared with invitations by email.
- What installations without email settings do: hide the option, or tell users
  to contact the operator.
- Whether the operator's reset command is still needed, and whether to build it
  earlier, since it needs no email and would use the same links and reset page.

## When resolved

Update the PRD, where US-5 is planned for later, and the TRD, where the
decision is that the first release sends no email, with their changelogs.
