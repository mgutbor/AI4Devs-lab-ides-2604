import { z } from 'zod';

const e164PhoneRegex = /^\+[1-9]\d{1,14}$/;

const educationItemSchema = z
  .object({
    institution: z.string(),
    degree: z.string(),
    startDate: z.string(),
    endDate: z.string(),
  })
  .superRefine((data, ctx) => {
    const hasContent =
      data.institution.trim() ||
      data.degree.trim() ||
      data.startDate.trim();

    if (!hasContent) {
      return;
    }

    if (data.endDate && data.startDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'End date must be on or after start date',
        path: ['endDate'],
      });
    }
  });

const experienceItemSchema = z
  .object({
    company: z.string(),
    position: z.string(),
    startDate: z.string(),
    endDate: z.string(),
    current: z.boolean(),
  })
  .superRefine((data, ctx) => {
    const hasContent =
      data.company.trim() || data.position.trim() || data.startDate.trim();

    if (!hasContent) {
      return;
    }

    if (data.current && data.endDate.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Current experience cannot have an end date',
        path: ['endDate'],
      });
      return;
    }

    if (data.endDate && data.startDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'End date must be on or after start date',
        path: ['endDate'],
      });
    }
  });

export const candidateFormSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, { message: 'This field is required' })
    .max(50, { message: 'First name must be at most 50 characters' }),
  lastName: z
    .string()
    .trim()
    .min(1, { message: 'This field is required' })
    .max(50, { message: 'Last name must be at most 50 characters' }),
  email: z
    .string()
    .trim()
    .min(1, { message: 'This field is required' })
    .email({ message: 'Invalid email format' })
    .max(100, { message: 'Email must be at most 100 characters' }),
  phone: z
    .string()
    .refine(
      (value) => !value.trim() || e164PhoneRegex.test(value.trim()),
      { message: 'Phone must include country code (e.g. +34...)' },
    ),
  address: z.string(),
  cvUrl: z
    .string()
    .min(1, { message: 'Please upload a CV before submitting' }),
  education: z.array(educationItemSchema),
  experience: z.array(experienceItemSchema),
});

export type CandidateFormValues = z.infer<typeof candidateFormSchema>;
