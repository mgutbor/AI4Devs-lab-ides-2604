import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import {
  demoCandidates,
  demoCandidateEmails,
} from './data/candidates';

dotenv.config();

const prisma = new PrismaClient();

async function clearDemoCandidates(): Promise<void> {
  await prisma.$transaction([
    prisma.candidateEducation.deleteMany({
      where: { candidate: { email: { in: demoCandidateEmails } } },
    }),
    prisma.candidateExperience.deleteMany({
      where: { candidate: { email: { in: demoCandidateEmails } } },
    }),
    prisma.candidate.deleteMany({
      where: { email: { in: demoCandidateEmails } },
    }),
  ]);
}

async function seedDemoCandidates(): Promise<number> {
  const created = await prisma.$transaction(
    demoCandidates.map((candidate) =>
      prisma.candidate.create({
        data: {
          firstName: candidate.firstName,
          lastName: candidate.lastName,
          email: candidate.email,
          phone: candidate.phone,
          address: candidate.address,
          cvFilePath: candidate.cvFilePath,
          education: {
            create: candidate.education.map((entry) => ({
              institution: entry.institution,
              degree: entry.degree,
              startDate: entry.startDate,
              endDate: entry.endDate,
            })),
          },
          experience: {
            create: candidate.experience.map((entry) => ({
              company: entry.company,
              position: entry.position,
              startDate: entry.startDate,
              endDate: entry.endDate,
              current: entry.current,
            })),
          },
        },
      }),
    ),
  );

  return created.length;
}

async function main(): Promise<void> {
  console.log('✅ Seeding database...');

  await clearDemoCandidates();
  const count = await seedDemoCandidates();

  console.log(`✅ Created ${count} demo candidates`);
  console.log('✅ Seed completed successfully');
}

main()
  .catch((error: unknown) => {
    console.error('❌ Seed failed');
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
