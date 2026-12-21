# ADR 0001 — Production deployment on AWS

| | |
|---|---|
| **Status** | Accepted (EC2, RDS); remaining details proposed |
| **Date** | 2026-12-21 |
| **Related** | [TRD](../TRD.md), [PRD](../PRD.md) |

## Context

The [TRD](../TRD.md) covers the application up to its Docker image. This
record covers how that image runs in production.

What matters for this choice:

- The app is small: a few users, each with up to about 1,000 applications.
- The PRD aims for zero data loss and requires backups and HTTPS.
- The image runs as two containers, `web` (Next.js) and `api` (NestJS), which
  must share one origin, with `/api` going to NestJS.
- Login limits are counted in memory, so only one `api` container can run at
  a time.

## Decision

**Decided:** the app runs on **AWS EC2**, and the database is **Amazon RDS for
PostgreSQL**. Everything else below is **proposed**.

```mermaid
flowchart LR
    B[Browser] -->|HTTPS| P
    subgraph EC2[EC2 instance]
        P[Caddy<br/>reverse proxy] -->|/api| N[api container<br/>NestJS]
        P -->|everything else| W[web container<br/>Next.js]
    end
    N -->|TLS| D[(Amazon RDS<br/>PostgreSQL)]
```

### Server

- One EC2 instance runs Docker Compose with the `web` and `api` containers
  and Caddy as the reverse proxy.
- Caddy obtains and renews TLS certificates by itself. This needs a domain
  name.
- Only ports 80 and 443 are open. Operators connect through AWS Systems
  Manager rather than SSH.
- The `api` container is configured to trust only Caddy's forwarded client
  address, which the login limits depend on.
- The image is built for the instance's processor type (x86 or ARM).

### Database

- The RDS instance has no public access. Its security group accepts
  connections only from the EC2 instance.
- The app connects over TLS and verifies the server with the RDS certificate
  bundle.
- Storage is encrypted, and deletion protection is on.
- The major version matches the one used in development and tests.

### Secrets

Database credentials and the session secret are stored in AWS Secrets Manager
or SSM Parameter Store, and passed to the containers as environment variables.

### Releases

1. Pull the new tagged image.
2. Run the database migrations as a separate step.
3. Replace the containers. A few seconds of downtime are acceptable.

Rolling back means running the previous tag, so migrations should stay
compatible with the previous version.

### Operator commands

The commands described in the TRD run inside the `api` container. For
example, to invite the first user:

```
docker compose exec api node backend/dist/cli.js create-invitation
```

### Backups

RDS automated backups are kept for at least 14 days, with point-in-time
recovery. A restore is tested before real data is entered.

## Alternatives considered

| Alternative | Why not |
|---|---|
| PostgreSQL in a container on the EC2 instance | Cheaper, but backups, upgrades and recovery would be our job, and the PRD aims for zero data loss. |

## Consequences

- RDS takes care of backups and recovery, for an additional monthly cost.
- The setup is simple, but the single EC2 instance is a single point of
  failure: if it stops, the app is unavailable until it is restored. Data is
  not affected, since it is all in RDS.
- Running more than one `api` container would first require moving the login
  counters out of memory.

## Open questions

| # | Question | Needed by |
|---|---|---|
| 1 | Which domain name? | First deployment |
| 2 | Which AWS region? | First deployment |
