import { CreateCandidatePayload } from '../types/candidate';
import { API_BASE_URL } from './config';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface ApiResponse {
  success: boolean;
  message?: string;
  url?: string;
  candidateId?: string;
}

const parseResponse = async (response: Response): Promise<ApiResponse> => {
  const contentType = response.headers.get('content-type') ?? '';

  if (!contentType.includes('application/json')) {
    return { success: false, message: 'Unexpected server error' };
  }

  try {
    return (await response.json()) as ApiResponse;
  } catch {
    return { success: false, message: 'Unexpected server error' };
  }
};

const request = async (
  url: string,
  init: RequestInit,
): Promise<ApiResponse> => {
  let response: Response;

  try {
    response = await fetch(url, init);
  } catch {
    throw new ApiError(503, 'Unable to connect to server');
  }

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data.message ?? 'Unexpected server error',
    );
  }

  return data;
};

export const uploadCv = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);

  const data = await request(
    `${API_BASE_URL}/api/v1/candidates/upload-cv`,
    {
      method: 'POST',
      body: formData,
    },
  );

  if (!data.url) {
    throw new ApiError(500, 'Unexpected server error');
  }

  return data.url;
};

export const createCandidate = async (
  payload: CreateCandidatePayload,
): Promise<string> => {
  const data = await request(`${API_BASE_URL}/api/v1/candidates`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!data.candidateId) {
    throw new ApiError(500, 'Unexpected server error');
  }

  return data.candidateId;
};
