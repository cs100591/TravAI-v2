export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public recoverable: boolean = true
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function handleAsyncError<T>(
  promise: Promise<T>,
  fallback: T,
  context?: string
): Promise<T> {
  return promise.catch((error) => {
    const message = context 
      ? `[${context}] ${error.message}` 
      : error.message;
    console.error(message);
    return fallback;
  });
}

export function logError(context: string, error: unknown): void {
  if (error instanceof Error) {
    console.error(`[${context}]`, error.message, error.stack);
  } else {
    console.error(`[${context}]`, error);
  }
}
