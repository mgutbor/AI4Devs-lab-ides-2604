import { PrismaClient } from '@prisma/client';
import { CandidateCreateData } from '../mappers/candidate.mapper';

export class CandidateService {
  constructor(private readonly prisma: PrismaClient) {}

  async create(data: CandidateCreateData): Promise<{ candidateId: string }> {
    const candidate = await this.prisma.$transaction(async (tx) => {
      const created = await tx.candidate.create({
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone,
          address: data.address,
          cvFilePath: data.cvFilePath,
          education: {
            create: data.education.map((item) => ({
              institution: item.institution,
              degree: item.degree,
              startDate: item.startDate,
              endDate: item.endDate,
            })),
          },
          experience: {
            create: data.experience.map((item) => ({
              company: item.company,
              position: item.position,
              startDate: item.startDate,
              endDate: item.endDate,
              current: item.current,
            })),
          },
        },
      });

      return created;
    });

    return { candidateId: candidate.id };
  }
}
