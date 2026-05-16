import path from 'path';
import { test, expect } from '@playwright/test';

const invalidFixture = path.join(__dirname, '../fixtures/invalid.txt');

test.describe('Candidate form error handling', () => {
  test('shows upload error and keeps submit disabled for invalid file', async ({
    page,
  }) => {
    await page.goto('/');

    await page.getByRole('button', { name: /add candidate/i }).click();

    await page.locator('#cv-file-input').setInputFiles(invalidFixture);

    await expect(page.getByText(/invalid file format/i)).toBeVisible();

    await page.locator('#firstName').fill('Test');
    await page.locator('#lastName').fill('User');
    await page.locator('#email').fill('test@example.com');

    const submitButton = page.getByRole('button', { name: /create candidate/i });
    await expect(submitButton).toBeDisabled();
  });
});
