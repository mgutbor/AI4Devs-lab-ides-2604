import { CreateCandidateInput } from '../validators/candidate.schema';

const sanitizeText = (value: string): string =>
  value.trim().replace(/<[^>]*>/g, '');

const parseDate = (value: string): Date => new Date(`${value}T00:00:00.000Z`);

export interface CandidateCreateData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  cvFilePath: string;
  education: Array<{
    institution: string;
    degree: string;
    startDate: Date;
    endDate?: Date | null;
  }>;
  experience: Array<{
    company: string;
    position: string;
    startDate: Date;
    endDate?: Date | null;
    current: boolean;
  }>;
}

export const mapCreateCandidateInput = (
  input: CreateCandidateInput,
): CandidateCreateData => ({
  firstName: sanitizeText(input.firstName),
  lastName: sanitizeText(input.lastName),
  email: input.email.trim().toLowerCase(),
  phone: input.phone ?? null,
  address: input.address ? sanitizeText(input.address) : null,
  cvFilePath: input.cvUrl.trim(),
  education: (input.education ?? []).map((item) => ({
    institution: sanitizeText(item.institution),
    degree: sanitizeText(item.degree),
    startDate: parseDate(item.startDate),
    endDate: item.endDate ? parseDate(item.endDate) : null,
  })),
  experience: (input.experience ?? []).map((item) => ({
    company: sanitizeText(item.company),
    position: sanitizeText(item.position),
    startDate: parseDate(item.startDate),
    endDate: item.endDate ? parseDate(item.endDate) : null,
    current: item.current ?? false,
  })),
});
