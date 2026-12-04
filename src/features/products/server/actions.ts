"use server";

import { updateTag } from "next/cache";
import { getSession } from "@/lib/auth";
import { productSchema } from "../schema";
import { repository } from "./repository";

export type FormState = { ok: boolean; message: string };

export async function createProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  // A Server Action is a public endpoint: authorize inside it.
  const session = await getSession();
  if (session?.role !== "admin") return { ok: false, message: "Not allowed" };

  const parsed = productSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };

  await repository.create(parsed.data.name);
  updateTag("products"); // the user sees their own write immediately
  return { ok: true, message: "Product added" };
}
