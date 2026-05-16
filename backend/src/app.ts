import express from 'express';
import path from 'path';
import cors from 'cors';
import prisma from './lib/prisma';
import { createCandidatesRouter } from './routes/candidates.routes';
import { errorHandler } from './middleware/errorHandler';
import { ensureCvUploadDir } from './middleware/upload.middleware';

ensureCvUploadDir();

export const createApp = (): express.Application => {
  const app = express();

  app.use(
    cors({
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
    }),
  );
  app.use(express.json());
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
  app.use('/api/v1/candidates', createCandidatesRouter(prisma));

  app.get('/', (_req, res) => {
    res.send('Hola LTI!');
  });

  app.use(errorHandler);

  return app;
};

export const app = createApp();
