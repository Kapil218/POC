"use client";

import { useActionState } from "react";
import { createProduct, type FormState } from "../server/actions";

const initial: FormState = { ok: false, message: "" };

export function ProductForm() {
  const [state, action, pending] = useActionState(createProduct, initial);
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <label className="flex flex-col">
        Name
        <input name="name" required minLength={2} maxLength={80} className="rounded border p-2" />
      </label>
      <button disabled={pending} className="rounded border px-4 py-2">
        {pending ? "Adding..." : "Add product"}
      </button>
      <p role="status">{state.message}</p>
    </form>
  );
}
