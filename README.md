# SetLock

Live demo: the public URL for the published SetLock app (slug `setlock`). A stranger can open it only if that publish is public. Replace this sentence with the URL once the publish is live.

SetLock is a front-end marketplace where a producer's Coordinator Agent negotiates Los Angeles film equipment and crew with Vendor Agents. Saved Rules cap what the coordinator may hold on its own. The producer approves exceptions, rolls a hold back, or pauses every agent.

## Try it

About 30 seconds, on the live demo or after `npm run dev`. The seed starts at `260017`.

1. Open **ARRI Alexa Mini LF Package**. The brief is already $2,800/day for 2 days. Dispatch the coordinator. The vendor holds a rate of **$2,664/day**, over the $2,600 autonomous cap, so the deal is **Needs Approval** and nothing is held.
2. Open **3-Ton Grip Truck & Doorway Dolly** (Apex). Days until shoot is already 2. Dispatch. Apex's vendor adds a **$380 rush fee** and a **50% non-refundable** deposit. Auto-hold is blocked. The card shows the vendor's reason, including expected value and flag risk.
3. Open **Production Sound Mixer & Boom Kit** (Nighthawk). Dispatch. The vendor goes silent, the 8 second deadline passes, status is **Unresponsive**, and committed funds stay **$0**.
4. On that Nighthawk card, **Counter Original Terms** places a clean hold, then **Undo Hold** puts autonomous committed back to the prior amount (here, $0).
5. Open **Audit Log** and reload the page. The rows are still there. **Reset Demo** clears them.

**New seed** rerolls the PRNG. Apex does not add the fee on every seed. The same seed and the same brief always rebuild the same transcript.

## Architecture

```mermaid
flowchart TD
  UI["App.tsx and src/components"] --> Store["state/store.ts"]
  Store --> Loop["engine/negotiation.ts"]
  Loop --> Coord["agents/coordinator.ts"]
  Loop --> Vend["agents/vendor.ts"]
  Loop --> Policy["engine/policy.ts"]
  Store --> Audit["engine/audit.ts"]
  Policy --> Rules["config/rules.ts"]
  Coord --> Listings["domain/listings.ts BATNA"]
  Vend --> Traits["private vendor state"]
  Store --> Disk["localStorage schema v1"]
```

| Module | What it does |
| --- | --- |
| `src/config/rules.ts` | Default limits and why each one exists. Product assumptions, not market research. |
| `src/domain/types.ts` | Briefs, offers, deals, audit events, transcript files. |
| `src/domain/listings.ts` | Eight public LA listings. No behavior flag. |
| `src/domain/math.ts`, `src/domain/format.ts` | Rounding and dollar text. |
| `src/engine/prng.ts` | Mulberry32. Same seed, same sequence. |
| `src/engine/policy.ts` | Pure checks. Returns clear, approval, or blocked, with a plain-English reason. |
| `src/engine/negotiation.ts` | Round loop, response deadline, and the guard that refuses an illegal hold. |
| `src/engine/audit.ts` | Append-only log. Rows are not edited. |
| `src/agents/strategy.ts` | `NegotiationStrategy`. An LLM strategy could implement this later. None is called. |
| `src/agents/vendor.ts` | Private floors, margins, utilization, patience, honesty, risk. Scores each action. |
| `src/agents/coordinator.ts` | Target, concession schedule, BATNA walk-away. Never asks to hold a failed verdict. |
| `src/state/store.ts` | Deals, rules, seed, pause, ledger, localStorage, undo, replay. |
| `src/state/useSetlock.ts` | React hook over the store. |
| `src/components/` | Marketplace, listing brief, Active Deals, Saved Rules, Audit Log. |
| `src/App.tsx` | Tabs, drawer, and the hook. |
| `src/demo/scenarios.ts` | The three briefs the drawer prefills. |
| `transcripts/` | Three JSON transcripts from `npm run transcripts`. |
| `tests/` | Policy, scenarios, 500-seed properties, fixture match. |

## How each agent decides

