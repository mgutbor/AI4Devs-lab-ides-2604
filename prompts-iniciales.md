# Prompts e IDE utilizados

## IDE

- Cursor (3.2.16)

---

## Prompt 1 (Plan)

Read the following documentation files:

/docs/user-story.md
/docs/technical-tickets.md
/docs/api-spec.md
/docs/db-schema.md
/docs/implementation-plan.md

Analyze the repository structure and identify:

- backend framework
- frontend framework
- ORM/database tooling
- routing structure
- validation libraries
- testing setup
- upload/file handling strategy
- coding conventions

Do NOT generate code.

Explain how the implementation should adapt to the current architecture.

---

## Prompt 2 (Plan)

Based on the repository analysis, suggest improvements to:

/docs/technical-tickets.md
/docs/api-spec.md
/docs/db-schema.md

Keep the implementation simple and aligned with existing project conventions.

---

## Prompt 3 (Agent)

Apply the proposed documentation refinements to:

/docs/technical-tickets.md
/docs/api-spec.md
/docs/db-schema.md

Goals:

- Align all documents with the actual repository stack and conventions
- Remove architectural ambiguity
- Keep the implementation lightweight and MVP-oriented
- Ensure naming consistency across all documents
- Keep api-spec.md as the canonical API contract source

Important constraints:

- Do not over-engineer
- Keep the project simple for a lab environment
- Preserve the existing structure and readability of the documents
- Do not introduce new features outside current scope

Before editing:

1. Summarize the exact changes that will be applied
2. Highlight any potentially breaking documentation changes

---

## Prompt 4 (Agent)

Read the following documents carefully:

/docs/db-schema.md
/docs/technical-tickets.md
/docs/implementation-plan.md

First:
- Analyze the current Prisma setup and repository conventions
- Identify the existing schema.prisma structure
- Explain how the new candidate models should integrate with the current database schema

Do NOT generate code yet.

Then:
1. Explain the implementation strategy
2. List all files that will be modified or created
3. Identify any missing dependencies or setup requirements
4. Explain how migrations will be generated
5. Confirm naming conventions:
   - API uses camelCase
   - DB uses snake_case
   - Prisma uses @map and @@map

After the explanation, implement ONLY:
- Candidate model
- CandidateEducation model
- CandidateExperience model
- Prisma relationships
- Indexes and constraints
- Prisma migration files

Constraints:
- Follow existing repository conventions
- Keep implementation simple and MVP-oriented
- Do not modify unrelated files
- Do not implement backend routes or frontend yet

---

## Prompt 5 (Agent)

Read:
- /docs/api-spec.md
- /docs/technical-tickets.md
- Prisma schema

Implement backend layer for candidates module.

Focus ONLY on:
1. CandidateService
2. Zod validation schemas
3. API routes (Express)
4. CV upload endpoint (multer disk storage)
5. Mapping layer:
   - cvUrl (API) → cvFilePath (DB)
   - candidateId consistency
6. Error handling:
   - Prisma P2002 → 409
   - Validation → 400
   - File errors → 413/415

Constraints:
- Use Prisma client already in project
- Do NOT modify database schema
- Do NOT implement frontend
- Follow api-spec.md strictly

Before coding:
- explain architecture of service layer
- explain file structure to be created

---

## Prompt 6 (Agent)

Read:
- /docs/api-spec.md
- backend routes implementation

Implement frontend candidate creation flow.

Requirements:
1. React form using existing App.tsx structure
2. CV upload first (upload-cv endpoint)
3. Then POST /candidates with returned cvUrl
4. Use fetch (no axios unless already in repo)
5. Handle all API errors:
   - 400 validation
   - 409 duplicate email
   - 413 file too large
   - 415 invalid file type

Constraints:
- Do NOT modify backend
- Do NOT introduce new UI frameworks
- Use existing CSS system

Before coding:
- explain component structure
- explain data flow between upload → create

---

## Prompt 7 (Agent)

Perform a full integration review and final polish.

Check consistency across:

- /docs/api-spec.md
- backend implementation
- frontend implementation

Tasks:

1. Verify API contract consistency:
   - candidateId naming
   - cvUrl usage
   - error response formats

2. Ensure upload flow is stable:
   - upload-cv → create candidate

