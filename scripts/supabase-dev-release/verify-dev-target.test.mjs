import assert from "node:assert/strict";
import test from "node:test";
import { verifyDevProjectTarget } from "./verify-dev-target.mjs";

const productionRef = "ephujmowttoqckmlizpm";
const approvedDevRef = "abcdefghijklmnopqrst";

test("requires an explicit valid project ref and approved DEV ref", () => {
  assert.throws(
    () => verifyDevProjectTarget("", approvedDevRef),
    /valid Supabase project ref/,
  );
  assert.throws(
    () => verifyDevProjectTarget(approvedDevRef, ""),
    /SIGS_APPROVED_DEV_PROJECT_REF/,
  );
});

test("blocks the known Production project even when the supplied ref matches", () => {
  assert.throws(
    () => verifyDevProjectTarget(productionRef, productionRef),
    /known Production project is blocked/,
  );
});

test("requires the requested target to equal the explicitly approved DEV ref", () => {
  assert.throws(
    () => verifyDevProjectTarget(approvedDevRef, "zyxwvutsrqponmlkjihg"),
    /does not match the approved DEV project/,
  );
});

test("accepts only the exact separately approved DEV project ref", () => {
  assert.equal(
    verifyDevProjectTarget(approvedDevRef, approvedDevRef),
    approvedDevRef,
  );
});
