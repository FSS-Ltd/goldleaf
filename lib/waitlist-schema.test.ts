import { test } from "node:test";
import assert from "node:assert/strict";
import { productIds } from "../content/products";
import { waitlistSchema } from "./waitlist-schema";

const valid = { email: "sam@example.com", product: "explorers", consent: "on", company: "" };
const ok = (raw: Record<string, string>) => waitlistSchema.safeParse(raw).success;

test("every listed product passes", () => {
  for (const product of productIds) assert.equal(ok({ ...valid, product }), true);
});
test("unknown product fails", () => {
  assert.equal(ok({ ...valid, product: "other" }), false);
});
test("bad email fails", () => {
  assert.equal(ok({ ...valid, email: "nope" }), false);
});
test("missing consent fails", () => {
  assert.equal(ok({ email: valid.email, product: valid.product }), false);
});
test("filled honeypot fails", () => {
  assert.equal(ok({ ...valid, company: "spam" }), false);
});
