'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { authClient } from '@/lib/auth/client';
import { runAuthAction } from '@/lib/auth/run';

const inputClass =
  'mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20';

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'workspace'
  );
}

export function CreateWorkspaceForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const created = await runAuthAction(() =>
      authClient.organization.create({
        name,
        slug: slug || slugify(name),
        keepCurrentActiveOrganization: true,
      })
    );

    setPending(false);

    if (created.error) {
      setError(created.error);
      return;
    }

    setName('');
    setSlug('');
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor="new-workspace-name" className="block text-sm font-medium text-zinc-700">
          Name
        </label>
        <input
          id="new-workspace-name"
          name="name"
          type="text"
          required
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (!slug) {
              setSlug(slugify(event.target.value));
            }
          }}
          placeholder="Acme Labs"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="new-workspace-slug" className="block text-sm font-medium text-zinc-700">
          Slug
        </label>
        <input
          id="new-workspace-slug"
          name="slug"
          type="text"
          required
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          value={slug}
          onChange={(event) => setSlug(event.target.value)}
          placeholder="acme-labs"
          className={inputClass}
        />
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-50"
      >
        {pending ? 'Creating...' : 'Create another workspace'}
      </button>
    </form>
  );
}
