import { HttpErrorResponse } from '@angular/common/http';

export function errorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    switch (error.status) {
      case 0:
        return 'Gateway unavailable. Check your connection.';
      case 401:
        return 'Session expired or credentials invalid. Sign in again.';
      case 403:
        return 'This operation is not authorized by the backend.';
      default:
        return typeof error.error?.detail === 'string'
          ? error.error.detail
          : `Request failed (${error.status}).`;
    }
  }
  return error instanceof Error ? error.message : 'Unexpected error';
}
