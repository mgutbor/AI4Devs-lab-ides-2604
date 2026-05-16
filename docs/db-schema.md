# Database Schema — ATS Candidates Module

---

# Database Engine

PostgreSQL

---

# Naming Conventions

- API uses camelCase
- Database uses snake_case
- Prisma maps DB fields using @map and @@map

---

# Prisma Mapping

| DB Column | Prisma Field | API Field |
|---|---|---|
| first_name | firstName | firstName |
| cv_file_path | cvFilePath | cvUrl |

---

# Prisma Rules

- UUID generated with @default(uuid())
- created_at uses @default(now())
- updated_at uses @updatedAt

---

# Table: candidates

## Purpose
Stores the main candidate profile information.

---

## Columns

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK, NOT NULL | Unique candidate identifier |
| first_name | VARCHAR(50) | NOT NULL | Candidate first name |
| last_name | VARCHAR(50) | NOT NULL | Candidate last name |
| email | VARCHAR(100) | NOT NULL, UNIQUE | Candidate email |
| phone | VARCHAR(20) | NULL | Candidate phone number |
| address | TEXT | NULL | Candidate address |
| cv_file_path | TEXT | NOT NULL | Uploaded CV file path |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

---

## Indexes

| Index | Columns | Purpose |
|---|---|---|
| idx_candidates_email | email | Fast email lookup |

---

## Notes

- Email must be unique.
- CV files are stored locally under `/uploads/cvs`.
- UUID should be generated automatically.

---

# Table: candidate_education

## Purpose
Stores candidate academic history.

---

## Columns

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK, NOT NULL | Unique education record ID |
| candidate_id | UUID | FK, NOT NULL | References candidates(id) |
| institution | VARCHAR(100) | NOT NULL | School or university |
| degree | VARCHAR(100) | NOT NULL | Degree or certification |
| start_date | DATE | NOT NULL | Education start date |
| end_date | DATE | NULL | Education end date |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |

---

## Relationships

| Relation | Type |
|---|---|
| candidates → candidate_education | One-to-Many |

---

## Foreign Keys

| Column | References | On Delete |
|---|---|---|
| candidate_id | candidates(id) | CASCADE |

---

## Indexes

| Index | Columns |
|---|---|
| idx_candidate_education_candidate_id | candidate_id |

---

# Table: candidate_experience

## Purpose
Stores candidate work experience history.

---

## Columns

| Column | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK, NOT NULL | Unique experience record ID |
| candidate_id | UUID | FK, NOT NULL | References candidates(id) |
| company | VARCHAR(100) | NOT NULL | Company name |
| position | VARCHAR(100) | NOT NULL | Job title |
| start_date | DATE | NOT NULL | Employment start date |
| end_date | DATE | NULL | Employment end date |
| current | BOOLEAN | NOT NULL DEFAULT FALSE | Indicates current employment |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |

---

## Relationships

| Relation | Type |
|---|---|
| candidates → candidate_experience | One-to-Many |

---

## Foreign Keys

| Column | References | On Delete |
|---|---|---|
| candidate_id | candidates(id) | CASCADE |

---

## Indexes

| Index | Columns |
|---|---|
| idx_candidate_experience_candidate_id | candidate_id |

---

# Data Integrity Rules

| Rule | Description |
|---|---|
| Unique Email | Two candidates cannot share the same email |
| Required Names | first_name and last_name are mandatory |
| Valid FK | Education and experience require a valid candidate_id |
| Chronological Dates | end_date cannot be earlier than start_date |

---

# File Storage Strategy

| Item | Strategy |
|---|---|
| Storage type | Local filesystem |
| Physical directory | backend/uploads/cvs/ |
| Public URL format | `/uploads/cvs/<filename>` |
| Database storage | Only the file path is stored in DB |

---

# Future Improvements (Out of Scope)

- Candidate tags
- Skills table
- Multi-file attachments
- Cloud storage (AWS S3)
- Full-text search
- Soft deletes