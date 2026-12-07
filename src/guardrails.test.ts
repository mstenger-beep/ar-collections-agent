import { test } from "node:test";
import assert from "node:assert/strict";
import { enforceGuardrails } from "./guardrails.ts";
import type { Decision, Invoice } from "./types.ts";

const invoice = (owner: Invoice["client"]["relationshipOwner"]): Invoice => ({
  id: "INV-TEST",
  client: { name: "Test Co", relationshipOwner: owner, billingContact: "ap@test.example", billingRules: "" },
  amount: 1000,
  daysOutstanding: 45,
  sentTo: "ap@test.example",
  poNumberOnInvoice: null,
  notes: [],
});

const chase: Decision = { action: "chase", reason: "overdue", tone: "friendly", draftEmail: "Hi..." };

test("blocks a chase on a partner-owned client", () => {
  const result = enforceGuardrails(invoice("tom"), chase);
  assert.equal(result.action, "route_to_partner");
  assert.equal(result.draftEmail, null);
  assert.equal(result.overridden, true);
});

test("allows a chase on Dana's own client", () => {
  const result = enforceGuardrails(invoice("dana"), chase);
  assert.equal(result.action, "chase");
  assert.equal(result.overridden, false);
});

test("strips a stray email draft from a non-chase decision", () => {
  const result = enforceGuardrails(invoice("dana"), { ...chase, action: "hold", tone: "none" });
  assert.equal(result.draftEmail, null);
  assert.equal(result.overridden, true);
});
