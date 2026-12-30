# Job Hunting Helper — Technical Requirements Document

| | |
|---|---|
| **Status** | Draft |
| **Version** | 0.9 |
| **Date** | 2026-12-30 |
| **Scope** | MVP (Phase 1), as defined in the [PRD](PRD.md) version 0.10 |

### Changelog

| Version | Changes |
|---|---|
| 0.1 | Initial draft. |
| 0.2 | Next.js, Redux with RTK Query, CKEditor and Jest decided; private skills with a global suggestion list; web and API run as two containers from one image. |
| 0.3 | Tiptap replaces CKEditor; no password reset by email in the first release; initial global skill list added. |
| 0.4 | Production deployment moved to its own record, [ADR 0001](ADR/0001-production-deployment.md). |
| 0.5 | Project license: AGPL 3 or later, with a source code link in the UI. |
| 0.6 | Configuration variables updated to match the project skeleton. |
| 0.7 | TanStack Query and React's own state replace Redux and RTK Query. |
| 0.8 | Failed logins and password changes are slowed down with progressive delays. |
| 0.9 | React Hook Form decided; returning to a page after logging in described. |

### How to read this document

The PRD says **what** the app does; this document says **how** it is built, up
to its Docker image. Production deployment is out of scope and is described in
[ADR 0001](ADR/0001-production-deployment.md).

Each technical choice has one of these states:

- **Decided** — settled by the project owner.
- **Proposed** — suggested in this draft to fill a gap; to be confirmed or
  replaced on review.
