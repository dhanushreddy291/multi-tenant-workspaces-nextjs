'use client';

import { useActionState } from 'react';
import { createProject, type ProjectFormState } from '@/app/actions/projects';

const inputClass =
  'mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20';

export function CreateProjectForm() {
  const [state, formAction, pending] = useActionState<ProjectFormState, FormData>(
    createProject,
    { error: null }
  );

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
    >
      <h2 className="text-base font-semibold tracking-tight">New project</h2>
      <p className="mt-1 text-sm text-zinc-600">
        Projects are stored with the active workspace ID.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="project-name" className="block text-sm font-medium text-zinc-700">
            Name
          </label>
          <input
            id="project-name"
            name="name"
            type="text"
            required
            placeholder="Website redesign"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="project-description" className="block text-sm font-medium text-zinc-700">
            Description
          </label>
          <input
            id="project-description"
            name="description"
            type="text"
            placeholder="Optional details"
            className={inputClass}
          />
        </div>
      </div>

      {state?.error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {state.error}
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-4 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? 'Creating...' : 'Create project'}
      </button>
    </form>
  );
}