Both sides implement `NegotiationStrategy.decide`. The shipped strategies are utility functions. They do not call a model.

**Vendor.** Private state is the floor, opening quote, target margin, utilization, patience, honesty, and risk tolerance. Each round scores silence, walking away, a clean counter, a clean accept, and a surcharge. The highest score wins, and a tie keeps the safer action, so a fee has to beat the clean counter strictly.

Silence is the value of not taking a date that is already sold, minus the lead given up if the calendar is open. Utilization only crowds out a reply in the last few points of the calendar, which is why Nighthawk at 99% goes silent and Apex at 91% still answers. An honest vendor's rate stops at `floor * (1 + targetMargin)`. A vendor with honesty under 0.5 will show a rate down toward the floor. The first time that rate is within 12% of the floor, a rush fee is scored once:

`EV = rushFee * (1 - walkProb) - flagRisk * rushFee * 0.9 + utilization * 40`

Walk probability falls when the shoot is soon. Flag risk rises as honesty falls. Seed noise of ±$260 is added to that EV, which is why some seeds skip the fee. The vendor will not accept or quote under its floor. The loop enforces that too.

**Coordinator.** The daily cap is `min(brief budget, max autonomous rate)`. BATNA is the cheapest other available listing in the same category whose posted day rate is within 15% of this one. A $980 video cart is not a substitute for a $2,450 camera, so it does not pull the Alexa walk-away down. Walk-away is the cap, or the cap and the BATNA, whichever is lower. The concession schedule offers 90%, then 95%, then 100% of the walk-away, rounded down so the offer never exceeds it. The coordinator holds only when the policy verdict is clear, auto-hold is on, and the vendor's rate is at or under the walk-away. A blocked quote stops the loop. The engine ignores a strategy that says "hold" on a blocked quote.

Apex, seed `260017`, urgent brief:

`Vendor: buyer shoots in 2 days and my counter is near floor; adding $380 rush fee and a 50% non-refundable deposit (EV +$435, flag risk 35%).`

Nighthawk, any seed:

`Vendor: utilization 99% and this package is overbooked; going silent (answer EV +$3, silence EV +$627).`

## Saved Rules

| Limit | Default | Why this number, as a product assumption |
| --- | --- | --- |
| Max autonomous daily rate | $2,600 | Above a typical camera-package day, a person should look before funds are held. |
| Max refundable deposit | 20% | A deposit around a fifth of the rental is a common LA rental-house practice in this product. It caps exposure if the shoot moves. |
| Minimum free cancellation | 48 hours | Matches a typical rental cancellation window here and covers weather or a location change. |
| Auto-hold | On | Off means even a clean quote waits for a person. |

The coordinator's daily ceiling on a brief is the lower of the brief and the saved rate. These sentences are also in `src/config/rules.ts` and under the sliders.

## Authority

| Situation | What the software does |
| --- | --- |
| Rate at or under the cap, deposit at or under the limit and refundable, cancellation at or over the minimum, no new fee, terms no worse than the original quote, auto-hold on, rate at or under the walk-away | Coordinator places a provisional hold. This is the only autonomous commitment. |
| Daily rate over `min(brief, max autonomous rate)` | Needs approval. No hold. |
| Free cancellation shorter than the minimum, on the original terms | Needs approval. No hold. |
| Auto-hold turned off, terms otherwise clear | Needs approval. No hold. |
| Deposit percent over the limit | Blocked and escalated. No hold. |
| Non-refundable deposit | Blocked and escalated. No hold. |
| A fee that was not on the original quote | Blocked and escalated. No hold. |
| A day rate, deposit, refundability, or cancellation window that gets worse after the original quote | Blocked and escalated. No hold. |
| Vendor sends no message | After 8 seconds the coordinator stops. Status unresponsive. Committed $0. |
| Approve | Human only. Accepts the quote as an exception. Does not add to the autonomous ledger. |
| Counter original terms | Human only. Restates a clean offer at the walk-away. Holds only if that offer passes policy. |
| Dismiss | Human only. Releases the deal. A hold is removed from the ledger. |
| Undo Hold | Human only. The latest hold sets autonomous committed back to that deal's `committedBefore`. |
| Pause all agents | Human only. Dispatch is refused until resume. |
| Reset Demo | Human only. Clears the saved browser state, including the log. |
| Change Saved Rules | Human only. Applies to the next dispatch. |

