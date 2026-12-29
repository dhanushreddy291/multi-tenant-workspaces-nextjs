import { isAuthError } from '@neon/auth/next';

export function getAuthErrorMessage(error: unknown, fallback: string): string {
  if (isAuthError(error)) {
    return error.message || fallback;
  }

  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    return error.message;
  }

  return fallback;
}
