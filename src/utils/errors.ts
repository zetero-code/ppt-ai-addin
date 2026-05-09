export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public originalError?: unknown
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function formatError(err: unknown): string {
  if (err instanceof AppError) return err.message;
  if (err instanceof Error) return err.message;
  return 'An unknown error occurred';
}

export function isOfficeError(err: unknown): boolean {
  if (err && typeof err === 'object' && 'code' in err) return true;
  return false;
}
