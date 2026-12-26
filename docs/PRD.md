# Job Hunting Helper — Product Requirements Document

| | |
|---|---|
| **Status** | Draft |
| **Version** | 0.10 |
| **Date** | 2026-12-26 |
| **Scope** | MVP (Phase 1): authentication, applicant profile, manual application tracking |

### Changelog

| Version | Changes |
|---|---|
| 0.1 | Initial draft: application tracking. |
| 0.2 | Email/password authentication; `User` and `Applicant` entities; applicant profile (locations, profile links, experiences, employers, education, skills, languages, certificates); skills on applications. |
| 0.3 | Argon2id for password hashing; invite-only sign-up; partial dates (month and year, or year only); skills linked to experiences; required vs. nice-to-have skills on applications; language proficiency scale fixed; technology choices removed (they belong in the Technical Requirements Document). |
| 0.4 | Any user can invite (confirmed); employers created from any company mentioned in an application or experience; applications reference an employer; job descriptions keep their formatting; recruiters are a separate record; session cookies named explicitly. |
| 0.5 | Several recruiters per application; a recruiter's organization is an employer; application notes become dated note records (first step towards a contact log). |
| 0.6 | A recruiter is a person's name tied to one organization (required); each person–organization relationship is a separate recruiter record. |
| 0.7 | No recruiter roles on applications; linking recruiter records to a person entity deferred to a later phase. No open questions left. |
| 0.8 | Skills are private to each applicant; a global list of skills feeds autocomplete. |
| 0.9 | Password reset by email moved out of the first release. |
| 0.10 | A new invitation to the same email replaces the user's earlier one. |

### Related documents

- [**Technical Requirements Document**](TRD.md) — technologies, stack,
  architecture and packaging. This PRD deliberately makes no technology
  decisions.
- [**ADR 0001**](ADR/0001-production-deployment.md) — production hosting and
  deployment.

---

## 1. Overview

Job Hunting Helper is a web application for tracking job applications. A user
signs in, keeps an **applicant profile** (their professional information), and
records each job opening they apply to — its description, its URL, the skills
it asks for and, when known, the recruiters handling it — following the application
through its lifecycle.

The MVP is deliberately simple: a reliable, well-structured record of the
applicant and their applications. Later phases will add LLM agents that use
these records (extracting requirements, tailoring resumes from the applicant
profile, and so on). The MVP's data model must therefore hold the raw material
those agents will need, but the MVP itself includes **no** LLM features.

## 2. Problem statement

During a job search, applications pile up across many sites (LinkedIn, company
career pages, job boards, recruiter emails). Common pains:

- Losing track of where and when one applied.
- Job postings disappearing after the opening closes, taking the description
  with them.
- Forgetting who the recruiter was when they call back.
- No single place to see the status of every application.
- Professional history (jobs, education, certificates, skills) scattered over
  several resume versions, making each new tailored resume slow to write.

## 3. Goals and non-goals

### 3.1 Goals (MVP)

1. Protect all data behind email/password authentication, with invite-only
   sign-up.
2. Maintain a structured applicant profile that can later feed resume
   generation.
3. Record a job application with its **description**, **URL**, **skills** and
   optional **recruiters** in under a minute.
4. Keep the full job description text, so it survives the posting being
   removed.
5. List, search, filter and update applications in one place.
6. Track each application's status over time.
7. Store data in a structure that later LLM features can consume without a
   migration of meaning (raw text kept intact, stable IDs, clear entities).

### 3.2 Non-goals (MVP)

- LLM processing of any kind (requirement extraction, resume generation,
  cover letters, matching scores).
- Automatic scraping of job descriptions from URLs.
- Authentication methods other than email and password (OAuth/SSO, magic
  links, passkeys, 2FA).
- Open (public) sign-up.
- Sharing data between users, teams, roles or admin screens.
- Email/calendar integration.
- Browser extension.
- Mobile app (the web app should still be usable on a phone browser).

## 4. Users

**Primary persona — the job seeker.** A person managing their own job search,
applying to roughly 5–50 openings per month. Comfortable with web apps; wants
speed and low friction over heavy features.

The system supports several user accounts, but each user sees **only their own
data**. There is no collaboration between users. New users join only by
invitation.

