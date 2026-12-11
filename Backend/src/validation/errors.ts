/** An error that is sent to the client as { error: { code, message } }. Messages are in Danish. */
export class AppError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function validationError(message: string): AppError {
  return new AppError(400, 'VALIDATION_ERROR', message);
}

export function notFound(message: string): AppError {
  return new AppError(404, 'NOT_FOUND', message);
}
