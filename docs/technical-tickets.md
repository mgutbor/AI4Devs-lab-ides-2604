# Ticket: ATS-DB-01 — Data Model Design and Migration for Candidates

## 1. Purpose
Create the PostgreSQL table structure and relationships to store candidate profiles, including personal data, contact information, resume attachments (CV), and their dynamic education and work experience history.

## 2. Technical Scope
- Database: PostgreSQL
- Tooling: Native project migration system (Prisma)

## 3. Detailed Implementation Tasks
- [ ] Create a new migration file named `XXXXX-create-candidates-tables.sql` (or ORM equivalent).
- [ ] Define the main `candidates` table with contact and audit fields.
- [ ] Define the `candidate_education` table with a `1:N` foreign key relationship pointing to `candidates`.
- [ ] Define the `candidate_experience` table with a `1:N` foreign key relationship pointing to `candidates`.
- [ ] Add a uniqueness constraint (`UNIQUE`) on the `email` field in the `candidates` table.
- [ ] Configure cascade deletion (`ON DELETE CASCADE`) so that deleting a candidate automatically purges their academic and professional history.
- [ ] Create performance indexes on `candidates(email)` and on the foreign keys of the education and experience tables.

## 4. DB Validation Rules
- `first_name` and `last_name`: VARCHAR(50), NOT NULL.
- `email`: VARCHAR(100), NOT NULL, UNIQUE.
- `start_date`: DATE, NOT NULL in history tables.

## 5. Error Cases and Handling
- **Duplication Error:** Attempting to insert an existing email must throw a unique constraint violation error (`23505` in Postgres).
- **Integrity Error:** Attempting to insert records into history tables with a non-existent `candidate_id` must throw a foreign key violation error (`23503`).

## 6. Security Considerations
- Do not store unencrypted sensitive personal data. If official IDs are required in the future, apply column-level encryption (standard fields remain unencrypted for this MVP).
- Database access must be strictly managed using securely configured environment variables.

## 7. Dependencies
- None (This is the foundational ticket for the module).

## 8. Testing Strategy
- Run the up migration (`up`) and verify that the schema reflects the design using a database GUI tool or ORM introspection commands.
- Run the down migration (`down` / rollback) and confirm that tables are completely removed without breaking global dependencies.

## 9. Definition of Done (DoD)
- Migration successfully executed in local and development environments.
- Tables created with correct data types, primary/foreign keys applied, and indexes operational.

---

# Ticket: ATS-BE-01 — Candidate Creation and CV Upload Endpoints

## 1. Purpose
Develop the business logic and API routes to enable recruiters to upload a physical resume (PDF/DOCX) and register all structured candidate information into the ATS.

## 2. Technical Scope
- Language/Framework: Node.js (Express)
- File Management: Multer middleware for disk storage using multer.
- Validation: Zod.

## 3. Detailed Implementation Tasks
- [ ] Create the DTO/Validation Schema for the candidate incoming payload.
- [ ] Implement the `POST /api/v1/candidates/upload-cv` route to process the file and Store uploaded CV files locally under backend/uploads/cvs, returning a accessible URL.
- [ ] Implement the main `POST /api/v1/candidates` route to accept the complete JSON payload containing candidate details and history.
- [ ] Create the `CandidateService` handling the business logic required to insert the candidate and natively run a transaction to insert their education and experience arrays.
- [ ] If authentication already exists in the repository. Otherwise, skip authentication implementation for this feature.

## 4. API Contracts

Canonical API contract:

See `/docs/api-spec.md`

Endpoints covered:

- POST /api/v1/candidates
- POST /api/v1/candidates/upload-cv

## 5. Validation Rules and Error Cases

- Required Fields: firstName, lastName, email, cvUrl.
- Data Format: Validate that email is a valid email address and phone complies with international phone patterns (e.g., E.164).

### HTTP Error Codes

- 400 Bad Request: Malformed payload or validation failures.
- 409 Conflict: Candidate email already exists.
- 413 Payload Too Large: Uploaded file exceeds the 5 MB limit.
- 415 Unsupported Media Type: Invalid file format.
- 500 Internal Server Error: Unexpected server-side error.

## 6. Security Considerations

- Sanitize text inputs (firstName, lastName, address) to prevent Cross-Site Scripting (XSS) and injection attacks.
- Validate the actual magic number/MIME type of the uploaded file (not just the extension) to guarantee it is strictly application/pdf or official Word document formats.

## 7. Dependencies

- Database ticket completed (ATS-DB-01).

## 8. Testing Strategy

- Write unit tests for CandidateService using mocks to isolate database interactions.
- Write integration tests (E2E) for controllers using tools like Supertest, verifying response status codes 201, 400, 409, 413, 415 and 500.

## 9. Definition of Done (DoD)

- Endpoints respond accurately matching the agreed contracts.
- Unit/Integration test coverage covers:
  - successful creation
  - duplicate email
  - invalid payload
  - invalid file upload
- Code is free of TypeScript compilation errors and passes the project linter.

---

# Ticket: ATS-FE-01 — Candidate Registration Form and CV Uploader Component

## 1. Purpose
Build the user interface allowing recruiters to fill out candidate profiles intuitively, dynamically add multiple work/academic history blocks, drag-and-drop their PDF/DOCX resumes, and submit all data securely to the backend.

## 2. Technical Scope
- Framework: React 18 + TypeScript (Create React App)
- Styling: Existing CSS strategy (App.css / component CSS)
- Forms: react-hook-form + zod
- API communication: fetch using REACT_APP_API_BASE_URL

## 3. Detailed Implementation Tasks
- [ ] Extend the existing App.tsx structure to include an "Add Candidate" button and candidate creation flow.
- [ ] Create the `CVUploader` component implementing a Drag-and-Drop file zone with visual upload progress/state.
- [ ] Create the structured `CandidateForm` component utilizing optimized controlled or native inputs.
- [ ] Implement dynamic array fields (using `useFieldArray` from react-hook-form) to allow recruiters to dynamically add/remove rows under Education and Work Experience sections.
- [ ] Connect the UI form to the API client services created in the backend ticket (`ATS-BE-01`).
- [ ] Add visual feedback (Toasts or notification banners) for both successful and failed operations.

## 4. Client-Side Validations (Zod/Form Schema)
- All required text fields must not be empty.
- Email format must be validated before allowing submission.
- Reject files exceeding 5MB or invalid extensions directly in the UI before hitting the network.
- Chronological date validation: If an end date is selected, it must be after the start date.

## 5. Accessibility and Responsiveness
- Ensure all input elements are linked to a descriptive `<label>` using `htmlFor`.
- Full keyboard navigation support (Tab indexing, Enter, and Space triggers on buttons/uploader elements).
- Use App.css or component-level CSS following existing project conventions.

## 6. Dependencies
- Backend endpoints fully operational on local/staging environment (`ATS-BE-01`).

## 7. Testing Strategy
- Component rendering and state tests using React Testing Library.
- Simulate complete user workflows: typing invalid data to trigger inline errors, dropping unsupported files, and mock successful API submissions to check success notifications.

## 8. Definition of Done (DoD)
- Fully functional user interface communicating correctly with the backend application.
- Responsive design verified across Mobile, Tablet, and Desktop screen widths.
- Zero errors or unhandled warnings in the browser console during happy path or edge case validation flows.