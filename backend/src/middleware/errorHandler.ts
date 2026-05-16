import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import multer from 'multer';
import { AppError, isAppError } from '../types/errors';
import { normalizeUploadError } from './upload.middleware';

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (isAppError(err)) {
    res.status(err.statusCode).json({ success: false, message: err.message });
    return;
  }

  if (err instanceof ZodError) {
    const message = err.errors[0]?.message ?? 'Validation failed';
    res.status(400).json({ success: false, message });
    return;
  }

  if (err instanceof multer.MulterError) {
    const uploadError = normalizeUploadError(err);
    res
      .status(uploadError.statusCode)
      .json({ success: false, message: uploadError.message });
    return;
  }

  if (err instanceof Error && err.message === 'Invalid file format') {
    res
      .status(415)
      .json({ success: false, message: 'Invalid file format' });
    return;
  }

  if (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === 'P2002'
  ) {
    res
      .status(409)
      .json({ success: false, message: 'Candidate email already exists' });
    return;
  }

  console.error(err);
  res
    .status(500)
    .json({ success: false, message: 'Unexpected server error' });
};
