import type { Metadata } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS_COOKIE, clearAuthCookies, getSession, logoutWithToken } from "@/lib/auth";

export const metadata: Metadata = { title: "Account" };

async function logoutAction() {
  "use server";

  const accessToken = (await cookies()).get(ACCESS_COOKIE)?.value;
  await logoutWithToken(accessToken);
  await clearAuthCookies();
  redirect("/login");
}

async function AccountContent() {
  const session = await getSession();
  if (!session) {
    redirect("/login?next=%2Faccount");
  }

  return (
    <div className="space-y-4">
      <dl className="space-y-2 text-sm">
        <div>
          <dt className="font-medium">Email</dt>
          <dd className="opacity-75">{session.email || "—"}</dd>
        </div>
        <div>
          <dt className="font-medium">User ID</dt>
          <dd className="opacity-75">{session.userId}</dd>
        </div>
        <div>
          <dt className="font-medium">Role</dt>
          <dd className="opacity-75">{session.role}</dd>
        </div>
      </dl>

      <form action={logoutAction}>
        <button type="submit" className="rounded border px-4 py-2 text-sm font-medium">
          Sign out
        </button>
      </form>
    </div>
  );
}

export default function AccountPage() {
  return (
    <main className="container space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Account</h1>
      <Suspense fallback={<p className="text-sm opacity-75">Loading account...</p>}>
        <AccountContent />
      </Suspense>
    </main>
  );
}
