import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { CandidateController } from '../controllers/candidate.controller';
import { CandidateService } from '../services/candidate.service';
import { handleCvUpload } from '../middleware/upload.middleware';

export const createCandidatesRouter = (prisma: PrismaClient): Router => {
  const router = Router();
  const candidateService = new CandidateService(prisma);
  const candidateController = new CandidateController(candidateService);

  router.post('/upload-cv', handleCvUpload, candidateController.uploadCv);
  router.post('/', candidateController.create);

  return router;
};
