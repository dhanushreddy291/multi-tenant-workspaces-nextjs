'use server';

import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth/server';

export async function signUpWithEmail(
  _prevState: { error: string } | null,
  formData: FormData
) {
  const email = String(formData.get('email') ?? '').trim();
  const name = String(formData.get('name') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  if (!email || !name || !password) {
    return { error: 'Name, email, and password are required.' };
  }

  const { data, error } = await auth.signUp.email({ email, name, password });

  if (error) {
    return { error: error.message || 'Failed to create account.' };
  }

  if (data?.user && !data.user.emailVerified) {
    redirect(`/auth/verify-email?email=${encodeURIComponent(email)}`);
  }

  redirect('/onboarding');
}
