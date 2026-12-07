"use client";

import { useActionState, useId } from "react";
import { createProduct, type FormState } from "../server/actions";

const initial: FormState = { ok: false, message: "" };

export function ProductForm() {
  const [state, action, pending] = useActionState(createProduct, initial);
  const statusId = useId();
  const hasError = !state.ok && Boolean(state.message);

  return (
    <form action={action} className="space-y-2">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Name
          <input
            name="name"
            required
            minLength={2}
            maxLength={80}
            aria-invalid={hasError || undefined}
            aria-describedby={state.message ? statusId : undefined}
            className="rounded border px-3 py-2 text-sm font-normal"
          />
        </label>
        <button type="submit" disabled={pending} className="btn">
          {pending ? "Adding..." : "Add product"}
        </button>
      </div>
      <p
        id={statusId}
        role="status"
        className={
          state.message
            ? hasError
              ? "text-sm text-red-600 dark:text-red-400"
              : "text-muted"
            : "sr-only"
        }
      >
        {state.message}
      </p>
    </form>
  );
}
