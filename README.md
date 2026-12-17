# SetLock: Agentic Marketplace for Film Equipment

SetLock is a front-end prototype with simulated agents and no backend: a producer's coordinator agent negotiates equipment and crew bookings with vendor agents under strict budget and policy limits. The producer sets those guardrails in Saved Rules and steps in only for approvals. Provisional holds can be undone, hidden fees and unresponsive vendors are flagged in plain English, and everything is recorded in an Audit Log.

## Demo

[Watch the narrated demo](docs/setlock-demo.mp4) (1:54).

## Features

- **Marketplace** — browse Los Angeles camera, lighting and grip, audio, and key crew listings, then open a listing brief and dispatch the coordinator.
- **Saved Rules** — set the max autonomous daily rate, max refundable deposit, minimum free-cancellation window, and whether quotes that meet those limits are auto-held.
- **Active Deals** — review provisional holds side by side with your limits, approve or dismiss a quote, counter original terms, or undo a hold in one click.
- **Plain-English flags** — an unquoted fee (such as a rush prep charge) or a vendor that times out is called out on the deal. A timeout holds no funds.
- **Audit Log** — searchable record of Hold Placed, Escalation Flagged, Counter Sent, Deal Approved, Hold Rolled Back, and Vendor Timeout.

## Getting started

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## Tech stack

Vite, React 18, TypeScript, and Tailwind CSS 3. Icons come from lucide-react. Listing data, negotiation, vendor behavior, and the audit trail all run in the browser.
