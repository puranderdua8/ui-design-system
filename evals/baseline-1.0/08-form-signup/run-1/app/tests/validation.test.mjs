// Run with: node --test   (Node 22.18 or later, which can import .ts files)
import assert from "node:assert/strict";
import { test } from "node:test";

import { EMPTY_VALUES, STEPS, validate } from "../src/signup/validation.ts";

const today = new Date(2026, 11, 18);
const good = {
  ...EMPTY_VALUES,
  fullName: "Zoë O’Brien",
  email: "zoe@example.co.uk",
  phone: "+44 7700 900123",
  dob: "1990-05-04",
  plan: "standard",
  club: "Riverside",
  startDate: "2027-01-02",
  emergencyName: "Alex Lee",
  emergencyPhone: "07700 900999",
  hasCondition: "no",
  terms: true,
};
const errorFor = (field, value, extra = {}) =>
  validate({ ...good, ...extra, [field]: value }, today)[field];

test("a complete form has no errors", () => assert.deepEqual(validate(good, today), {}));

test("every error belongs to a step", () => {
  const onSteps = STEPS.flatMap((step) => step.fields);
  for (const field of Object.keys(validate(EMPTY_VALUES, today))) assert.ok(onSteps.includes(field));
});

test("names", () => {
  for (const bad of ["", "  ", "J", "R2D2", "--"]) assert.ok(errorFor("fullName", bad), bad);
  for (const ok of ["Li", "李小龙", "Anne-Marie Smith"]) assert.equal(errorFor("fullName", ok), undefined);
});

test("email", () => {
  for (const bad of ["", "a", "a@b", "a@b.", "a b@c.com", "a@@c.com", "a@b..com"])
    assert.ok(errorFor("email", bad), bad);
  assert.equal(errorFor("email", " a+b@c.io "), undefined);
});

test("phone", () => {
  for (const bad of ["", "123", "phone123456", "1".repeat(16)]) assert.ok(errorFor("phone", bad), bad);
  assert.equal(errorFor("phone", "(020) 7946-0958"), undefined);
});

test("date of birth: 16th birthday is the cut-off", () => {
  assert.equal(errorFor("dob", "2010-12-18"), undefined);
  assert.match(errorFor("dob", "2010-12-19"), /at least 16/);
  assert.match(errorFor("dob", "0199-01-01"), /year/);
  assert.match(errorFor("dob", "2027-01-01"), /year/);
});

test("start date: today to 90 days ahead", () => {
  assert.equal(errorFor("startDate", "2026-12-18"), undefined);
  assert.equal(errorFor("startDate", "2027-03-18"), undefined);
  assert.ok(errorFor("startDate", "2026-12-17"));
  assert.ok(errorFor("startDate", "2027-03-19"));
});

test("emergency number must differ from the member's", () => {
  assert.match(errorFor("emergencyPhone", "+447700900123"), /different/);
});

test("condition details only needed after answering yes", () => {
  assert.ok(errorFor("conditionDetails", " ", { hasCondition: "yes" }));
  assert.equal(errorFor("conditionDetails", "", { hasCondition: "no" }), undefined);
});
