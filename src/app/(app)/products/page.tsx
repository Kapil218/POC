import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductForm } from "@/features/products/components/product-form";
import { ProductList } from "@/features/products/components/product-list";

export const metadata: Metadata = { title: "Products" };

export default function ProductsPage() {
  return (
    <section className="space-y-6">
      <h1 className="text-2xl leading-8 font-semibold tracking-tight sm:text-3xl sm:leading-9">
        Products
      </h1>
      <ProductForm />
      <Suspense fallback={<p className="text-sm leading-6 opacity-75">Loading products...</p>}>
        <ProductList />
      </Suspense>
    </section>
  );
}
