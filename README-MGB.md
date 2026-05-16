# ATS Candidate Management System

**Full-stack recruiting platform built with React, Express, Prisma, PostgreSQL, Jest, Supertest, Playwright, and GitHub Actions CI.**

![CI](https://img.shields.io/badge/CI-passing-brightgreen)
![Tests](https://img.shields.io/badge/tests-passing-brightgreen)
![Coverage](https://img.shields.io/badge/coverage-80%25-yellow)
![Node](https://img.shields.io/badge/node-20.x-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-4.9-3178C6?logo=typescript&logoColor=white)

---

## Project Overview

Recruiters need a reliable way to capture candidate profiles early in the hiring funnel. Spreadsheets and ad-hoc files make it difficult to enforce data quality, track CVs consistently, and reuse structured education and work history across the organization.

This **ATS Candidate Management System** addresses that problem with a focused workflow: recruiters open a dashboard, upload a CV, complete a validated candidate form (including dynamic education and experience sections), and persist the record through a REST API backed by PostgreSQL.

The **upload-first flow** separates file handling from candidate creation: the client uploads the CV, receives a public file path, and submits that path as `cvUrl` when creating the candidate. That design keeps uploads testable, avoids oversized JSON payloads, and mirrors patterns used in production ATS products.

The project was developed as part of the **AI Master (AI4Devs) IDE lab**—a hands-on exercise in building production-oriented full-stack software with modern tooling, automated testing, and continuous integration.

---

## Features

- **Candidate creation** — structured profile with contact details and related records
- **CV upload (PDF/DOCX)** — multipart upload with MIME and size validation (max 5 MB)
- **Dynamic education and experience sections** — add/remove rows in the UI with `react-hook-form` field arrays
- **Real-time frontend validation** — Zod schemas with inline error messages
- **Prisma + PostgreSQL persistence** — transactional create across candidate and child tables
- **REST API** — versioned endpoints under `/api/v1`
- **Error handling** — consistent JSON error responses (400, 409, 413, 415, 500)
- **Responsive UI** — recruiter-focused dashboard and form layout
- **Automated testing** — Jest unit/integration tests and Playwright E2E
- **CI pipeline** — GitHub Actions on every push and pull request
- **Playwright E2E tests** — full candidate flow against running frontend and backend

---

## Architecture

The system follows a **layered, API-first architecture** with clear separation of concerns: the React client talks only to HTTP endpoints; the Express backend orchestrates validation, uploads, and persistence; Prisma maps domain models to PostgreSQL.

### High-level flow

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + TS)                     │
│  Dashboard · CandidateForm · CVUploader · Zod validation     │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTP (JSON + multipart)
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                  REST API (Express + TypeScript)             │
│  Routes → Controllers → Services → Mappers / Validators      │
│  Multer (CV upload) · Central error handler · CORS           │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                      Service Layer                           │
│  Business rules · Prisma transactions · Domain mapping       │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                      Prisma ORM                              │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                      PostgreSQL                              │
│  candidates · candidate_education · candidate_experience     │
└─────────────────────────────────────────────────────────────┘
```

### Upload flow

```
Recruiter selects CV
        │
        ▼
POST /api/v1/candidates/upload-cv  (multipart/form-data)
        │
        ▼
File stored under backend/uploads/cvs/
        │
        ▼
API returns { success, url: "/uploads/cvs/..." }
        │
        ▼
Recruiter submits candidate form with cvUrl
        │
        ▼
POST /api/v1/candidates  (application/json)
        │
        ▼
Prisma $transaction → candidate + education + experience rows
```

### Testing and CI/CD layers

| Layer | Responsibility |
|--------|----------------|
| **Unit (frontend)** | Components, form validation, UI behavior (Jest + RTL) |
| **Integration (backend)** | HTTP API + database via Supertest + Prisma |
| **E2E** | Browser flows (Playwright) against `:3000` + `:3010` |
| **CI/CD** | GitHub Actions — tests, migrations, coverage, artifacts |

---

## Tech Stack

| Layer | Technology |
|--------|-------------|
| Frontend UI | React 18, TypeScript, CSS |
| Forms & validation | react-hook-form, Zod, @hookform/resolvers |
| HTTP client | Fetch API (`REACT_APP_API_BASE_URL`) |
| Backend runtime | Node.js, Express 4, TypeScript |
| ORM & database | Prisma 5, PostgreSQL |
| File uploads | Multer (local storage) |
| API validation | Zod |
| Backend testing | Jest, Supertest |
| Frontend unit testing | Jest, React Testing Library |
| E2E testing | Playwright |
| CI/CD | GitHub Actions |
| Tooling | ts-jest, ts-node-dev, Docker Compose (local DB) |

---

## Database Design

The persistence model centers on a **candidate** aggregate with one-to-many **education** and **experience** records.

### Tables

| Table | Purpose |
|--------|---------|
| `candidates` | Core profile: name, email, phone, address, CV path, timestamps |
| `candidate_education` | Academic history linked to a candidate |
| `candidate_experience` | Work history linked to a candidate |

### Design decisions

- **UUID primary keys** — generated with `@default(uuid())` for candidates and child rows; stable identifiers across services.
- **Relations** — `CandidateEducation` and `CandidateExperience` reference `candidates.id` via `candidate_id`.
- **Cascade deletes** — `onDelete: Cascade` on child relations so removing a candidate cleans related rows.
- **Prisma mappings** — `@map` / `@@map` align TypeScript models with `snake_case` columns and table names.
- **Naming convention** — **camelCase** in the API and Prisma client (e.g. `firstName`, `cvUrl`); **snake_case** in PostgreSQL (e.g. `first_name`, `cv_file_path`).
- **CV field mapping** — the API accepts `cvUrl`; the database stores `cv_file_path` via the mapper layer.

### Entity relationship (simplified)

```
candidates (1) ──────< candidate_education (N)
        │
        └──────────< candidate_experience (N)
```

For full column definitions and indexes, see [docs/db-schema.md](docs/db-schema.md).

---

## API Overview

Base path: `/api/v1`

The client follows an **upload-first workflow**: upload the CV, then create the candidate using the returned URL.

### `POST /api/v1/candidates/upload-cv`

| Aspect | Detail |
|--------|--------|
| **Purpose** | Upload a candidate CV (PDF or DOCX) |
| **Content-Type** | `multipart/form-data` (field: `file`) |
| **Storage** | Local filesystem → `backend/uploads/cvs/` |
| **Success** | `200 OK` |

```json
{
  "success": true,
  "url": "/uploads/cvs/generated-file.pdf"
}
```

Common errors: `400` (missing file), `413` (file too large), `415` (invalid format).

---

### `POST /api/v1/candidates`

| Aspect | Detail |
|--------|--------|
| **Purpose** | Create a candidate with optional education and experience arrays |
| **Content-Type** | `application/json` |
| **Prerequisite** | Valid `cvUrl` from the upload step |
| **Success** | `201 Created` |

```json
{
  "success": true,
  "candidateId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Candidate created successfully"
}
```

Common errors: `400` (validation), `409` (duplicate email).

---

**Full specification** (validation rules, error catalog, field limits): [docs/api-spec.md](docs/api-spec.md)

---

## Testing Strategy

Quality is enforced through a **testing pyramid**: fast unit tests at the base, integration tests in the middle, and fewer high-value E2E tests at the top.

```
              ┌─────────┐
              │   E2E   │  Playwright (browser, full stack)
              │  tests  │
           ┌──┴─────────┴──┐
           │  Integration  │  Jest + Supertest + Prisma + PostgreSQL
           │     tests     │
        ┌──┴───────────────┴──┐
        │       Unit tests      │  Jest + RTL (frontend) · Jest (backend)
        └───────────────────────┘
```

### Frontend unit tests

- **Location:** `frontend/src/tests/`
- **Stack:** Jest, React Testing Library, `ts-jest`
- **Focus:** `App`, `CandidateForm`, validation UX
- **Command:** `npm test -- --watchAll=false`

### Backend integration tests

- **Location:** `backend/src/tests/`
- **Stack:** Jest, Supertest, Prisma
- **Focus:** CV upload, candidate create, validation, conflict handling
- **Isolation:** global `beforeEach` cleanup via `backend/src/tests/setup.ts` (FK-safe `deleteMany`)
- **Command:** `npm test`

### Playwright E2E tests

- **Location:** `frontend/tests/e2e/`
- **Stack:** Playwright (Chromium)
- **Focus:** happy path and error scenarios in the browser
- **Requires:** backend on `:3010`, frontend on `:3000`
- **Command:** `npm run test:e2e` (from `frontend/`)

### Current testing status

| Suite | Tests (approx.) | Notes |
|--------|-----------------|--------|
| Backend (Jest) | 8 | Includes API + persistence checks |
| Frontend unit (Jest) | 4 | Component and form coverage |
| E2E (Playwright) | 2 | Full recruiter flows |

### Coverage

Coverage is generated in CI with Jest (`--coverage`) and uploaded as artifacts:

- `backend-coverage-report` — HTML, LCOV, text summary
- `frontend-coverage-report` — HTML, LCOV, text summary

Locally:

```bash
cd backend && npm test -- --coverage
cd frontend && npm test -- --watchAll=false --coverage
```

Backend coverage is strong on routes, services, and mappers; frontend unit coverage is growing (~50% lines on application code) with E2E compensating for UI integration paths.

---

## Continuous Integration

![CI](https://img.shields.io/badge/CI-passing-brightgreen)
![Tests](https://img.shields.io/badge/tests-passing-brightgreen)
![Coverage](https://img.shields.io/badge/coverage-80%25-yellow)

The pipeline is defined in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) and runs automatically on **every `push` and `pull_request`**.

### Pipeline stages

| Step | Description |
|------|-------------|
| **Environment** | `ubuntu-latest`, Node.js 20 LTS, npm cache |
| **PostgreSQL service** | Container with health checks; `DATABASE_URL` for Prisma |
| **Migrations** | `npx prisma migrate deploy` before backend tests |
| **Backend tests** | `npm test -- --coverage` |
| **Frontend unit tests** | `npm test -- --watchAll=false --coverage` |
| **E2E** | Start backend (`:3010`) and frontend (`:3000`), `wait-on`, Playwright |
| **Artifacts** | Coverage reports (always uploaded); Playwright traces/screenshots/videos on E2E failure |

### Key CI environment variables

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/testdb` |
| `REACT_APP_API_BASE_URL` | `http://localhost:3010` |

### Downloadable artifacts

| Artifact | When |
|----------|------|
| `backend-coverage-report` | After every run |
| `frontend-coverage-report` | After every run |
| `playwright-e2e-artifacts` | When E2E tests fail (HTML report, traces, screenshots, videos) |

### Badge placeholders

Replace shield URLs with your repository’s real CI and coverage badges once connected to GitHub:

```md
![CI](https://img.shields.io/badge/CI-passing-brightgreen)
![Tests](https://img.shields.io/badge/tests-passing-brightgreen)
![Coverage](https://img.shields.io/badge/coverage-80%25-yellow)
```

---

## Demo Data

### Purpose

The project includes a **demo seed** so you can populate the database instantly with realistic candidates, education history, and work experience. Use it for:

- **Local development** — work against meaningful data without manual entry
- **Quick demos** — show the ATS flow to stakeholders in minutes
- **Testing workflows** — validate UI and API behavior with a known dataset
- **Presentations** — repeatable, professional-looking sample profiles

Demo rows are identified by email addresses ending in `@demo.ats-lab.local`. Re-running the seed **only replaces demo candidates**; other tables (for example `User`) are left untouched.

### Command

Ensure PostgreSQL is running and migrations are applied, then:

```bash
cd backend
npm run seed
```

**Prerequisites**

```bash
cd backend
npx prisma migrate deploy   # if the schema is not yet applied
npm run seed
```

### What gets created

| Item | Count |
|------|--------|
| Demo candidates | 5 |
| Education entries | 1–2 per candidate |
| Experience entries | 1–3 per candidate |

Each profile includes a realistic CV path (for example `/uploads/cvs/john-doe-cv.pdf`). Seed logic lives in `backend/prisma/seed.ts` with data defined in `backend/prisma/data/candidates.ts`.

---

## Related documentation

| Document | Description |
|----------|-------------|
| [docs/user-story.md](docs/user-story.md) | Recruiter user story and acceptance criteria |
| [docs/api-spec.md](docs/api-spec.md) | Full API specification |
| [docs/db-schema.md](docs/db-schema.md) | Database schema reference |
| [docs/technical-tickets.md](docs/technical-tickets.md) | Implementation tickets |
| [docs/implementation-plan.md](docs/implementation-plan.md) | Delivery plan |

---

*Developed as part of the AI Master (AI4Devs) program — demonstrating full-stack delivery, test automation, and CI/CD best practices.*
