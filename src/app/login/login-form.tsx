"use client";

import { useActionState } from "react";

export type LoginState = { error: string };

export function LoginForm({
  action,
  next,
  initialError,
}: {
  action: (prev: LoginState, formData: FormData) => Promise<LoginState>;
  next: string;
  initialError?: string;
}) {
  const [state, formAction, pending] = useActionState(action, { error: "" });
  const errorMessage = state.error || initialError || "";

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />

      {errorMessage && (
        <p
          role="alert"
          className="rounded border border-red-300 px-3 py-2 text-sm text-red-700 dark:border-red-800 dark:text-red-400"
        >
          {errorMessage}
        </p>
      )}

      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={Boolean(errorMessage) || undefined}
          className="rounded border px-3 py-2 text-sm font-normal"
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={Boolean(errorMessage) || undefined}
          className="rounded border px-3 py-2 text-sm font-normal"
        />
      </label>

      <button
        type="submit"
        disabled={pending}
        className="rounded border px-4 py-2 text-sm font-medium disabled:opacity-50"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