3. Fix any inconsistencies:
   - duplicate API base configuration (proxy vs env var)
   - error handling mismatches
   - unused or redundant code

4. Ensure frontend UX:
   - loading states exist for upload and submit
   - proper disabling of submit when invalid

Constraints:
- Do not introduce new features
- Do not change architecture
- Only fix inconsistencies and polish

Before making changes:
- list all detected inconsistencies
- explain fixes briefly

---

## Prompt 8 (Agent)

Set up a complete testing infrastructure for the project including:

- Backend: Jest + Supertest (integration/E2E API tests)
- Frontend: Jest + Playwright (UI + end-to-end browser tests)

The goal is to implement professional testing coverage for the candidate flow:

1. Upload CV
2. Create Candidate
3. Store in DB (backend validation via Prisma)
4. Display success in UI

---

# BACKEND REQUIREMENTS (Jest + Supertest)

## Setup
- Configure Jest in backend
- Use ts-jest for TypeScript support
- Configure Supertest to test Express app

## IMPORTANT
- Export Express app from backend/src/index.ts without listening when imported in tests
- Keep server startup separate from app creation

## Tests to implement

Create folder:
backend/src/tests/

### 1. candidates.e2e.test.ts

Cover full API flow:

- POST /api/v1/candidates/upload-cv
  - success: 200, returns url
  - invalid file: 415
  - missing file: 400

- POST /api/v1/candidates
  - success: 201, returns candidateId
  - duplicate email: 409
  - invalid email: 400
  - missing cvUrl: 400

### 2. DB validation (via Prisma mock or real DB if available)
- Ensure candidate is persisted correctly
- Validate cv_file_path is stored

---

# FRONTEND REQUIREMENTS (Jest + Playwright)

## Setup
- Configure Jest for unit tests (React Testing Library if needed)
- Configure Playwright for E2E browser testing

## Tests to implement

Create folder:
frontend/tests/

---

## 1. Playwright E2E test: candidate-flow.spec.ts

Simulate real user flow:

### Steps:
1. Open http://localhost:3000
2. Click "Add Candidate"
3. Upload CV (use test fixture file)
4. Fill form fields:
   - firstName
   - lastName
   - email
   - phone
   - address
5. Submit form
6. Verify success message is displayed
7. Verify candidateId appears on dashboard

---

## 2. Playwright error scenario test

- Try uploading invalid file (e.g. .mp3 or .txt)
- Verify error message appears
- Verify submit button stays disabled

---

## OPTIONAL FRONTEND UNIT TESTS (Jest)

- CandidateForm renders correctly
- Validation errors appear when fields are invalid
- Submit button disables when form invalid

---

# GLOBAL REQUIREMENTS

## Do NOT:
- change backend business logic
- change API contracts
- introduce new frameworks besides Jest, Supertest, Playwright
- modify production behavior

## Do:
- ensure tests run in isolation
- mock external dependencies if needed (file system, uploads)
- keep tests deterministic

---

# TEST DATA

Use stable test candidate:

{
  "firstName": "Test",
  "lastName": "User",
  "email": "test@example.com"
}

---

# EXPECTED OUTPUT

After implementation:

- npm run test (backend) runs Jest + Supertest
- npm run test:e2e (frontend) runs Playwright
- tests cover success + error flows
- full candidate lifecycle is validated end-to-end

---

# IMPORTANT

Before coding:
1. Explain proposed testing architecture
2. List required dependencies
3. Ensure separation between unit, integration, and E2E tests

---

## Prompt 9 (Agent)

You are working in an existing full-stack repository with:

- Backend: Node.js + Express + Prisma + Jest + Supertest
- Frontend: React (CRA) + Jest + React Testing Library + Playwright E2E
- Backend runs on http://localhost:3010
- Frontend runs on http://localhost:3000
- Playwright E2E tests depend on both services running

Your task is to implement a complete GitHub Actions CI pipeline.

---

## GOAL

Create a CI workflow that runs automatically on every push and pull request to the repository and executes:

1. Backend tests (Jest + Supertest)
2. Frontend unit tests (Jest + React Testing Library)
3. Frontend E2E tests (Playwright)

---

## REQUIREMENTS

### 1. Create GitHub Actions workflow

