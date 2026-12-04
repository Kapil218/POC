import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/products"].map((path) => ({ url: `${env.APP_URL}${path}` }));
}
