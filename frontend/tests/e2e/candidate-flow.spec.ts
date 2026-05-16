import path from 'path';
import { test, expect } from '@playwright/test';

const pdfFixture = path.resolve(
  __dirname,
  '../../../backend/src/tests/fixtures/sample.pdf',
);

test.describe('Candidate creation flow', () => {
  test.beforeEach(async ({ request }) => {
    const health = await request.get('http://localhost:3010/');
    expect(health.ok()).toBeTruthy();
  });

  test('uploads CV, creates candidate, and shows success on dashboard', async ({
    page,
  }) => {
    const uniqueEmail = `e2e-playwright-${Date.now()}@example.com`;

    await page.goto('/');

    await page.getByRole('button', { name: /add candidate/i }).click();

    await expect(
      page.getByRole('heading', { name: /add candidate/i }),
    ).toBeVisible();

    await Promise.all([
      page.waitForResponse(
        (response) =>
          response.url().includes('/api/v1/candidates/upload-cv') &&
          response.request().method() === 'POST' &&
          response.status() === 200,
      ),
      page.locator('#cv-file-input').setInputFiles(pdfFixture),
    ]);

    await expect(page.getByText(/uploaded:/i)).toBeVisible();

    await page.locator('#firstName').fill('Test');
    await page.locator('#lastName').fill('User');
    await page.locator('#email').fill(uniqueEmail);
    await page.locator('#phone').fill('+34123456789');
    await page.locator('#address').fill('Madrid, Spain');

    const [createResponse] = await Promise.all([
      page.waitForResponse(
        (response) =>
          response.url().includes('/api/v1/candidates') &&
          !response.url().includes('upload-cv') &&
          response.request().method() === 'POST',
      ),
      page.getByRole('button', { name: /create candidate/i }).click(),
    ]);

    expect(createResponse.status()).toBe(201);

    await expect(page.getByText(/last candidate created:/i)).toBeVisible({
      timeout: 15_000,
    });

    const body = await createResponse.json();
    await expect(
      page.getByText(new RegExp(body.candidateId, 'i')),
    ).toBeVisible();
  });
});
