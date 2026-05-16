import dotenv from 'dotenv';
import prisma from '../lib/prisma';

dotenv.config();

export { prisma };
export default prisma;

/** Deletes all candidate-related rows in FK-safe order. */
export async function cleanDatabase(): Promise<void> {
  await prisma.$transaction([
    prisma.candidateEducation.deleteMany(),
    prisma.candidateExperience.deleteMany(),
    prisma.candidate.deleteMany(),
  ]);
}

export let isTestDatabaseAvailable = false;

beforeAll(async () => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    isTestDatabaseAvailable = true;
  } catch (error) {
    if (process.env.CI) {
      const detail = error instanceof Error ? `: ${error.message}` : '';
      throw new Error(
        `Database is unavailable in CI. Ensure PostgreSQL is running and DATABASE_URL is set${detail}`,
      );
    }

    isTestDatabaseAvailable = false;
    console.warn(
      'Database unavailable — persistence checks will be skipped. Start PostgreSQL with docker compose.',
    );
  }
});

beforeEach(async () => {
  if (!isTestDatabaseAvailable) {
    return;
  }
  await cleanDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});
