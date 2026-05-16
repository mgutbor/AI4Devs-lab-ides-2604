import request from 'supertest';
import path from 'path';
import fs from 'fs';
import { randomUUID } from 'crypto';
import { app } from '../app';
import prisma, { isTestDatabaseAvailable } from './setup';

const uploadPath = '/api/v1/candidates/upload-cv';
const createPath = '/api/v1/candidates';
const pdfFixturePath = path.join(__dirname, 'fixtures', 'sample.pdf');

const uniqueEmail = (): string => `e2e-test-${randomUUID()}@example.com`;

const uploadValidCv = async (): Promise<string> => {
  const response = await request(app)
    .post(uploadPath)
    .attach('file', pdfFixturePath);

  expect(response.status).toBe(200);
  return response.body.url as string;
};

describe('Candidates API E2E', () => {
  beforeAll(() => {
    fs.mkdirSync(path.dirname(pdfFixturePath), { recursive: true });
    if (!fs.existsSync(pdfFixturePath)) {
      fs.writeFileSync(pdfFixturePath, '%PDF-1.4 test fixture');
    }
  });

  describe('POST /api/v1/candidates/upload-cv', () => {
    it('returns 200 and url for a valid PDF upload', async () => {
      const response = await request(app)
        .post(uploadPath)
        .attach('file', pdfFixturePath);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        url: expect.stringMatching(/^\/uploads\/cvs\/.+\.pdf$/),
      });
    });

    it('returns 415 for an invalid file type', async () => {
      const response = await request(app)
        .post(uploadPath)
        .attach('file', Buffer.from('plain text'), {
          filename: 'resume.txt',
          contentType: 'text/plain',
        });

      expect(response.status).toBe(415);
      expect(response.body).toEqual({
        success: false,
        message: 'Invalid file format',
      });
    });

    it('returns 400 when file is missing', async () => {
      const response = await request(app).post(uploadPath);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        success: false,
        message: 'File is required',
      });
    });
  });

  describe('POST /api/v1/candidates', () => {
    it('returns 201 and candidateId on success', async () => {
      const cvUrl = await uploadValidCv();
      const email = uniqueEmail();

      const response = await request(app).post(createPath).send({
        firstName: 'Test',
        lastName: 'User',
        email,
        phone: '+34123456789',
        address: 'Madrid, Spain',
        cvUrl,
        education: [
          {
            institution: 'Test University',
            degree: 'Computer Science',
            startDate: '2018-09-01',
            endDate: '2022-06-30',
          },
        ],
        experience: [
          {
            company: 'Test Corp',
            position: 'Developer',
            startDate: '2022-07-01',
            endDate: null,
            current: true,
          },
        ],
      });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        success: true,
        candidateId: expect.any(String),
        message: 'Candidate created successfully',
      });

      if (isTestDatabaseAvailable) {
        const stored = await prisma.candidate.findUnique({
          where: { id: response.body.candidateId },
          include: { education: true, experience: true },
        });

        expect(stored).not.toBeNull();
        expect(stored?.firstName).toBe('Test');
        expect(stored?.lastName).toBe('User');
        expect(stored?.email).toBe(email);
        expect(stored?.cvFilePath).toBe(cvUrl);
        expect(stored?.education).toHaveLength(1);
        expect(stored?.experience).toHaveLength(1);
      }
    });

    it('returns 409 when email already exists', async () => {
      const cvUrl = await uploadValidCv();
      const email = uniqueEmail();

      const payload = {
        firstName: 'Test',
        lastName: 'User',
        email,
        cvUrl,
      };

      await request(app).post(createPath).send(payload).expect(201);

      const duplicate = await request(app).post(createPath).send(payload);

      expect(duplicate.status).toBe(409);
      expect(duplicate.body).toEqual({
        success: false,
        message: 'Candidate email already exists',
      });
    });

    it('returns 400 for invalid email format', async () => {
      const cvUrl = await uploadValidCv();

      const response = await request(app).post(createPath).send({
        firstName: 'Test',
        lastName: 'User',
        email: 'not-an-email',
        cvUrl,
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid email format');
    });

    it('returns 400 when cvUrl is missing', async () => {
      const response = await request(app).post(createPath).send({
        firstName: 'Test',
        lastName: 'User',
        email: uniqueEmail(),
        cvUrl: '',
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(typeof response.body.message).toBe('string');
    });
  });
});
