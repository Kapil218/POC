import "server-only";
import type { Product } from "../schema";

// In-memory stand-in. Replace with your database or internal API.
const products: Product[] = [{ id: "1", name: "Sample product" }];

export const repository = {
  async list(): Promise<Product[]> {
    return [...products];
  },
  async create(name: string): Promise<void> {
    products.push({ id: crypto.randomUUID(), name });
  },
};
