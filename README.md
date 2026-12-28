# Job Hunting Helper

A web application for tracking job applications: keep a professional profile
and record each opening you apply to, from the job description to its outcome.

The project is at an early stage: the skeleton runs, but no features exist yet.

## Development

You need Node.js 26 and Docker with the Compose plugin.

```
npm install
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
docker compose up -d --wait
npm run migration:run -w backend
npm run dev
```

Then open http://localhost:3000. The API runs on port 3001, and is also
available at http://localhost:3000/api.

Accounts are created only from invitations. This prints the link of one, for
the first user:

```
npm run cli -w backend -- create-invitation
```

Add `--email someone@example.com` to accept only that email. In the Docker
image, the command is `node backend/dist/cli.js create-invitation`.

| Command | Purpose |
|---|---|
| `npm test` | Unit tests, backend and frontend |
| `npm run test:integration` | Backend tests against a real PostgreSQL, started with Docker |
| `npm run lint` | ESLint and formatting check |
| `npm run format` | Format the code |
| `npm run typecheck` | Type checking |
| `npm run build` | Production build |
| `npm run generate:api` | Update the frontend's API types after changing an endpoint or DTO |
| `docker build -t job-hunting-helper .` | Build the image |

To run the integration tests without Docker, set `TEST_DATABASE_URL` to an
empty database that can be thrown away.

## Documentation

- [Product requirements](docs/PRD.md)
- [Technical requirements](docs/TRD.md)
- [Database schema](docs/database.md)
- [Architectural decision records](docs/ADR/)
- [Contributing](CONTRIBUTING.md)

## License

Copyright (C) 2026 Adam Victor Nazareth Brandizzi

This program is free software: you can redistribute it and/or modify it under
the terms of the GNU Affero General Public License as published by the Free
Software Foundation, either version 3 of the License, or (at your option) any
later version.

This program is distributed in the hope that it will be useful, but WITHOUT
ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS
FOR A PARTICULAR PURPOSE. See the [GNU Affero General Public License](LICENSE)
for more details.

SPDX-License-Identifier: `AGPL-3.0-or-later`
