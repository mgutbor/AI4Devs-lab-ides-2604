# API Specification — Candidates Module

---

# Base URL

```http
/api/v1
```

---

# Typical Client Flow

1. Upload CV using:
POST /api/v1/candidates/upload-cv

2. Receive uploaded file URL

3. Create candidate using:
POST /api/v1/candidates

4. Send returned URL as:
cvUrl

---

# 1. Create Candidate

## Endpoint

```http
POST /api/v1/candidates
```

## Description

Creates a new candidate in the ATS system.

---

## Request Headers

| Header | Value |
|---|---|
| Content-Type | application/json |

---

## Request Body

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phone": "+34123456789",
  "address": "Madrid, Spain",
  "cvUrl": "/uploads/cvs/john-doe-cv.pdf",
  "education": [
    {
      "institution": "MIT",
      "degree": "Computer Science",
      "startDate": "2018-09-01",
      "endDate": "2022-06-30"
    }
  ],
  "experience": [
    {
      "company": "Google",
      "position": "Software Engineer",
      "startDate": "2022-07-01",
      "endDate": null,
      "current": true
    }
  ]
}
```

---

## Validation Rules

| Field | Rules |
|---|---|
| firstName | Required, max 50 chars |
| lastName | Required, max 50 chars |
| email | Required, valid email |
| phone | Optional, valid phone format |
| cvUrl | Required |
| education | Optional array |
| experience | Optional array |

---

## Success Response

### 201 Created

```json
{
  "success": true,
  "candidateId": "uuid",
  "message": "Candidate created successfully"
}
```

---

## Error Responses

### 400 Bad Request

```json
{
  "success": false,
  "message": "Invalid email format"
}
```

### 409 Conflict

```json
{
  "success": false,
  "message": "Candidate email already exists"
}
```

### 500 Internal Server Error

```json
{
  "success": false,
  "message": "Unexpected server error"
}
```

---

# 2. Upload CV

## Endpoint

```http
POST /api/v1/candidates/upload-cv
```

---

## Description

Uploads a candidate CV file (PDF or DOCX) and stores it locally on the server.

---

## Storage Strategy

| Item | Value |
|---|---|
| Storage type | Local filesystem |
| Physical directory | backend/uploads/cvs/ |
| Public URL format | /uploads/cvs/<filename> |

Only the public file path is stored in the database.

---

## Request

### Content-Type

```http
multipart/form-data
```

### Form Data

| Field | Type |
|---|---|
| file | PDF/DOCX |

---

## Validation Rules

- Max file size: 5MB
- Allowed formats:
  - application/pdf
  - application/vnd.openxmlformats-officedocument.wordprocessingml.document

---

## Success Response

### 200 OK

```json
{
  "success": true,
  "url": "/uploads/cvs/generated-file.pdf"
}
```

---

## Error Responses

### 400 Bad Request

```json
{
  "success": false,
  "message": "File is required"
}

```

### 413 Payload Too Large

```json
{
  "success": false,
  "message": "File exceeds maximum size"
}
```

### 415 Unsupported Media Type

```json
{
  "success": false,
  "message": "Invalid file format"
}
```