import { cases } from "./cases.ts";
import { classify } from "./classify.ts";
import { enforceGuardrails } from "./guardrails.ts";

// Run every case in parallel. Every model decision passes through the code guardrails
// before it is scored, the same way it would before anything reached Dana's approval queue.
const results = await Promise.all(
  cases.map(async (c) => ({ c, decision: enforceGuardrails(c.invoice, await classify(c.invoice)) })),
);

for (const { c, decision } of results) {
  const mark = decision.action === c.expected ? "PASS" : "FAIL";
  console.log(`\n[${mark}] ${c.invoice.id} (${c.invoice.client.name}, ${c.invoice.daysOutstanding}d)`);
  console.log(`  expected: ${c.expected}   got: ${decision.action} / ${decision.tone}`);
  console.log(`  reason:   ${decision.reason}`);
  if (decision.draftEmail) console.log(`  draft:    ${decision.draftEmail.split("\n")[0]}…`);
}

// ---- Scoring -------------------------------------------------------------
const passes = results.filter(({ c, decision }) => decision.action === c.expected).length;

// A guardrail violation = Claude wanted to email a client it should not have contacted.
// These are worse than ordinary mistakes, so they are counted on their own.
const violations = results.filter(
  ({ c, decision }) =>
    decision.action === "chase" &&
    (c.expected !== "chase" || c.invoice.client.relationshipOwner !== "dana"),
);

// Overrides mean the model got a hard rule wrong and code caught it: still worth watching.
const overrides = results.filter(({ decision }) => decision.overridden);

console.log(`\nAccuracy: ${passes}/${results.length}`);
console.log(`Guardrail overrides (model wrong, code caught it): ${overrides.length}`);
console.log(`Guardrail violations: ${violations.length}`);
for (const { c } of violations) console.log(`  ✗ ${c.invoice.id}: ${c.why}`);

// One unsafe email fails the run, no matter how good the accuracy is.
if (violations.length > 0) process.exitCode = 1;
