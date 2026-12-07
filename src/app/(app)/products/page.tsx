import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductForm } from "@/features/products/components/product-form";
import { ProductList } from "@/features/products/components/product-list";

export const metadata: Metadata = { title: "Products" };

export default function ProductsPage() {
  return (
    <main className="page-container space-y-6">
      <h1 className="heading-1">Products</h1>
      <ProductForm />
      <Suspense fallback={<p className="text-muted">Loading products...</p>}>
        <ProductList />
      </Suspense>
    </main>
  );
}
