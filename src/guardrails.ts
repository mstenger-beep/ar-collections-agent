import type { Decision, Invoice } from "./types.ts";

/**
 * Hard rules that must hold no matter what the model says.
 * The prompt asks Claude to follow these too, but a prompt is a request, not a guarantee.
 * Returns the decision unchanged when it is safe, or a corrected copy with `overridden: true`.
 */
export function enforceGuardrails(
  invoice: Invoice,
  decision: Decision,
): Decision & { overridden: boolean } {
  const owner = invoice.client.relationshipOwner;

  // Partner-owned clients are never contacted directly; the partner decides.
  if (owner !== "dana" && decision.action !== "route_to_partner") {
    return {
      action: "route_to_partner",
      reason: `[guardrail] ${owner} owns this client. Model suggested "${decision.action}": ${decision.reason}`,
      tone: "none",
      draftEmail: null,
      overridden: true,
    };
  }

  // Only "chase" may carry an email draft.
  if (decision.action !== "chase" && decision.draftEmail !== null) {
    return { ...decision, draftEmail: null, overridden: true };
  }

  return { ...decision, overridden: false };
}
