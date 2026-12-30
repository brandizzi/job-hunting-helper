# Instructions for coding agents

Job Hunting Helper is a web app for tracking job applications. Users keep an
applicant profile and record the openings they apply to.

## Read first

- [CONTRIBUTING.md](CONTRIBUTING.md): the Git workflow. **Always follow it.**
  In short: rebase, never create merge commits.
- [docs/PRD.md](docs/PRD.md): what the app does. Read the relevant section
  before building a feature.
- [docs/TRD.md](docs/TRD.md): how it is built. Read the relevant section
  before writing code. The rules below are only a summary; if they disagree
  with the TRD, the TRD wins.
- [docs/ADR/](docs/ADR/): decision records, including production deployment.

The TRD marks choices as Decided, Proposed or Open. Do not replace a Decided
choice. Ask before departing from a Proposed one. When a decision changes,
update the document and its changelog too.

## Stack

- TypeScript in strict mode, in one repository with npm workspaces:
  `backend/`, `frontend/` and `e2e/`.
- Backend: NestJS, TypeORM, PostgreSQL.
- Frontend: Next.js (App Router), React, TanStack Query,
  Bootstrap, Tiptap.
- Tests: Jest. Packaging: Docker.

Do not add Vite, Vitest, React Router, Redux or CKEditor; they were
considered and rejected.

## Commands

Run these from the repository root before finishing a change:

```
npm run lint
npm run typecheck
npm test
npm run test:integration   # needs Docker, or TEST_DATABASE_URL
```

After changing an endpoint or a DTO, run `npm run generate:api`. It updates
`frontend/src/api/schema.d.ts`, which is never edited by hand; CI fails if it
is out of date.

`npm run format` fixes formatting. The README explains how to run the app.

## Code style

ESLint checks these rules, except where noted.

- Always use braces, with the body on its own line, even when an `if` or a
  loop has only one statement.
- Do not chain three or more conditions with `&&` or `||` in an `if` or a
  `return`. Move them to a named function with one `if (...) { return false; }`
  per condition and `return true` at the end. Put the function in its own file
  with its own unit tests (not checked by ESLint).
- Do not use a ternary between JSX tags to choose which markup to render. Use
  an `if` with its own `return` instead. Ternaries are fine for variables,
  attributes and text.

## Backend rules

- Use TypeORM's **Data Mapper** pattern: entities never extend `BaseEntity`,
  and all persistence goes through injected repositories.
- Controllers handle HTTP, services hold business rules, and repositories
  load and save. Controllers return DTOs, never entities.
- Name input DTOs with the verb first (`CreateInvitationDto`) and output DTOs
  with the noun first: `InvitationCreatedDto` for the result of an action, or
  just `InvitationDto` for the record itself. Never use names that differ only
  in the verb's form, such as `CreatedInvitationDto`.
- Change the schema only through migrations. Never turn on `synchronize`.
- List every new entity and migration in
  `backend/src/database/database-options.ts`.
- Relative imports end in `.ts`. The compiler rewrites them to `.js` in the
  build (`rewriteRelativeImportExtensions`).
- Operations that write to several tables run in one transaction.

## Frontend rules

- Write components as **functions with hooks**, never as classes.
- Call the API only through the TanStack Query hooks in `src/api`, using the
  generated types, such as `Schemas['UserDto']`. Keep other state in
  `useState`, without a global state library. Fetch private data in the
  browser, not while Next.js renders on the server.
- Next.js only serves the UI: no database access, API routes or server
  actions.

## Security rules

- Take the applicant ID from the session, never from the request, and filter
  every query on private data by it.
- Check ownership of IDs inside request bodies too. Another user's record
  gives `404`, never `403`.
- Sanitize job descriptions on the backend at every save. Render them only
  through the one component allowed to use `dangerouslySetInnerHTML`.
- Never add skills typed by users to the global skill list.
- Never log or commit passwords, tokens, cookies or other secrets.

## Tests

- Every backend and frontend change comes with unit tests.
- Test database behaviour and authorization against a real PostgreSQL, not an
  in-memory substitute.
- The backend runs Jest in ES module mode, because NestJS 12 requires it. See
  TRD section 9.2 before changing the Jest setup.

## Scope

The MVP has no LLM features. Do not add LLM libraries, job queues or
placeholder tables for later phases.
