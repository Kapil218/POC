import { PageContainer } from "@/components/page-container";

export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return <PageContainer className="flex-1">{children}</PageContainer>;
}
