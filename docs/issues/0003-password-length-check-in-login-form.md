# Issue 0003 — Password length check in the login form

| | |
|---|---|
| **Status** | Resolved on 2026-12-30 |
| **Date** | 2026-12-28 |
| **Resolve before** | Finishing the login page |
| **Related** | [PRD](../PRD.md) section 7.1; [TRD](../TRD.md) sections 5.2 and 6.3 |

## Problem

Passwords have at least 10 characters (PRD section 7.1), so a shorter one can
never be right. The login endpoint does not check this: it treats a short
password like any other wrong one. The attempt counts towards the progressive
delays (TRD section 5.2), so a user who submits an incomplete password may
have to wait for nothing.

## Proposed solution

**In the frontend**, the login form checks that the password has at least 10
characters before sending it:

- If it is shorter, the form shows a message next to the field and sends no
  request.
- The minimum is defined once in the frontend, and shared with the sign-up and
  change password forms.
- Unit tests cover passwords of 9 and 10 characters, and check that no request
  is sent for the shorter one.

The login endpoint stays as it is. The check only helps the user: it is not a
security control, since requests can be sent without the form.

## To keep in mind

If the minimum is raised later, users with older, shorter passwords must still
be able to log in. The login form would then have to keep the old minimum,
while the other two forms use the new one.

## When resolved

The rule is in `frontend/src/password-rules.ts`, ready for the sign-up and
change password forms. The PRD and TRD needed no changes.
