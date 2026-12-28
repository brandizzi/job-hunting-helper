# Issue 0004 — Replace the invitation command with admin users

| | |
|---|---|
| **Status** | Open |
| **Date** | 2026-12-28 |
| **Resolve before** | Nothing in the MVP; to be done when admin users are added |
| **Related** | [PRD](../PRD.md) sections 3.2 and 7.1; [TRD](../TRD.md) sections 5.5 and 8 |

## Problem

The operator creates invitations with a command inside the `api` container:

```
node backend/dist/cli.js create-invitation
```

It exists because the MVP has no administrators (PRD section 7.1), and nobody
can invite the first user. It has drawbacks:

- It needs access to the server, even for a simple task.
- Its invitations have no inviting user, so they appear in nobody's list. They
  can be revoked only by changing the database.
- Nothing records who created them.

## Proposed solution

Once the app has admin users, they manage these invitations in the web UI:

- Admins create, list and revoke invitations there, including those that have
  no inviting user.
- The `create-invitation` command is removed, together with its documentation
  in the README and the TRD.

## To decide

- **How the first admin is created.** Nobody can invite them either, so some
  step outside the UI remains. Options include a command used only while there
  are no users, a setup page protected by a secret from the configuration, or
  making the first account an admin.
- Whether ordinary users can still invite others, as the PRD allows now, or
  only admins.
- What to do if every admin loses access to their account.
- Whether the planned password reset command (TRD section 8) should move to
  the admin screens too.

## When resolved

Update the PRD, which now excludes roles and admin screens, the TRD, and their
changelogs. Admin users need their own requirements first; this issue covers
only the invitations.
