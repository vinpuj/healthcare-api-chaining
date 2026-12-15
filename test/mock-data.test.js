const test = require("node:test");
const assert = require("node:assert/strict");
const { evaluateReadiness, tomorrowAt1030Ist } = require("../lib/mock-data");

test("appointment is always scheduled for tomorrow at 10:30 IST", () => {
  const result = tomorrowAt1030Ist(new Date("2026-12-15T20:00:00Z"));
  assert.equal(result, "2026-12-17T10:30:00+05:30");
});

test("readiness reports referral and consent blockers", () => {
  const result = evaluateReadiness({
    coverageActive: true,
    serviceCovered: true,
    referralRequired: true
  });

  assert.equal(result.ready, false);
  assert.deepEqual(result.missingItems, ["Cardiology referral", "Patient consent form"]);
});

test("readiness includes coverage blockers when eligibility fails", () => {
  const result = evaluateReadiness({
    coverageActive: false,
    serviceCovered: false,
    referralRequired: false
  });

  assert.deepEqual(result.missingItems, [
    "Active insurance coverage",
    "Coverage for cardiology consultation",
    "Patient consent form"
  ]);
});
