import { Request, Response, NextFunction } from 'express';
import { CandidateService } from '../services/candidate.service';
import { createCandidateSchema } from '../validators/candidate.schema';
import { mapCreateCandidateInput } from '../mappers/candidate.mapper';
import { AppError } from '../types/errors';

export class CandidateController {
  constructor(private readonly candidateService: CandidateService) {}

  create = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const payload = createCandidateSchema.parse(req.body);
      const data = mapCreateCandidateInput(payload);
      const { candidateId } = await this.candidateService.create(data);

      res.status(201).json({
        success: true,
        candidateId,
        message: 'Candidate created successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  uploadCv = (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (!req.file) {
        next(new AppError(400, 'File is required'));
        return;
      }

      const url = `/uploads/cvs/${req.file.filename}`;

      res.status(200).json({
        success: true,
        url,
      });
    } catch (error) {
      next(error);
    }
  };
}
