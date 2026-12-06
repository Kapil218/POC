"use client";

import { useActionState } from "react";
import { createProduct, type FormState } from "../server/actions";

const initial: FormState = { ok: false, message: "" };

export function ProductForm() {
  const [state, action, pending] = useActionState(createProduct, initial);

  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1.5 text-sm leading-5 font-medium">
        Name
        <input
          name="name"
          required
          minLength={2}
          maxLength={80}
          className="rounded border px-3 py-2 text-sm leading-5 font-normal"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded border px-4 py-2 text-sm leading-5 font-medium disabled:opacity-50"
      >
        {pending ? "Adding..." : "Add product"}
      </button>
      <p role="status" className="text-sm leading-5">
        {state.message}
      </p>
    </form>
  );
}
