import Link from "next/link";
import { PageContainer } from "@/components/page-container";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="border-b">
        <nav
          aria-label="Primary"
          className="mx-auto flex w-full max-w-2xl items-center gap-6 px-4 py-3 text-sm leading-5 font-medium sm:px-6"
        >
          <Link href="/" className="underline-offset-4 hover:underline">
            Home
          </Link>
          <Link href="/products" className="underline-offset-4 hover:underline">
            Products
          </Link>
        </nav>
      </header>
      <PageContainer className="flex-1">{children}</PageContainer>
    </>
  );
}
