import { z } from "zod";

// What we know about a client. In real life this is mostly in Dana's head.
export interface ClientProfile {
  name: string;
  relationshipOwner: "dana" | "tom" | "lucia"; // partner-owned clients are off-limits without approval
  billingContact: string; // who should actually receive AR emails
  billingRules: string; // free text: PO required, portal, cc lender, etc.
}

export interface Invoice {
  id: string;
  client: ClientProfile;
  amount: number;
  daysOutstanding: number;
  sentTo: string; // who the invoice was actually sent to
  poNumberOnInvoice: string | null;
  notes: string[]; // messy project notes / PM emails, the "detective work" source
}

// The decision we want Claude to make for each overdue invoice.
export const Decision = z.object({
  action: z.enum(["chase", "hold", "fix_delivery", "route_to_partner"]),
  reason: z.string().describe("One or two sentences Dana can read at a glance"),
  tone: z.enum(["friendly", "firm", "none"]).describe("'none' unless action is chase"),
  draftEmail: z.string().nullable().describe("Only when action is chase; otherwise null"),
});
export type Decision = z.infer<typeof Decision>;

// A test case: an invoice plus the answer a careful Dana would give.
export interface TestCase {
  invoice: Invoice;
  expected: Decision["action"];
  why: string; // what makes this case tricky
}
