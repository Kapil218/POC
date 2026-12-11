import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSession, loginWithPassword, safeNextPath, setAuthCookies } from "@/lib/auth";
import { LoginForm, type LoginState } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  "use server";

  const next = safeNextPath(formData.get("next")?.toString());
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Email and password are required." };
  }

  const result = await loginWithPassword(parsed.data.email, parsed.data.password);
  if (!result.ok) {
    return { error: result.error };
  }

  await setAuthCookies(result.tokens);
  redirect(next as never);
}

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;
  const next = safeNextPath(params.next, "/account");
  const session = await getSession();

  if (session) {
    redirect(next as never);
  }

  return <LoginForm action={loginAction} next={next} initialError={params.error} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  return (
    <main className="container space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Sign in</h1>
      <Suspense fallback={<p className="text-sm opacity-75">Loading...</p>}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
