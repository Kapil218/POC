import "server-only";
import { z } from "zod";

const schema = z.object({
  APP_URL: z.url().default("http://localhost:3000"),
  NEXT_PUBLIC_SUPABASE_URL: z.url().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
  SUPABASE_URL: z.url().optional(),
  SUPABASE_ANON_KEY: z.string().min(1).optional(),
});

// Fails the build or boot with a readable message if config is wrong.
export const env = schema.parse(process.env);
