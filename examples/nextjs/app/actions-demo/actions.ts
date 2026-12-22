'use server';

export async function saveMember(
  formData: FormData
): Promise<{ errors?: Record<string, string | string[]> } | undefined> {
  const email = String(formData.get('email') ?? '');
  const role = String(formData.get('role') ?? '');

  if (!email.includes('@')) {
    return { errors: { email: 'That does not look like an email address.' } };
  }
  if (email.endsWith('@taken.dev')) {
    return { errors: { email: 'That address is already registered.' } };
  }

  await new Promise((resolve) => setTimeout(resolve, 800));
  void role;

  return undefined;
}

export type ProfileState =
  | { status: 'idle' }
  | { status: 'saved'; summary: string }
  | { status: 'rejected'; error: string };

export async function updateProfile(
  _prev: ProfileState,
  formData: FormData
): Promise<ProfileState> {
  const displayName = String(formData.get('displayName') ?? '').trim();
  const beta = formData.get('beta') === 'on';
  const priority = Number(formData.get('priority') ?? 0) || 0;
  const tags = formData.getAll('tags').map(String);

  await new Promise((resolve) => setTimeout(resolve, 800));

  if (displayName.toLowerCase() === 'haze') {
    return { status: 'rejected', error: 'That display name is reserved.' };
  }

  const summary = [
    displayName || '(unnamed)',
    beta ? 'beta channel' : 'stable channel',
    `${priority} stars`,
    tags.length > 0 ? tags.join(', ') : 'no tags',
  ].join(' · ');
  return { status: 'saved', summary };
}
