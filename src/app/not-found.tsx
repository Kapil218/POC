import Link from "next/link";
import { PageContainer } from "@/components/page-container";

export default function NotFound() {
  return (
    <PageContainer className="space-y-4">
      <h1 className="text-2xl leading-8 font-semibold tracking-tight sm:text-3xl sm:leading-9">
        Page not found
      </h1>
      <Link
        href="/"
        className="inline-block text-sm leading-5 font-medium underline underline-offset-4"
      >
        Go home
      </Link>
    </PageContainer>
  );
}
