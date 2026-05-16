import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import multer, { FileFilterCallback } from 'multer';
import { Request, Response, NextFunction } from 'express';
import { AppError, isAppError } from '../types/errors';

export const CV_UPLOAD_DIR = path.join(process.cwd(), 'uploads', 'cvs');

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx']);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export const ensureCvUploadDir = (): void => {
  fs.mkdirSync(CV_UPLOAD_DIR, { recursive: true });
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureCvUploadDir();
    cb(null, CV_UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, `${randomUUID()}${extension}`);
  },
});

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback,
): void => {
  const extension = path.extname(file.originalname).toLowerCase();

  if (
    !ALLOWED_MIME_TYPES.has(file.mimetype) ||
    !ALLOWED_EXTENSIONS.has(extension)
  ) {
    cb(new AppError(415, 'Invalid file format'));
    return;
  }

  cb(null, true);
};

const cvUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
});

export const normalizeUploadError = (err: unknown): AppError => {
  if (isAppError(err)) {
    return err;
  }

  if (err instanceof multer.MulterError) {
    switch (err.code) {
      case 'LIMIT_FILE_SIZE':
        return new AppError(413, 'File exceeds maximum size');
      case 'LIMIT_UNEXPECTED_FILE':
        return new AppError(400, 'File is required');
      default:
        return new AppError(400, err.message);
    }
  }

  if (err instanceof Error && err.message === 'Invalid file format') {
    return new AppError(415, 'Invalid file format');
  }

  return new AppError(500, 'Unexpected server error');
};

export const handleCvUpload = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  cvUpload.single('file')(req, res, (err: unknown) => {
    if (err) {
      next(normalizeUploadError(err));
      return;
    }

    if (!req.file) {
      next(new AppError(400, 'File is required'));
      return;
    }

    next();
  });
};