## 5. Core concepts

- **User** — an account used *only* for authentication: email and password.
  It holds no professional information.
- **Invitation** — a single-use, time-limited permission to create a user
  account.
- **Applicant** — the person looking for a job, with the information a resume
  is built from (name, experiences, education, skills…). Each user owns one
  applicant in the MVP. Keeping it separate from the user means authentication
  concerns and resume content evolve independently (e.g. the applicant's
  contact email may differ from the login email; a user could later manage
  more than one applicant profile).
- **Application** — one job opening the applicant applied (or plans to apply)
  to. Belongs to an applicant.
- **Employer** — any company the applicant has worked for, applied to, or
  been contacted by (e.g. a recruiting agency). A company becomes an employer
  record as soon as it is mentioned in an experience, an application or a
  recruiter; being hired is not needed. Experiences, applications and
  recruiters can point to the same employer, so the applicant can see their
  whole history with a company in one place.
- **Recruiter** — a person's name associated with **one** organization (an
  employer record), e.g. "Jane Doe at Acme Recruiting". If the same person
  changes organization, or works for more than one at a time, each
  person–organization relationship is a separate recruiter record. An
  application can have several recruiters, and the same recruiter can be
  linked to several applications.
- **Application note** — a dated comment on an application ("Phone screen
  went well, next step is a take-home test"). The first step towards a full
  log of contacts in a later phase.
- **Skill** — a single word or short expression ("Java", "Cloud Computing").
  A record of its own, private to an applicant and shared by their profile,
  experiences and applications, so they can later be compared.
- **Global skill** — a suggested skill name, available to every user when
  entering skills. Contains no user data.
- **Partial date** — a date given as month and year ("March 2021") or as year
  only ("2021"). Used for all dates in the applicant profile (see 7.2).

## 6. User stories

| ID | As a job seeker, I want to… | So that… | Priority |
|---|---|---|---|
| **Authentication** | | | |
| US-1 | sign up with email and password using an invitation | I have my own private account | Must |
| US-2 | log in and log out | only I can see my data | Must |
| US-3 | change my password | I can keep my account secure | Must |
| US-4 | invite someone by creating an invitation link | they can create their own account | Must |
| US-5 | reset a forgotten password by email | I don't lose access to my data | Later |
| **Applicant profile** | | | |
| US-6 | fill in my name, email, description and locations | my basic resume information is stored | Must |
| US-7 | add any number of links to my profiles (GitHub, LinkedIn…) | they can appear in generated resumes | Must |
| US-8 | add my work experiences with employer, title, description, dates and skills used | my career history is in one place | Must |
| US-9 | add my education | it can appear in resumes | Must |
| US-10 | add my skills | they can be matched against job openings | Must |
| US-11 | add the languages I speak and how well | they can appear in resumes | Must |
| US-12 | add my certificates, with issue and expiration dates | they can appear in resumes, and I see which expired | Must |
| US-13 | give dates as month and year, or just year | I don't need to remember exact dates | Must |
| **Applications** | | | |
| US-14 | add an application by pasting the job URL and description | I keep a record of it | Must |
| US-15 | optionally link one or more recruiters to an application, picking existing ones or adding new ones | I know who to talk to | Must |
| US-16 | record the company and job title | I recognise the application at a glance | Must |
| US-17 | paste a job description and keep its formatting (headings, lists, emphasis, links) | it stays as readable as the original posting | Must |
| US-18 | see a recruiter's contact details and all applications they handle | I have context when they get in touch | Should |
| US-19 | see everything related to a company: my experiences there and my applications to it | I know my history with that company | Should |
| US-20 | tag an application with the skills it asks for, as required or nice-to-have | I can see what each opening needs | Must |
| US-21 | see a list of all my applications | I have an overview of my search | Must |
| US-22 | open an application and read the full saved description | I can prepare for an interview even if the posting is gone | Must |
| US-23 | edit and delete an application | I can fix mistakes | Must |
| US-24 | set and change the status of an application | I know where each one stands | Must |
| US-25 | search and filter by status, company, skill or text | I find a specific application quickly | Should |
| US-26 | add dated notes to an application, and edit or delete them | I remember what happened and when | Must |
| US-27 | see the history of status changes with dates | I know how long things take | Could |
| US-28 | export all my data (JSON/CSV) | I own my data and can back it up | Could |

## 7. Functional requirements

### 7.1 Authentication

#### Invitations and sign-up

- Sign-up is **invite-only**. There is no public sign-up form; the sign-up
  page only works when opened from a valid invitation link.
- **First user.** Because nobody can invite the first user, the first account
  is created by whoever operates the installation, outside the web UI (the
  mechanism is defined in the Technical Requirements Document).
- **Creating invitations.** Any logged-in user can create an invitation from
  the account settings screen; there are no roles or administrators, optionally entering the invitee's email. The app
  shows the invitation link so the user can copy it and send it by any means;
  sending it by email is optional and not required for the MVP.
- **Invitation rules:**
  - Single use: once an account is created from it, it cannot be used again.
  - Expires 7 days after creation.
  - If an email was given, the account must be created with that email.
  - A new invitation to the same email (case-insensitive) replaces the unused
    ones that the same user created for it, whose links stop working.
    Invitations from other users are not affected.
  - The user who created it can see their pending invitations and revoke
    them.
  - The link carries a random, unguessable token; only a hash of the token
    is stored.
- **Sign-up** asks for email and password. The email must be unique
  (case-insensitive) and valid. Creating a user also creates its empty
  applicant record.

#### Login and account

- **Log in / log out.** Sessions persist across browser restarts until
  logout or expiry (e.g. 30 days of inactivity).
- **Change password** (requires the current password).
- **Password reset by email** is not part of the first release, which sends
  no email. Until then, whoever operates the installation can help a user who
  forgot their password (see the Technical Requirements Document).
- **Every page and API endpoint** except login, password reset and
  sign-up through an invitation requires an authenticated session.
- **Authorization:** a user can read and change only records belonging to
  their own applicant. Requests for another user's records return "not
  found", not "forbidden", to avoid revealing that they exist.

#### Security requirements

- Passwords hashed with **Argon2id**; never stored or logged in plain text.
- Minimum password length of 10 characters; no other composition rules.
- Login attempts rate-limited per account and per IP address.
- Login, reset and invitation errors do not reveal whether an email is
  registered.
- Sessions are kept in **cookies**. Session cookies are `HttpOnly` (not
  readable by page scripts), `Secure` (sent only over encrypted connections)
  and `SameSite` (not sent on cross-site requests). The session identifier is
  replaced on login and invalidated on logout and on password change.
- State-changing requests are protected against cross-site request forgery.
- Encrypted connections (HTTPS) required whenever the app is reachable over a
  network.

### 7.2 Applicant profile

One screen with a section per part of the profile. Lists (locations, links,
experiences, etc.) support add, edit, delete and manual reordering where order
matters for a resume.

#### Partial dates

All dates in the applicant profile (experiences, education, certificates) are
**partial dates**:

- The year is always required; the month is optional.
- They are displayed as given: "Mar 2021" or "2021".
- Comparisons ("end not before start", sorting, "is this certificate
  expired?") use the precision both dates share. For example, start "2021"
  and end "Feb 2021" is valid; a certificate expiring in "2026" counts as
  expired only from 2027, and one expiring in "Mar 2026" only from April
  2026.
- When sorting, a year-only date sorts after every month of that year in
  reverse chronological lists (it is treated as "sometime in that year").

#### Applicant

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | identifier | auto | |
| `user_id` | ref → User | auto | One applicant per user in the MVP. |
| `name` | text | yes | Full name as it should appear on a resume. |
| `email` | email | yes | Contact email for resumes; pre-filled with the login email but independent from it. |
| `description` | long text | no | Professional summary / "about me". |
| `created_at` / `updated_at` | timestamp | auto | |

#### Location

Places where the applicant lives or would work, e.g. "Recife, Brazil",
"Lisbon, Portugal", "Remote". An applicant can have any number of locations.

| Field | Type | Required | Notes |
|---|---|---|---|
| `applicant_id` | ref | yes | |
| `name` | text | yes | Free text. |
| `position` | integer | auto | Display order. |

#### Profile link

An applicant can have **any number** of profile links, including several of
the same type (e.g. a personal and a work GitHub account).

| Field | Type | Required | Notes |
|---|---|---|---|
| `applicant_id` | ref | yes | |
| `type` | enum | yes | `github`, `linkedin`, `gitlab`, `stackoverflow`, `portfolio`, `blog`, `other`. |
| `url` | URL | yes | Validated as a URL. The same URL cannot be added twice to the same applicant. |
| `position` | integer | auto | Display order. |

#### Employer

Any company mentioned in an experience, an application or as a recruiter's
organization, whether or not the applicant was hired. Recruiting agencies are
employers too.

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | identifier | auto | |
| `applicant_id` | ref | yes | Employers are private to each applicant. |
| `name` | text | yes | Unique per applicant (case-insensitive). |
| `url` | URL | no | Company website. |

When adding an experience, an application or a recruiter, the user picks an
existing
employer (with autocomplete) or types a new name, which creates the employer
on the spot. Employers can also be renamed and edited, and two employers can
be merged when the same company was entered twice under different names.
If merging leaves two recruiters with the same name at the merged employer,
the app offers to merge those recruiters too (keeping all their linked
applications).

#### Experience

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | identifier | auto | |
| `applicant_id` | ref | yes | |
| `employer_id` | ref → Employer | yes | |
| `title` | text | yes | Job title, e.g. "Software Engineer". |
| `description` | long text | no | Responsibilities and achievements. |
| `start_date` | partial date | yes | |
| `end_date` | partial date | conditional | Required unless `is_current` is true; must be empty when it is. Must not be before `start_date`. |
| `is_current` | boolean | yes | Defaults to false. More than one current job is allowed. |
| skills | list of Skill | no | Skills used in this job, linked through `experience_skill` (`experience_id`, `skill_id`). |

Listed in reverse chronological order (current jobs first).

Skills added to an experience that are not yet among the applicant's skills
are offered for addition to the applicant's skill list (the user confirms).

#### Education

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | identifier | auto | |
| `applicant_id` | ref | yes | |
| `title` | text | yes | Degree or course, e.g. "BSc Computer Science". |
| `institution` | text | yes | |
| `start_date` | partial date | yes | |
| `end_date` | partial date | no | Empty means in progress. Must not be before `start_date`. |

#### Skill

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | identifier | auto | |
| `applicant_id` | ref | yes | Skills are private to each applicant. |
| `name` | text | yes | A word or short expression: "Java", "Cloud Computing". Unique per applicant (case-insensitive, trimmed); the first spelling entered is kept for display. |

Skills form one vocabulary per applicant, used by their profile, experiences
and applications. Entering a skill offers autocomplete from the applicant's
own skills and from a **global list** of common skills. Choosing a global
skill, or typing one that has no match, creates a private skill.

The global list (`global_skill`: `id`, `name`) is maintained by whoever
operates the installation. Skills typed by users are never added to it
automatically, because other users would see them.

The applicant's skills are a many-to-many link (`applicant_skill`:
`applicant_id`, `skill_id`, `position`).

#### Language

| Field | Type | Required | Notes |
|---|---|---|---|
| `applicant_id` | ref | yes | |
| `name` | text | yes | e.g. "English", "Portuguese". Unique per applicant. |
| `proficiency` | enum | yes | `basic`, `intermediate`, `advanced`, `fluent`, `native`. |

#### Certificate

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | identifier | auto | |
| `applicant_id` | ref | yes | |
| `title` | text | yes | e.g. "AWS Certified Solutions Architect – Associate". |
| `issuer` | text | yes | e.g. "Amazon Web Services". |
| `issued_at` | partial date | yes | |
| `expires_at` | partial date | no | Empty means it does not expire. Must not be before `issued_at`. |

Expired certificates stay stored but are marked as expired in the UI.

### 7.3 Application record

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | identifier | auto | Stable identifier; future agent outputs will reference it. |
| `applicant_id` | ref | auto | The current user's applicant. |
| `job_title` | text | yes | e.g. "Senior Backend Engineer". |
| `employer_id` | ref → Employer | yes | The hiring company. Picked or created as described in 7.2. |
| `url` | URL | yes | Link to the original posting. Validated as a URL. |
| `description` | formatted text | yes | Full job description, pasted by the user, **with its formatting** (see below). |
| recruiters | list of Recruiter | no | Zero or more, linked through `application_recruiter` (`application_id`, `recruiter_id`). A recruiter appears at most once per application. |
| `status` | enum | yes | See 7.5. Defaults to `applied`. |
| `applied_at` | date | yes | Full date. Defaults to today. |
| notes | list of Application note | no | See below. |
| `created_at` / `updated_at` | timestamp | auto | |

**Description formatting.** Job descriptions keep the formatting of the
original posting:

- Pasting from a web page or document keeps headings, paragraphs, line
  breaks, bulleted and numbered lists, bold, italics and links.
- The user can also edit the description with basic formatting controls for
  the same elements.
- Anything else (scripts, styles, embedded media, forms, tracking pixels,
  colours and fonts) is removed when saving. Pasted content comes from
  untrusted sites, so this cleanup is a security requirement, not only a
  cosmetic one.
- A plain-text version of the description must be obtainable for search and,
  later, for LLM processing.
- The stored format is defined in the Technical Requirements Document.

**Skills.** An application has zero or more skills, linked through
`application_skill`:

| Field | Type | Required | Notes |
|---|---|---|---|
| `application_id` | ref | yes | |
| `skill_id` | ref → Skill | yes | Same `Skill` records as the applicant profile. A skill appears at most once per application. |
| `importance` | enum | yes | `required` or `nice_to_have`. Defaults to `required`. |

In the MVP the user enters skills by hand; in Phase 3 an LLM will suggest
them from the description. The detail screen shows required and nice-to-have
skills in separate groups and highlights which of them the applicant has.

**Notes.** An application has zero or more notes, which work like comments:

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | identifier | auto | |
| `application_id` | ref | yes | |
| `description` | long text | yes | The note's text. Line breaks preserved. |
| `posted_at` | timestamp | auto | Date and time the note was posted. |
| `updated_at` | timestamp | auto | Set when the note is edited; the UI shows "edited". |

- Notes are shown on the application detail screen, newest first, each with
  its posting date.
- A note can be edited or deleted (deleting asks for confirmation).
  Editing does not change `posted_at`.
- Deleting an application deletes its notes.
- In a later phase, notes can evolve into a log of individual contacts
  (calls, emails, interviews), e.g. by adding a type, the recruiters
  involved and the date the contact happened.

### 7.4 Recruiter

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | identifier | auto | |
| `applicant_id` | ref | yes | Recruiters are private to each applicant. |
| `name` | text | yes | The person's name. |
| `employer_id` | ref → Employer | yes | The recruiter's organization: the hiring company or a recruiting agency. Picked or created as described in 7.2. |
| `email` | email | no | |
| `phone` | text | no | |
| `profile_url` | URL | no | e.g. their LinkedIn profile. |
| `notes` | long text | no | Free-form. |
| `created_at` / `updated_at` | timestamp | auto | |

- A recruiter is the pair **person name + organization**. The same person at
  two organizations (after changing jobs, or working for both at once) is two
  separate recruiter records, each with its own contact details and
  applications. The MVP does not link these records to each other; a later
  phase may bind them to a single person entity (see 10).
- Name and organization together are unique per applicant (case-insensitive).
  Creating a recruiter that already exists offers the existing record
  instead.
- An application can have any number of recruiters, and a recruiter can be
  linked to any number of applications. The link carries no role (agency
  recruiter, hiring manager, etc.).
- In the application form, the user adds recruiters by picking existing ones
  (autocomplete shows "name — organization") or creating one on the spot by
  typing a name and an organization; the organization defaults to the
  application's employer and can be changed. Other details can be filled in
  later.
- The recruiter's organization does not have to be the application's
  employer (e.g. an agency recruiter for a job at another company).
- Deleting a recruiter linked to applications asks for confirmation and
  unlinks them from those applications; the applications are kept.

### 7.5 Statuses

Applications move through these statuses:

`saved` (interested, not applied yet) → `applied` → `screening` →
`interviewing` → `offer` → `accepted`

Terminal alternatives at any point: `rejected`, `withdrawn`, `ghosted`.

Each status change is recorded as an event (`application_id`, `from`, `to`,
`changed_at`) so history (US-27) can be shown later even if the UI for it
ships after the MVP.

### 7.6 Duplicate detection

When saving an application whose URL already exists for the same applicant,
warn the user and offer to open the existing record. The user may still save
it (the same posting can be reposted).

### 7.7 Screens

1. **Login, password reset, sign-up from invitation** — minimal forms. The
   sign-up form shows an error page when the invitation is invalid, used or
   expired.
2. **Applicant profile** — sections for basic info, locations, links,
   experiences (with skills), education, skills, languages and certificates;
   each list editable in place. Date inputs accept month and year, or year
   only.
3. **Application list** (home after login)
   - Table/cards showing job title, employer, status, recruiters, applied
     date.
   - Sorted by applied date, newest first; sortable by column.
   - Filter by status, skill, employer and recruiter; free-text search
     across title, employer, recruiter and description.
   - "New application" button.
4. **New / edit application form**
   - All fields from 7.3. URL and description are prominent, since they are
     the core of the record.
   - Employer input and multi-value recruiter input with autocomplete;
     typing a new name creates the record (for a recruiter, a name and an
     organization).
   - Formatted-text editor for the description that keeps formatting when
     pasting (see 7.3).
   - Skill input with autocomplete (tags), each skill marked required or
     nice-to-have.
   - Client- and server-side validation with clear error messages.
5. **Application detail**
   - All fields, full description rendered with its formatting.
   - Links to the employer and recruiters' pages.
   - Notes, newest first, with a box to add a new one.
   - Clickable URL (opens in a new tab).
   - Required and nice-to-have skills, with those the applicant has
     highlighted.
   - Quick status change control.
   - Edit and delete actions (delete asks for confirmation).
6. **Employers** — list of employers; each employer page shows its details,
   the applicant's experiences there, applications to it and recruiters who
   work for it. Edit, merge and delete.
7. **Recruiters** — list of recruiters; each recruiter page shows contact
   details, organization, notes and linked applications. Create, edit and
   delete.
8. **Account settings** — change password, create and revoke invitations,
   log out.

## 8. Data model

The diagram is conceptual: it names entities and relationships, not storage
technology or column types.

```mermaid
erDiagram
    USER ||--|| APPLICANT : owns
    USER ||--o{ INVITATION : creates
    APPLICANT ||--o{ LOCATION : has
    APPLICANT ||--o{ PROFILE_LINK : has
    APPLICANT ||--o{ EMPLOYER : has
    APPLICANT ||--o{ EXPERIENCE : has
    EMPLOYER ||--o{ EXPERIENCE : "employs in"
    EXPERIENCE ||--o{ EXPERIENCE_SKILL : uses
    SKILL ||--o{ EXPERIENCE_SKILL : ""
    APPLICANT ||--o{ EDUCATION : has
    APPLICANT ||--o{ LANGUAGE : speaks
    APPLICANT ||--o{ CERTIFICATE : holds
    APPLICANT ||--o{ SKILL : owns
    APPLICANT ||--o{ APPLICANT_SKILL : has
    SKILL ||--o{ APPLICANT_SKILL : ""
    APPLICANT ||--o{ APPLICATION : submits
    EMPLOYER ||--o{ APPLICATION : "hires for"
    APPLICANT ||--o{ RECRUITER : knows
    EMPLOYER ||--o{ RECRUITER : "works for"
    APPLICATION ||--o{ APPLICATION_RECRUITER : "handled by"
    RECRUITER ||--o{ APPLICATION_RECRUITER : ""
    APPLICATION ||--o{ APPLICATION_NOTE : has
    APPLICATION ||--o{ APPLICATION_SKILL : asks
    SKILL ||--o{ APPLICATION_SKILL : ""
    APPLICATION ||--o{ STATUS_EVENT : has

    USER {
        id id
        email email
        hash password_hash
    }
    INVITATION {
        id id
        id created_by
        email email
        hash token_hash
        timestamp expires_at
        timestamp used_at
    }
    APPLICANT {
        id id
        id user_id
        text name
        email email
        text description
    }
    EXPERIENCE {
        id id
        id employer_id
        text title
        text description
        partial_date start_date
        partial_date end_date
        bool is_current
    }
    APPLICATION {
        id id
        id applicant_id
        text job_title
        id employer_id
        url url
        formatted_text description
        enum status
    }
    EMPLOYER {
        id id
        id applicant_id
        text name
        url url
    }
    RECRUITER {
        id id
        id applicant_id
        text name
        id employer_id
        email email
        text phone
        url profile_url
    }
    APPLICATION_NOTE {
        id id
        id application_id
        text description
        timestamp posted_at
    }
    APPLICATION_SKILL {
        id application_id
        id skill_id
        enum importance
    }
    SKILL {
        id id
        id applicant_id
        text name
    }
    GLOBAL_SKILL {
        id id
        text name
    }
```

Deleting a user deletes their applicant and everything that belongs to it.
Deleting an employer that still has experiences, applications or recruiters
is refused (merge it into another employer instead). Deleting an application
deletes its notes and its links to recruiters, but not the recruiters. Deleting a recruiter unlinks them
from their applications. Skills are not deleted when the records using them
are, only together with their applicant.

## 9. Non-functional requirements

| Area | Requirement |
|---|---|
| **Performance** | List and detail pages load in < 500 ms with 1,000 applications per user. |
| **Data durability** | Data persists across restarts and is backed up. Descriptions up to at least 100 KB. |
| **Data portability** | Data model documented; export path available (US-28). |
| **Security** | As in 7.1. Escape all user content on render, and sanitize formatted descriptions as in 7.3 (they are pasted from untrusted sites). Every query scoped to the current user's applicant. |
| **Usability** | Usable on desktop and mobile browsers; keyboard-friendly forms. |
| **Maintainability** | Clear separation between storage, API and UI so that an agent layer can be added later against the API or service layer. Automated tests for authentication, invitations, authorization (no access to other users' data), CRUD, validation (including partial dates) and status logic. |

## 10. Designing for the future LLM phase

These are not MVP features, but MVP decisions should not block them:

- **Keep the full description.** The job description is the agents' main
  input; its content and structure (headings, lists) are kept, and a plain
  text version is available.
- **Structured applicant profile.** Resume generation reads the applicant's
  experiences, education, skills, languages and certificates directly, instead
  of parsing an existing resume.
- **One skill vocabulary per applicant.** Because an applicant's profile,
  experiences and applications point to the same `Skill` records, matching and gap analysis
  are simple queries: "this job requires Kubernetes, you don't list it", or
  "you used Java in 3 jobs, from 2015 to now".
- **Required vs. nice-to-have.** Lets fit scoring weigh missing required
  skills more than missing nice-to-have ones.
- **Stable IDs and an API.** Agents read applications and the applicant
  profile, and write results, through the same API the UI uses, under the
  same authorization rules.
- **Room for derived data.** Plan for separate records linked to an
  application (e.g. extracted requirements, generated documents) rather than
  adding fields to the application record. Derived data should record which
  model/agent produced it and when, so it can be regenerated.

### Anticipated later phases

| Phase | Features |
|---|---|
| 2 | Fetch description automatically from URL; status history UI; export; import profile from an existing resume or LinkedIn; evolve application notes into a contact log (type of contact, recruiters involved, date of contact); bind recruiter records that are the same person to a single person entity. |
| 3 | LLM extraction of requirements, skills (with importance), seniority, salary, location from the description. |
| 4 | Tailored resume and cover-letter generation per application, from the applicant profile. |
| 5 | Fit scoring of applicant against application; follow-up reminders. |

## 11. Success metrics (MVP)

- The user records **every** application in the app for at least four weeks
  (it replaces whatever spreadsheet or notes were used before).
- The applicant profile is complete enough to write a resume from it without
  other sources.
- Adding an application takes under one minute.
- Zero data loss incidents; zero cases of a user seeing another user's data.

## 12. Open questions

None at the moment.

Technology, architecture, hosting and deployment questions are out of scope
for this document. They are answered in the Technical Requirements Document
and in ADR 0001.

## 13. Out of scope (explicit)

LLM/agent features, scraping, non-password authentication, 2FA, public
sign-up, data sharing between users, email integration, browser extension,
native mobile apps, analytics dashboards, technology choices.
