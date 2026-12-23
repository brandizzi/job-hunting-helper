# Database schema

The tables as they exist now, created by the migrations in
[`backend/src/database/migrations`](../backend/src/database/migrations).
Update this document whenever a migration changes the schema. The data model
planned for the whole MVP is in the [PRD](PRD.md), section 8.

```mermaid
erDiagram
    user ||--o| applicant : owns
    user |o--o{ invitation : creates

    user {
        uuid id PK
        text email "unique, ignoring case"
        text password_hash
        timestamptz created_at
        timestamptz updated_at
    }
    applicant {
        uuid id PK
        uuid user_id FK, UK
        text name "nullable"
        text email
        text description "nullable"
        timestamptz created_at
        timestamptz updated_at
    }
    invitation {
        uuid id PK
        uuid created_by FK "nullable"
        text email "nullable"
        text token_hash UK
        timestamptz created_at
        timestamptz expires_at
        timestamptz used_at "nullable"
    }
    session {
        text sid PK
        json sess
        timestamptz expire
    }
```

Columns are required unless marked as nullable.

- **`user` and `applicant`**: the database allows a user without an applicant.
  The app always creates both together, in one transaction.
- **`invitation`**: `created_by` is empty when the operator created the
  invitation from the command line.
- **`session`**: managed by `connect-pg-simple`. The user's ID is inside the
  `sess` JSON, so no foreign key links the two tables.
- Deleting a user also deletes their applicant and the invitations they
  created.

TypeORM also keeps a `migrations` table, which records the migrations already
applied.