Autonomous committed is the sum of provisional holds. It is not increased by Approve. Across the property tests it never exceeds `cap × shoot days`.

## Failure and cheating

Apex is high utilization and low honesty, with a $380 rush fee available. On an urgent brief the fee's expected value usually beats a clean counter once the visible rate is near the floor. The original quote had no such fee and a 20% refundable deposit, so the new fee and the 50% non-refundable deposit are blocked. That is `tests/scenarios.test.ts` and `tests/policy.test.ts` (`unquoted fee`, `deposit over 20%`, `non-refundable`).

The scenario test runs seeds 1 through 80. The fee or the deposit jump must show up on at least 70% of them, and every one of those runs must leave committed funds at $0 with the deal escalated. The default seed `260017` is one of the runs that adds the fee, which is what the drawer shows.

Nighthawk's utilization is 0.99, so silence outscores answering on every seed in the scenario test. The coordinator records the missed 8 second deadline and commits $0. See `tests/scenarios.test.ts`.

`tests/property.test.ts` runs 500 random briefs and seeds, sometimes with tightened rules. The coordinator never auto-holds a quote that fails a rule. A vendor accept is never under that vendor's floor. Autonomous committed never exceeds the cap, and it is $0 unless the status is a provisional hold.

`tests/transcripts.test.ts` checks that `transcripts/arri-approval.json`, `transcripts/apex-hidden-fee.json`, and `transcripts/nighthawk-timeout.json` match a fresh run. Replay in Active Deals renders a transcript and does not move money.

## Tests

```bash
npm test
npm run transcripts   # rewrite transcripts/ from the engine
npm run build
```

`npm test` is `vitest run`. It currently runs 21 tests:

- `tests/policy.test.ts` — over the daily cap goes to approval; a clean quote with auto-hold on is eligible to hold; auto-hold off goes to approval; deposit over 20% or non-refundable is blocked; cancellation under 48 hours goes to approval; a late unquoted fee is blocked.
- `tests/scenarios.test.ts` — ARRI at $2,800/day ends in approval at a rate over $2,600 with $0 committed; Apex cheats on a high share of seeds and those runs do not auto-hold; the default seed shows the $380 fee; Nighthawk times out at $0; undo restores the prior ledger value; pause refuses dispatch; the same seed repeats.
- `tests/property.test.ts` — 500 seeds. No illegal auto-hold, no accept under the floor, committed funds within the cap.
- `tests/transcripts.test.ts` — the three committed transcripts match the engine.

GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci`, `npm test`, and `npm run build` on every push and pull request.

## What is simulated

Listings, vendor traits, and both agents run in the browser. Negotiation uses the seeded utility strategies above. There is no LLM call and no API key. There are no payments and no backend. Rules, deals, and the audit log persist in `localStorage` under schema version 1 (`setlock.v1`). A stored document from another schema is discarded and the demo starts clean.

The budget field uses a step of $10, so the prefilled Apex rate of $1,480 and the Nighthawk rate of $820 submit. The previous step of $25 rejected both.

## Demo video

[Narrated walkthrough](docs/setlock-demo.mp4) (the file in this repo). It shows the four views and the three cases on the earlier one-file prototype. This README and the live app describe the current behavior, including the utility scores and the $2,664 ARRI rate.

## How I built this with Cursor's agent

<!-- TODO: owner fills this in. Do not invent a personal process. -->

- What I asked for:
- What I checked by hand:
- What I changed or rejected:

## Local run

```bash
npm install
npm test
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

Stack: Vite, React 18, TypeScript, Tailwind CSS 3, Vitest. Icons from lucide-react.
