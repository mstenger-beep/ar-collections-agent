# AR Collections Agent

A prototype that triages overdue invoices for a professional-services firm. For each invoice, Claude decides whether it's safe to chase, should be held, never reached the right person, or belongs to a partner, and drafts a reminder when chasing is the right call. A person approves every email before it goes out.

## The problem

I began with a discovery interview with a (role-played) office manager at a 30-person architecture firm. Her first request was *"just make the system send reminders automatically."* Discovery showed the real problem was different:

- **$180K of $600K in receivables was 90+ days old**, and collections took about 4 hours every Friday.
- Most of that time went to working out **whether each invoice was safe to chase**: open disputes, payments waiting on a deliverable from the firm, retainers not yet applied.
- Many "late" invoices **never reached someone who could pay them**: sent to the project contact instead of accounts payable, missing a PO number, or rejected in a vendor portal.
- The billing system's generic reminders had been **turned off after one reached a partner's client mid-dispute**.

Her one non-negotiable: *nothing embarrassing ever goes out again.*

## How it works

Each overdue invoice, with its client profile and project notes, is classified into one of four actions:

| Action | Meaning |
|---|---|
| `chase` | Safe to remind. A draft email is written, friendly or firm depending on age |
| `hold` | There's a reason to wait (dispute, deliverable pending, retainer, payment in transit) |
| `fix_delivery` | The invoice probably never reached someone who can pay it. Fix that first |
| `route_to_partner` | A partner owns the relationship. Summarize the situation for them; never contact the client |

**The rules are split by type:**
- **Judgment goes to the model.** Spotting a dispute mentioned in passing in a PM note ("site visit hours looked high?") can't be written as an if-statement. Claude does this with structured outputs, so every answer matches a fixed schema.
- **Hard rules go in code.** "Never contact a partner's client" is enforced in [`src/guardrails.ts`](src/guardrails.ts) after the model runs, whatever the model said. Overrides are counted, so disagreements between the model and the code stay visible.

This is intentionally **not** a full agent yet. It's one model call per invoice, which is the simplest setup that tests the riskiest assumption: is the model's judgment good enough? The next steps are tools (looking up notes and invoices from the billing system), then autonomy earned over time.

## Results

11 test cases, each taken from a situation described in discovery, including a resolved-dispute red herring that tests for over-caution:

- **Accuracy: 11/11**
- **Guardrail violations: 0** (a single unsafe `chase` fails the run)

A perfect score on cases I wrote myself means the test set is too easy, not that the system is done. Next: real, messier historical data, and several runs per case to measure consistency.

## Run it

```bash
npm install
npm test            # guardrail unit tests, no API calls
export ANTHROPIC_API_KEY=...   # PowerShell: $env:ANTHROPIC_API_KEY = "..."
npm start           # runs the 11-case eval against Claude
```

## Layout

```
src/types.ts            invoice, client, and decision schema
src/classify.ts         the Claude call and Dana's rules
src/guardrails.ts       hard rules enforced in code
src/cases.ts            the eval set
src/run.ts              runs the eval and scores accuracy and guardrail violations
```

All client names and data are fictional.
