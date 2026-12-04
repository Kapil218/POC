import { describe, expect, it } from "vitest";
import { productSchema } from "./schema";

describe("productSchema", () => {
  it("rejects a one-character name", () => {
    expect(productSchema.safeParse({ name: "a" }).success).toBe(false);
  });
  it("trims valid names", () => {
    expect(productSchema.parse({ name: "  Desk " }).name).toBe("Desk");
  });
});
