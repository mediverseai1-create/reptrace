import { createHmac, timingSafeEqual } from "node:crypto";

/** Verifies the Stripe-Signature header (scheme v1). */
export function verifyStripeSignature(payload: string, header: string, secret: string, nowSeconds = Date.now() / 1000): boolean {
  const parts = header.split(",").map((p) => p.split("="));
  const t = parts.find(([k]) => k === "t")?.[1];
  if (!t || !(Math.abs(nowSeconds - Number(t)) <= 300)) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex"));
  return parts.some(([k, v]) => k === "v1" && v?.length === expected.length && timingSafeEqual(Buffer.from(v), expected));
}
