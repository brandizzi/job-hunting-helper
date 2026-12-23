# Issue 0002 — Recruiters with the same name after an employer merge

| | |
|---|---|
| **Status** | Open |
| **Date** | 2026-12-23 |
| **Resolve before** | Building the employer merge |
| **Related** | [PRD](../PRD.md) sections 7.2 and 7.4; [TRD](../TRD.md) sections 3.2, 3.3 and 4.2 |

## Problem

Two requirements conflict when merging employers leaves two recruiters with
the same name at the merged employer:

- PRD section 7.2 says the app **offers** to merge those recruiters, so the
  user may decline.
- PRD section 7.4 makes name and organization unique per applicant, and TRD
  section 4.2 enforces it with a unique index.

If the user declines, both recruiters cannot be stored. Even if they accept,
the recruiters must be merged in the same transaction as the employers, or the
index rejects the change.

## Proposed solution

Merging employers also merges recruiters with the same name, in the same
transaction. Before confirming, the user sees which recruiters will be merged.
All their linked applications are kept. A user who wants to keep two
recruiters apart cancels and renames one of them first.

## To decide

- Which value to keep when both recruiters have a different email, phone or
  profile URL, and how to avoid losing the other one.
- How to combine their notes.
- How the API reports the affected recruiters before the merge is confirmed.

## When resolved

Update the PRD and TRD, and their changelogs.
