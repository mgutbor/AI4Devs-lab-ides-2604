import { z } from 'zod';

const isValidCalendarDate = (value: string): boolean => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

const requiredString = (field: string, maxLength?: number) => {
  let schema = z
    .string({
      required_error: `${field} is required`,
      invalid_type_error: `${field} must be a string`,
    })
    .trim()
    .min(1, { message: `${field} is required` });

  if (maxLength !== undefined) {
    schema = schema.max(maxLength, {
      message: `${field} must be at most ${maxLength} characters`,
    });
  }

  return schema;
};

const dateStringSchema = (field: string) =>
  z
    .string({
      required_error: `${field} is required`,
      invalid_type_error: `${field} must be a string`,
    })
    .regex(/^\d{4}-\d{2}-\d{2}$/, {
      message: `${field} must be in YYYY-MM-DD format`,
    })
    .refine(isValidCalendarDate, {
      message: 'Invalid calendar date',
    });

const optionalDateStringSchema = (field: string) =>
  z
    .string({
      invalid_type_error: `${field} must be a string`,
    })
    .regex(/^\d{4}-\d{2}-\d{2}$/, {
      message: `${field} must be in YYYY-MM-DD format`,
    })
    .refine(isValidCalendarDate, {
      message: 'Invalid calendar date',
    })
    .optional()
    .nullable();

const educationItemSchema = z
  .object({
    institution: requiredString('Institution', 100),
    degree: requiredString('Degree', 100),
    startDate: dateStringSchema('Education start date'),
    endDate: optionalDateStringSchema('Education end date'),
  })
  .superRefine((data, ctx) => {
    if (data.endDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Education end date must be on or after start date',
        path: ['endDate'],
      });
    }
  });

const experienceItemSchema = z
  .object({
    company: requiredString('Company', 100),
    position: requiredString('Position', 100),
    startDate: dateStringSchema('Experience start date'),
    endDate: optionalDateStringSchema('Experience end date'),
    current: z
      .boolean({
        invalid_type_error: 'Current employment flag must be a boolean',
      })
      .optional()
      .default(false),
  })
  .superRefine((data, ctx) => {
    if (data.endDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Experience end date must be on or after start date',
        path: ['endDate'],
      });
    }
    if (data.current && data.endDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Current experience cannot have an end date',
        path: ['endDate'],
      });
    }
  });

export const createCandidateSchema = z.object({
  firstName: requiredString('First name', 50),
  lastName: requiredString('Last name', 50),
  email: z
    .string({
      required_error: 'Email is required',
      invalid_type_error: 'Email must be a string',
    })
    .trim()
    .min(1, { message: 'Email is required' })
    .email({ message: 'Invalid email format' })
    .max(100, { message: 'Email must be at most 100 characters' }),
  phone: z
    .string({
      invalid_type_error: 'Phone must be a string',
    })
    .regex(/^\+[1-9]\d{1,14}$/, { message: 'Invalid phone format' })
    .optional()
    .nullable(),
  address: z
    .string({
      invalid_type_error: 'Address must be a string',
    })
    .trim()
    .max(5000, { message: 'Address must be at most 5000 characters' })
    .optional()
    .nullable(),
  cvUrl: requiredString('CV URL'),
  education: z
    .array(educationItemSchema, {
      invalid_type_error: 'Education must be an array',
    })
    .optional()
    .default([]),
  experience: z
    .array(experienceItemSchema, {
      invalid_type_error: 'Experience must be an array',
    })
    .optional()
    .default([]),
});

export type CreateCandidateInput = z.infer<typeof createCandidateSchema>;
