import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { verifyStripeSignature } from "../src/lib/stripe.ts";

test("stripe signature: accepts genuine, rejects tampered and stale", () => {
  const body = '{"id":"evt_1"}', t = 1000;
  const header = `t=${t},v1=${createHmac("sha256", "whsec_test").update(`${t}.${body}`).digest("hex")}`;
  assert.equal(verifyStripeSignature(body, header, "whsec_test", t + 10), true);
  assert.equal(verifyStripeSignature(body + " ", header, "whsec_test", t + 10), false);
  assert.equal(verifyStripeSignature(body, header, "wrong", t + 10), false);
  assert.equal(verifyStripeSignature(body, header, "whsec_test", t + 1000), false);
});
