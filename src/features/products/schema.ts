import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(2, "Name needs at least 2 characters").max(80),
});

export type Product = { id: string; name: string };
