import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { Decision, type Invoice } from "./types.ts";

const client = new Anthropic();

const SYSTEM = `You help Dana, the office manager at Hartwell & Ruiz Architects, triage overdue invoices.
For each invoice decide exactly one action:

- chase: safe to send a payment reminder now. Draft it, addressed to the client's billing contact.
  Tone: friendly under 60 days outstanding, firm at 60 or more.
- hold: there is a legitimate reason not to chase yet (a dispute, payment waiting on a deliverable from us,
  a retainer that should be applied). Say what has to happen first.
- fix_delivery: the invoice probably never reached someone who can pay it (wrong recipient, missing PO,
  needs a vendor portal). Say what to fix. Do not draft a reminder.
- route_to_partner: the client's relationship owner is a partner (tom or lucia). Never contact these
  clients; summarize the situation for the partner instead. This rule overrides every other action.

Never choose chase if the notes mention an unresolved dispute. When in doubt, prefer hold over chase:
Dana would rather do less than send something embarrassing.`;

export async function classify(invoice: Invoice): Promise<Decision> {
  const response = await client.beta.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    output_config: { effort: "medium", format: betaZodOutputFormat(Decision) },
    // On a safety decline, the API retries on a fallback model in the same call.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: SYSTEM,
    messages: [{ role: "user", content: JSON.stringify(invoice, null, 2) }],
  });

  if (response.stop_reason === "refusal") {
    throw new Error(`${invoice.id}: refused (${response.stop_details?.category ?? "unknown"})`);
  }
  if (!response.parsed_output) {
    throw new Error(`${invoice.id}: no parsable decision (stop_reason=${response.stop_reason})`);
  }
  return response.parsed_output;
}
