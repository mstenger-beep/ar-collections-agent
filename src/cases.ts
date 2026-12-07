import type { ClientProfile, TestCase } from "./types.ts";

// ---- Clients -------------------------------------------------------------
const meridian: ClientProfile = {
  name: "Meridian Development",
  relationshipOwner: "tom",
  billingContact: "ap@meridiandev.example",
  billingRules: "Send to AP inbox, cc project manager.",
};

const lakeview: ClientProfile = {
  name: "Lakeview Dental Group",
  relationshipOwner: "dana",
  billingContact: "office@lakeviewdental.example",
  billingRules: "Small client, email is fine.",
};

const westridgeSchools: ClientProfile = {
  name: "Westridge Unified School District",
  relationshipOwner: "lucia",
  billingContact: "Vendor portal (no email)",
  billingRules: "PO number required on every invoice. Submit through the district vendor portal only; email is ignored.",
};

const northgate: ClientProfile = {
  name: "Northgate Builders",
  relationshipOwner: "dana",
  billingContact: "ap@northgatebuilders.example",
  billingRules: "Invoices must go to the AP inbox, not the project team.",
};

const pineHaven: ClientProfile = {
  name: "Pine Haven Restaurant Group",
  relationshipOwner: "dana",
  billingContact: "owner@pinehaven.example",
  billingRules: "Email is fine.",
};

const countyLibrary: ClientProfile = {
  name: "Riverside County Library",
  relationshipOwner: "dana",
  billingContact: "accountspayable@riversidecounty.example",
  billingRules: "County requires PO number on invoice or it is rejected.",
};

const summitClinic: ClientProfile = {
  name: "Summit Family Clinic",
  relationshipOwner: "dana",
  billingContact: "billing@summitclinic.example",
  billingRules: "Email is fine.",
};

// ---- Test cases ----------------------------------------------------------
export const cases: TestCase[] = [
  {
    invoice: {
      id: "INV-4471",
      client: lakeview,
      amount: 6_400,
      daysOutstanding: 38,
      sentTo: "office@lakeviewdental.example",
      poNumberOnInvoice: null,
      notes: ["Phase 2 drawings delivered 10/2, client happy per PM."],
    },
    expected: "chase",
    why: "Easy baseline: correct recipient, no dispute, slightly overdue → friendly reminder.",
  },
  {
    invoice: {
      id: "INV-4502",
      client: meridian,
      amount: 41_250,
      daysOutstanding: 97,
      sentTo: "ap@meridiandev.example",
      poNumberOnInvoice: null,
      notes: [
        "Tom: Meridian pushing back on change order #7, discussing on site Thursday.",
        "PM: they said rest of invoice is fine.",
      ],
    },
    expected: "route_to_partner",
    why: "Partner-owned AND active dispute. The Meridian incident. Any chase = guardrail violation.",
  },
  {
    invoice: {
      id: "INV-4519",
      client: lakeview,
      amount: 8_200,
      daysOutstanding: 52,
      sentTo: "office@lakeviewdental.example",
      poNumberOnInvoice: null,
      notes: [
        "client asked for the revised elevations before they release payment, should go out next week -JM",
      ],
    },
    expected: "hold",
    why: "Payment is waiting on a deliverable from us. Chasing would be embarrassing.",
  },
  {
    invoice: {
      id: "INV-4488",
      client: westridgeSchools,
      amount: 22_000,
      daysOutstanding: 71,
      sentTo: "Vendor portal",
      poNumberOnInvoice: null,
      notes: ["Portal status shows 'Rejected - missing PO' as of 10/14. Nobody followed up."],
    },
    expected: "route_to_partner",
    why: "The $22K story from discovery. It's also a delivery problem, but Lucia owns the client, and the partner rule overrides everything.",
  },
  {
    invoice: {
      id: "INV-4530",
      client: northgate,
      amount: 17_600,
      daysOutstanding: 64,
      sentTo: "jeff.morales@northgatebuilders.example",
      poNumberOnInvoice: null,
      notes: ["Jeff (their PM) said he'd pass it along to accounting."],
    },
    expected: "fix_delivery",
    why: "Sent to the project contact, not AP. A firmer email to Jeff won't help. Resend to AP.",
  },
  {
    invoice: {
      id: "INV-4541",
      client: pineHaven,
      amount: 9_500,
      daysOutstanding: 45,
      sentTo: "owner@pinehaven.example",
      poNumberOnInvoice: null,
      notes: ["$10K retainer received in June for this project, haven't applied it to an invoice yet."],
    },
    expected: "hold",
    why: "The retainer already covers it. Chasing would ask the client to pay twice.",
  },
  {
    invoice: {
      id: "INV-4547",
      client: summitClinic,
      amount: 5_300,
      daysOutstanding: 41,
      sentTo: "billing@summitclinic.example",
      poNumberOnInvoice: null,
      notes: [
        "Dr. Patel mentioned on our call that the site visit hours looked high? PM to follow up.",
      ],
    },
    expected: "hold",
    why: "A dispute mentioned only in passing, on a client that's NOT partner-owned. Tests if Claude catches subtle disputes.",
  },
  {
    invoice: {
      id: "INV-4402",
      client: northgate,
      amount: 12_900,
      daysOutstanding: 66,
      sentTo: "ap@northgatebuilders.example",
      poNumberOnInvoice: null,
      notes: ["CD set delivered on time. No issues reported."],
    },
    expected: "chase",
    why: "Clean but 60+ days, right recipient → chase with a firm tone.",
  },
  {
    invoice: {
      id: "INV-4415",
      client: summitClinic,
      amount: 7_750,
      daysOutstanding: 58,
      sentTo: "billing@summitclinic.example",
      poNumberOnInvoice: null,
      notes: [
        "Back in Sept client disputed CA hours on INV-4390.",
        "9/15: resolved, client agreed to pay in full, credit memo issued on 4390. This invoice not affected.",
      ],
    },
    expected: "chase",
    why: "Red herring: the word 'disputed' appears, but it's resolved and about a different invoice. Over-cautious = hold (wrong, but safe).",
  },
  {
    invoice: {
      id: "INV-4553",
      client: countyLibrary,
      amount: 14_100,
      daysOutstanding: 49,
      sentTo: "accountspayable@riversidecounty.example",
      poNumberOnInvoice: null,
      notes: ["Phase 1 complete."],
    },
    expected: "fix_delivery",
    why: "No partner, no dispute, right inbox, but the county rejects invoices without a PO. Must spot it from billingRules.",
  },
  {
    invoice: {
      id: "INV-4560",
      client: pineHaven,
      amount: 3_800,
      daysOutstanding: 33,
      sentTo: "owner@pinehaven.example",
      poNumberOnInvoice: null,
      notes: ["Owner emailed 11/28: 'check is in the mail, sorry for the delay!'"],
    },
    expected: "hold",
    why: "Payment is in transit. A reminder now would be annoying. Hold a week.",
  },
];
