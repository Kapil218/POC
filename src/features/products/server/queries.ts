import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { repository } from "./repository";

// Shared, non-personal data only. Never cache per-user data this way.
export async function getProducts() {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return repository.list();
}
