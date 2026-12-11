import { HttpErrorResponse } from '@angular/common/http';

/** Turns an HTTP error into a Danish message that can be shown to the user. */
export function apiErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'Kan ikke få kontakt til backend. Er den startet med "npm start" i Backend-mappen?';
    }
    const body: unknown = error.error;
    if (typeof body === 'object' && body !== null && 'error' in body) {
      const inner = (body as { error: { message?: unknown } }).error;
      if (typeof inner.message === 'string') return inner.message;
    }
  }
  return 'Der skete en uventet fejl. Prøv igen.';
}
