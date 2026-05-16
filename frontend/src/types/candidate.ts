export interface EducationEntry {
  institution: string;
  degree: string;
  startDate: string;
  endDate?: string | null;
}

export interface ExperienceEntry {
  company: string;
  position: string;
  startDate: string;
  endDate?: string | null;
  current: boolean;
}

export interface CandidateFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  education: EducationEntry[];
  experience: ExperienceEntry[];
}

export interface CreateCandidatePayload {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  cvUrl: string;
  education: Array<{
    institution: string;
    degree: string;
    startDate: string;
    endDate?: string | null;
  }>;
  experience: Array<{
    company: string;
    position: string;
    startDate: string;
    endDate?: string | null;
    current: boolean;
  }>;
}
