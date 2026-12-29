import { getAuthErrorMessage } from '@/lib/auth/errors';

export async function runAuthAction<T>(
  action: () => Promise<{ data: T; error: { message?: string } | null }>
): Promise<{ data: T | null; error: string | null }> {
  try {
    const { data, error } = await action();

    if (error) {
      return { data: null, error: error.message || 'The request failed.' };
    }

    return { data, error: null };
  } catch (error) {
    return { data: null, error: getAuthErrorMessage(error, 'The request failed.') };
  }
}
