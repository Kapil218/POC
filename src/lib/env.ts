import "server-only";
import { z } from "zod";

const schema = z.object({
  APP_URL: z.url().default("http://localhost:3000"),
});

// Fails the build or boot with a readable message if config is wrong.
export const env = schema.parse(process.env);
