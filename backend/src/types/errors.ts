export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export const isAppError = (err: unknown): err is AppError =>
  err instanceof AppError ||
  (typeof err === 'object' &&
    err !== null &&
    (err as AppError).name === 'AppError' &&
    typeof (err as AppError).statusCode === 'number' &&
    typeof (err as AppError).message === 'string');