- **Open** — needs a decision; listed in [section 12](#12-open-questions).

Sections 2 to 10 are proposals, except where they restate a decision from
section 1 or mark an item as decided.

---

## 1. Decisions

| Area | Choice | State |
|---|---|---|
| Runtime | Node.js | Decided |
| Backend framework | NestJS | Decided |
| Persistence | TypeORM, with the **Data Mapper** pattern | Decided |
| Database | PostgreSQL | Decided |
| Frontend | Next.js and React, with **function components** only | Decided |
| Frontend server data | TanStack Query | Decided |
| Other frontend state | React's `useState`, with no global state library | Decided |
| Formatted-text editor | Tiptap | Decided |
| Password reset by email | Not in the first release; see [section 8](#8-email-and-password-reset) | Decided |
| Styling | Bootstrap | Decided |
| Forms | React Hook Form | Decided |
| Unit tests | Required for backend and frontend | Decided |
| Backend integration tests, end-to-end tests | Wanted in addition to unit tests | Decided |
| Packaging | Docker image | Decided |
| Project license | [AGPL 3 or later](../LICENSE); dependencies must be compatible with it | Decided |
| Test runner | Jest; other tools in [9.2](#92-frameworks) | Decided |
| Skills | Private to each applicant, with a global list feeding autocomplete | Decided |
| Language | TypeScript, in strict mode, for backend and frontend | Proposed |
| Repository | One repository with npm workspaces | Proposed |
| API style | REST with JSON, under `/api` | Proposed |

### 1.1 Versions

Proposed starting versions, current on 2026-12-21:

| Component | Version | Reason |
|---|---|---|
| Node.js | 26 | Newest long-term support line. |
| TypeScript | 6.0 | Next.js's ESLint configuration does not accept version 7 yet. |
| NestJS | 12 | Current major version. |
| TypeORM | 1.1 | Accepted by the current `@nestjs/typeorm`. |
| PostgreSQL | 18 | Version 19 is only a month old. |
| Next.js | 16 | Current major version. |
| React | 19 | Current major version. |
| Tiptap | 3 | Current major version. |
| Jest | 30 | Current major version. |
| Bootstrap | 5.3 | Current version. |

Exact versions are pinned by the lockfile and the Docker image tags. NestJS
and TypeORM rely on decorator metadata, so it must be enabled in both the
build and the Jest configuration (see 9.2).

## 2. Architecture

```mermaid
flowchart LR
    B[Browser] -->|/api| N[api container<br/>NestJS]
    B -->|everything else| W[web container<br/>Next.js]
    N --> D[(PostgreSQL)]
```

- **One image, two containers.** The image holds both the Next.js server and
  the NestJS API; each container starts one of them.
- **One origin.** The browser sees a single address: requests to `/api` reach
  NestJS and the rest reach Next.js. No CORS setup is needed, and strict
  cookies work. Any environment running the app must provide this routing.
- **NestJS owns all data access.** Next.js only serves the UI. It does not
  connect to the database, and has no API routes or server actions.
- **One container of each.** Sessions live in the database, so a restart does
  not log users out.
- **API as the only entry point.** The UI has no privileged access. Later LLM
  agents use the same API or service layer (PRD section 10).

### 2.1 Repository layout

```
backend/
  src/
    auth/  users/  invitations/
    applicants/  employers/  recruiters/  skills/  applications/
    common/        partial dates, sanitizing, errors, guards
    database/      data source and migrations
    cli/           operator commands
  test/            integration tests
frontend/
  src/
    app/           Next.js routes and layouts
    components/  hooks/
    api/           API client and TanStack Query hooks
e2e/
data/              global skill list
docs/
Dockerfile
compose.yaml
```

## 3. Backend

### 3.1 Layers

| Layer | Responsibility | Must not |
|---|---|---|
| Controller | HTTP: routes, input DTOs, response DTOs | Contain business rules or use repositories |
| Service | Business rules, transactions, ownership checks | Know about HTTP requests or cookies |
| Repository | Loading and saving entities | Contain business rules |
| Entity | Mapped data | Load or save itself |

### 3.2 Data Mapper rules

- Entities are plain classes with TypeORM mapping decorators. They **do not**
  extend `BaseEntity`, and `entity.save()` or `Entity.find()` are not used.
- All persistence goes through repositories injected into services with
  `@InjectRepository()`. Complex queries, such as the application list, go in
  a dedicated repository class.
- Operations that write to several tables run in one transaction: sign-up,
  status changes, employer merges, and saving an application together with a
  new employer or recruiter.
- Relations are loaded explicitly per query. No eager or lazy relations.
- Entities are never returned directly by controllers; response DTOs prevent
  fields such as `password_hash` from leaking.

### 3.3 API

| Resource | Endpoints |
|---|---|
| Authentication | `POST /api/auth/login`, `/logout`, `/signup`, `/change-password`, `/reset-password`; `GET /api/auth/me` |
| Invitations | `GET`, `POST /api/invitations`; `DELETE /api/invitations/:id`; `POST /api/invitations/check` (public) |
| Profile | `GET`, `PATCH /api/applicant`; list, create, update, delete and reorder under `/api/applicant/{locations,links,experiences,education,skills,languages,certificates}` |
| Employers | CRUD on `/api/employers`; `POST /api/employers/:id/merge` |
| Recruiters | CRUD on `/api/recruiters` |
| Skills | `GET /api/skills?query=` for autocomplete |
| Applications | CRUD on `/api/applications`; `PUT /api/applications/:id/status`; CRUD on `/api/applications/:id/notes` |
| Operations | `GET /api/health` (public) |

- **Validation.** Every request body and query string has a DTO. Unknown
  fields are rejected.
- **Errors.** One JSON shape: a stable `code`, a readable `message` and, for
  validation errors, the messages per field so that forms can show them.
- **List of applications.** Paginated, with sorting and filters as query
  parameters. It never returns descriptions.
- **Duplicate URL.** Creating an application with an existing URL returns
  `409` with the existing record's ID. Repeating the request with
  `allowDuplicate: true` saves it.
- **Request size.** The JSON body limit is raised to 1 MB: the usual Express
  default of 100 KB is too small for the descriptions the PRD requires.
- **Documentation.** An OpenAPI description is generated from the code, and
  the frontend's API types are generated from it with
  `openapi-typescript`.

## 4. Data storage

### 4.1 Conventions

- Tables and columns in `snake_case`; TypeScript properties in `camelCase`.
- Primary keys are UUIDs, except link tables, which use composite keys.
- Timestamps are `timestamptz`, in UTC. `applied_at` is a `date`.
- Enums are `text` columns with a check constraint, which are easier to
  extend than PostgreSQL enum types.
- The schema changes **only through migrations** kept in the repository.
  TypeORM's `synchronize` is off in every environment. Migrations run
  through their own command, not when the app starts.

### 4.2 Specific mappings

| Requirement (PRD) | Implementation |
|---|---|
| Partial dates (7.2) | Two columns, e.g. `start_year` (required) and `start_month` (nullable, 1–12). The API uses `{ "year": 2021, "month": 3 }`, with `month` null when unknown. Newest-first lists use `year DESC, month DESC NULLS LAST`. Comparison logic lives in one shared module. |
| Case-insensitive uniqueness | Unique indexes on `lower(...)` for user email, employer name per applicant, skill name per applicant, global skill name, and recruiter name plus employer per applicant. Names are trimmed before saving. Written by hand in migrations. |
| Formatted description (7.3) | `description_html` (sanitized HTML) and `description_text` (plain text derived from it on every save). See 5.4. |
| Status history (7.5) | A `status_event` row written in the same transaction as the change. The first event has an empty `from`. |
| Empty applicant at sign-up (7.1) | `applicant.name` is nullable in the database, because no name is asked for at sign-up. The API requires it when the profile is saved. |
| Deletion rules (8) | Foreign keys: `CASCADE` from user to applicant and its records; `RESTRICT` on employers in use; `CASCADE` on link tables and notes. |

### 4.3 Search and performance

Free-text search covers title, employer, recruiter and `description_text`,
using case-insensitive matching. The starting point is plain `ILIKE`, with
indexes on `applicant_id` and the common filters.

A test data set of 1,000 applications with realistic descriptions is used to
check the PRD's 500 ms target. If search misses it, a trigram index
(`pg_trgm`) is added.

### 4.4 Skills

| Table | Columns | Purpose |
|---|---|---|
| `skill` | `id`, `applicant_id`, `name` | The applicant's private skills. Profile, experience and application links point only here. |
| `global_skill` | `id`, `name` | Suggestions for autocomplete. Read-only for users, and contains no user data. |

- Autocomplete returns the applicant's own matching skills first, then global
  ones they do not have yet, ignoring case.
- Choosing a global skill, or typing a new one, creates a private `skill`
  with that name. The two tables are not linked, so changing the global list
  never changes a user's data.
- Skills typed by users are **never** added to the global list automatically,
  since that would show them to other users.
- The global list is maintained by the operator in
  [`data/global-skills.txt`](../data/global-skills.txt), with one skill per
  line. A command that can be run repeatedly adds new names to the table.

## 5. Security

### 5.1 Sessions

- Server-side sessions stored in PostgreSQL, using `express-session` with
  `connect-pg-simple`. No JWTs: sessions must be revocable.
- The cookie holds only a random identifier and is `HttpOnly`, `Secure` and
  `SameSite=Strict`. `Secure` is turned off only for local development: the app
  does not start with an `APP_URL` that uses HTTP, except on localhost.
- Sessions expire after 30 days of inactivity.
- The identifier is regenerated on login. Changing or resetting a password
  deletes all the user's sessions; after a change, the current browser gets
  a new one.

### 5.2 Passwords, tokens and rate limits

- Passwords are hashed with Argon2id, using at least 19 MiB of memory, 2
  iterations and 1 lane.
- Invitation and reset tokens have 256 random bits; only their SHA-256 hash
  is stored. Reset tokens expire after 1 hour.
- Tokens are placed in the URL **fragment** (`/signup#token=…`), which
  browsers do not send to servers, so they stay out of access logs.
- Failed logins are slowed down with progressive delays, counted per account
  and per IP address (see below). Reset requests are limited per IP address.
  Counters are kept in memory, which is enough for one API container but
  resets on restart.
- Login takes similar time and gives the same error whether or not the
  email exists.
- Which proxy Express trusts for the client's address is configurable, and
  none is trusted by default; otherwise the per-IP limits could be bypassed.
  Behind a proxy it must be set. Otherwise, all users would share one address
  and its delays, and no session cookie would be sent, because the app could
  not tell that the connection uses HTTPS.

**Progressive delays.** After some free failures, each further one doubles
the wait before the next attempt. Wrong current passwords, when changing a
password, count towards the same delays:

| | Per account | Per IP address |
|---|---|---|
| Free failures | 3 | 20, since people can share an address |
| Waits | 1 s, 2 s, 4 s and so on, up to 5 minutes | The same |
| Forgotten after | 1 hour without failures | The same |

- An attempt during the wait is refused at once, even with the right password,
  with the error `too_many_attempts` and the seconds left. It is not counted,
  so it does not make the wait longer.
- Attempts are counted before the password is verified, and taken back if it
  is right, so that simultaneous attempts are delayed too.
- A login clears the account's failures but not the address's earlier ones;
  otherwise attackers could erase them by logging in to their own account.
- Unknown emails are counted like registered ones, so the delays do not reveal
  which exist.
- IPv6 addresses are grouped by their first 64 bits.
- Someone who fails on purpose can make the account's owner wait, but never
  more than 5 minutes at a time. Open sessions keep working, except for
  changing the password.

### 5.3 Authorization and request forgery

- A global guard requires a session on every endpoint. Public ones are marked
  explicitly, so forgetting the mark fails safely.
- The applicant ID always comes from the session, never from the request.
  Every query on private data filters by it, and a missing or foreign record
  gives the same `404`.
- IDs **inside** request bodies, such as `employerId` or recruiter IDs, are
  checked for ownership too.
- Cross-site request forgery is prevented by `SameSite=Strict`, plus a check
  that the `Origin` header of state-changing requests matches the app.

### 5.4 Formatted descriptions

- The backend sanitizes the HTML on every save with an **allow-list**:
  headings, paragraphs, line breaks, lists, bold, italics and links. All
  other elements and attributes are removed. Links accept only `http`,
  `https` and `mailto`.
- The frontend renders stored HTML in **one** component, the only place
  allowed to use `dangerouslySetInnerHTML`. Links open in a new tab with
  `rel="noopener noreferrer"`.
- A Content Security Policy is a second barrier. Next.js needs some inline
  scripts, so its `proxy.ts` generates a nonce for each request and only
  scripts with it run. This requires pages to be rendered per request, which
  is acceptable here. The policy must be tested with Tiptap, which may need
  a looser rule for styles.

### 5.5 First user

An operator command, run inside the `api` container, creates an invitation with
no inviting user and prints its link:

```
node backend/dist/cli.js create-invitation
```

With `--email`, the account must be created with that email. The link is the
only text on the standard output, so scripts can read it.

The first user then signs up through the normal screen. This avoids a second
account-creation path and never handles a password on the command line. It
requires `invitation.created_by` to be nullable.

## 6. Frontend

### 6.1 Rules

- Components are **functions using hooks**. No class components. React error
  boundaries normally need a class, so a small library such as
  `react-error-boundary` provides them.
- Pages compose components and load data; reusable components receive data
  through props.
- Calls to the backend go through the TanStack Query hooks in `src/api`,
  never through `fetch` in a component.
- The TanStack Query cache is cleared on logout, so the next user of the same browser
  cannot see cached data.

### 6.2 Libraries

| Need | Choice | State | Notes |
|---|---|---|---|
| Framework and routing | Next.js, App Router | Decided (App Router proposed) | See 6.4. |
| Server data | TanStack Query | Decided | The only way components reach the API. After a change, the affected query keys are invalidated so their data is fetched again. |
| Other state | `useState` | Decided | Stays in the component that uses it, or its closest shared parent. List filters go in the page URL, so they survive a reload. |
| Description editor | Tiptap | Decided | See 6.5. |
| Bootstrap components | `react-bootstrap` | Proposed | Modals, dropdowns and forms as React components, without Bootstrap's own JavaScript changing the page behind React's back. |
| Forms | React Hook Form | Decided | Suits long forms with repeated sections. |

### 6.3 Behaviour

- Layouts use Bootstrap's grid and work from 360 px wide.
- All forms can be completed with the keyboard, including autocomplete
  inputs.
- Validation runs in the browser for quick feedback and always again on the
  server. Server errors appear next to their fields.
- A `401` response sends the user to the login page and back afterwards. The
  page to return to is in the login page's address (`/login?next=…`), and is
  ignored if it is outside the app, since anyone can write such a link.
- Every page, including login, has a footer link to the source code of the
  running version. The AGPL requires modified versions used over a network to
  offer their source to users, so the address is configurable (`SOURCE_URL`).

### 6.4 Rendering

- Pages that show user data fetch it **in the browser** with TanStack Query. They
  are Client Components (`'use client'`); layouts can be Server Components.
- Next.js does not fetch private data while rendering. That would duplicate
  the TanStack Query cache, and `SameSite=Strict` cookies are missing when a user
  arrives from a link on another site, so they would appear logged out.
- For the same reason, `proxy.ts` does not decide whether a user is logged
  in. The UI asks `GET /api/auth/me`, and the API enforces access.

### 6.5 Description editor

- Tiptap's open-source packages only, which are MIT-licensed. No paid
  extensions or cloud services.
- Tiptap has no ready-made interface. The toolbar is our own component, built
  with Bootstrap buttons.
- Only the extensions for the elements in 5.4 are enabled. Tiptap drops
  unsupported formatting when pasting, but the backend sanitizer remains the
  security control.
- The editor renders only in the browser (`immediatelyRender: false`), to
  avoid mismatches with Next.js server rendering.
- The editor exchanges HTML with the API, not Tiptap's own JSON format, so
  stored descriptions do not depend on the editor.

## 7. Configuration and logging

- Configuration comes from environment variables and is validated at startup;
  the app refuses to start if something is missing. Main variables:
  `DATABASE_URL`, `SESSION_SECRET`, `APP_URL`, `PORT` and `TRUST_PROXY` for the
  API; `PORT` and `SOURCE_URL` for the UI.
- Secrets are never committed. An `.env.example` file in each workspace
  documents its variables.
- Logs are JSON on standard output, with a request ID. Passwords, tokens,
  cookies and request bodies are never logged.

## 8. Email and password reset

The first release sends **no email**, so it has no "forgot password" option
and needs no SMTP settings.

Proposed substitute: an operator command, run like the one in 5.5, creates a
time-limited, single-use reset link for a given account. The operator sends it
to the user, who sets a new password on the reset page. Adding email later
only requires sending the same link automatically.

The "forgot password" option itself waits for email support: see
[issue 0005](issues/0005-forgot-password-by-email.md).

## 9. Testing

### 9.1 Levels

| Level | Required | Covers |
|---|---|---|
| Backend unit | Yes | Services, partial dates, sanitizing, status rules. Repositories are replaced by fakes, which the Data Mapper pattern makes simple. |
| Frontend unit | Yes | Components and hooks, tested through what the user sees; API calls are faked. |
| Backend integration | Wanted | API endpoints against a **real PostgreSQL**, with migrations applied. An in-memory substitute would not check indexes, constraints or search. |
| End-to-end | Wanted | A few main flows in a browser, against the built image. |

Some requirements can only be checked properly at the integration level:

- **Authorization**: for every private endpoint, user B gets `404` for user
  A's record, including IDs sent inside request bodies.
- Session replacement on login, and invalidation on logout and password
  change.
- Invitations that are used, expired, revoked, or tied to another email.
- Unique indexes, deletion rules and employer merges.

End-to-end flows: sign up from an invitation and log in; fill in a profile;
create an application with a pasted description, new employer, recruiter and
skills; change its status and add a note; find it through search.

### 9.2 Frameworks

| Level | Choice | State |
|---|---|---|
| Test runner, backend and frontend | Jest | Decided |
| React components | React Testing Library | Proposed |
| Backend integration | Jest, Supertest and Testcontainers | Proposed |
| End-to-end | Playwright | Proposed |

**Backend setup.** NestJS 12 is published as ES modules, which Jest does not
load in its default CommonJS mode. The backend therefore runs Jest in ES
module mode (`NODE_OPTIONS=--experimental-vm-modules`) and compiles
TypeScript with `@swc/jest`, with decorator metadata enabled. A trial with
NestJS 12.7, TypeORM 1.1 and Jest 30 confirmed that dependency injection, a
fake repository and entity metadata work this way. Node.js still calls this
mode experimental. `ts-jest` is not used.

**Frontend setup.** `next/jest` with the jsdom environment. Jest does not
support `async` Server Components, so those are covered by end-to-end tests.
Tiptap depends on real browser behaviour, so unit tests replace it with a
simple fake; pasting is tested end to end.

### 9.3 Continuous integration

Every push runs linting, type checking, unit tests, integration tests and the
image build. End-to-end tests run before merging to `main`.

## 10. Packaging

### 10.1 Docker image

- Multi-stage build: compile backend and frontend, then copy only the results
  and production dependencies into a slim Node.js image.
- Runs as a non-root user, with a health check for each container
  (`/api/health` for the API).
- Contains no secrets or environment-specific settings.
- The frontend uses Next.js's `standalone` output, which includes only the
  files needed at run time; `public` and `.next/static` are copied separately.

### 10.2 Local development

`compose.yaml` starts PostgreSQL. The backend and the Next.js development
server run directly on the machine with automatic reload, and a Next.js
rewrite forwards `/api` to the backend.

## 11. Preparing for the LLM phase

- Business rules stay in services, so agents can reuse them without going
  through HTTP.
- `description_text` is ready as model input, and `description_html` keeps
  the structure.
- Agent results will go in new tables that reference `application.id`, not in
  new columns on `application`.
- No LLM libraries, job queues or placeholder tables are added in the MVP.

## 12. Open questions

None at the moment. Deployment questions are tracked in
[ADR 0001](ADR/0001-production-deployment.md).
