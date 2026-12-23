# Issue 0001 — Applied date of saved applications

| | |
|---|---|
| **Status** | Open |
| **Date** | 2026-12-23 |
| **Resolve before** | Building the application record |
| **Related** | [PRD](../PRD.md) sections 7.3, 7.5 and 7.7; [TRD](../TRD.md) section 4.1 |

## Problem

The PRD contradicts itself about applications that were not sent yet:

- Section 7.3 makes `applied_at` required, with today as the default.
- Section 7.5 has a `saved` status, meaning "interested, not applied yet".

A saved application would therefore carry a date on which nobody applied.

## Proposed solution

- `applied_at` is empty while the status is `saved`, and required in the
  statuses from `applied` to `accepted`.
- Changing the status from `saved` to `applied` fills `applied_at` with today,
  and the user can change it.

## To decide

- Whether `applied_at` may stay empty when a `saved` application goes straight
  to `rejected`, `withdrawn` or `ghosted`. The user may never have applied.
- What happens to `applied_at` when an application goes back to `saved`.
- Where applications without a date appear in the list, which is sorted by
  applied date, newest first.

## When resolved

Update the PRD and its changelog, and the TRD if the data mapping changes.