Create file:

.github/workflows/ci.yml

It must:

- Trigger on:
  - push
  - pull_request

---

### 2. CI execution strategy

Because this is a full-stack project, you MUST:

#### Step A — Setup environment
- Use ubuntu-latest
- Install Node.js (use LTS version)
- Enable caching for npm

#### Step B — Install dependencies

Install dependencies separately:

- backend
- frontend

---

### 3. Database requirement

Backend uses Prisma + PostgreSQL.

You must:

- Spin up a PostgreSQL service in GitHub Actions
- Use env var:

  DATABASE_URL=postgresql://postgres:postgres@localhost:5432/testdb

- Run:
  npx prisma migrate deploy

before running backend tests

---

### 4. Backend tests step

Run:

cd backend
npm install
npm test

---

### 5. Frontend unit tests step

Run:

cd frontend
npm install
npm test -- --watchAll=false

---

### 6. Playwright E2E tests step

IMPORTANT:

Playwright needs both servers running.

You must:

- Start backend in background (port 3010)
- Start frontend in background (port 3000)
- Wait until both are ready before running tests

Then run:

cd frontend
npm run test:e2e

---

### 7. Service coordination

Use a reliable method to wait for services:

- Either `wait-on`
- or bash loops checking ports

Ensure:

- backend is reachable on :3010
- frontend is reachable on :3000

---

### 8. Environment variables

Frontend must use:

REACT_APP_API_BASE_URL=http://localhost:3010

Backend must use:

DATABASE_URL from GitHub Actions postgres service

---

## OUTPUT EXPECTED

You must create:

- .github/workflows/ci.yml

No other changes unless strictly necessary.

---

## SUCCESS CRITERIA

Pipeline must:

✔ Run on every push
✔ Start PostgreSQL service
✔ Run backend tests successfully
✔ Run frontend tests successfully
✔ Run Playwright E2E successfully
✔ Fail if any test fails

---

## CONSTRAINTS

- Do NOT remove existing scripts
- Do NOT change application logic unless required
- Do NOT simplify to only backend or only frontend
- This must be a full CI pipeline for full-stack validation

---

Build it clean, production-grade, and stable for CI execution.

---

## Prompt 10 (Agent)

You are working on a Node.js + Express + Prisma backend using Jest + Supertest integration tests.

The current tests use a real PostgreSQL database through Prisma, but the database state is NOT isolated between tests.

Your task is to implement proper database isolation for backend tests.

---

## 🎯 GOAL

Ensure every backend test runs against a clean database state.

Tests must become:

- deterministic
- isolated
- CI-safe
- order-independent

---

## CURRENT STACK

- Prisma ORM
- PostgreSQL
- Jest
- Supertest
- backend/src/tests/*.test.ts

---

## REQUIREMENTS

### 1. Create reusable Prisma test cleanup utility

Create:

backend/src/tests/setup.ts

This file must:

- import PrismaClient
- export a shared prisma instance
- implement database cleanup helpers

---

### 2. Implement full cleanup before each test

Before each test:

Delete ALL records from:

- candidate_education
- candidate_experience
- candidates

IMPORTANT:

Respect FK constraints order.

Use Prisma deleteMany().

---

### 3. Integrate cleanup globally with Jest

Configure Jest so cleanup runs automatically before every test suite or test.

Preferred approach:

- setupFilesAfterEnv
- or global beforeEach()

Do NOT duplicate cleanup code inside every test file.

---

### 4. Keep Prisma connection stable

Avoid creating multiple PrismaClient instances.

Use a singleton/shared instance for tests.

---

### 5. Prevent hanging Jest processes

Ensure Prisma disconnects properly after all tests finish.

Implement:

afterAll(async () => {
  await prisma.$disconnect();
});

---

### 6. Do NOT change application behavior

This task is ONLY about test isolation.

Do not modify:

- routes
- services
- controllers
- frontend

unless strictly necessary.

---

## EXPECTED RESULT

Tests should be able to:

- create same email repeatedly across different tests
- run in any order
- run safely in CI
- pass consistently

---

## OUTPUT EXPECTED

Only modify:

- backend/src/tests/setup.ts
- backend/jest.config.js
- test files only if strictly required

Keep implementation clean and production-grade.