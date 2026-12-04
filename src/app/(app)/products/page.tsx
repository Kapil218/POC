import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductForm } from "@/features/products/components/product-form";
import { ProductList } from "@/features/products/components/product-list";

export const metadata: Metadata = { title: "Products" };

export default function ProductsPage() {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-6 p-4">
      <h1 className="text-2xl font-semibold">Products</h1>
      <ProductForm />
      <Suspense fallback={<p>Loading products...</p>}>
        <ProductList />
      </Suspense>
    </main>
  );
}
