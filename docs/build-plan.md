# Dignitas Events — Build Plan (rev 4.3)

Settled decisions: R1 roster = simulated fixtures first; R2 operations = central Dignitas desk, +92 309 161 7191; R3 vendor policy = strict verified venue–decorator agreements; R4 pricing = indicative ranges.

## 1. Product model — complete inline definitions

### 1.1 The five separated concerns

```ts
Provider    { id, slug, displayName, city, verticals[], route:'sovereign-direct'|'dignitas-managed', isVenueDivisionOf? }
VenueCategoryRule { venueId, categoryId, outsidePolicy:'prohibited'|'conditions'|'open', conditions?, roster:[{providerId, standing:'exclusive'|'accepted'}] }
Inclusion   { withinOfferingId, categoryId, label, unit, creditTerms?:{deductibleAmount} }   // absent ⇒ no deduction
PriceBasis  = { kind:'catalogue', unit, amount, minimumGuests? }
            | { kind:'customer-estimate', amount }
            | { kind:'quotation-required' }
Offering    { id, providerId, categoryId, scope:'per-function'|'per-event'|'per-day'|'per-hour'|'per-guest'|'per-item',
              price:PriceBasis, operatorIncluded?:boolean /* only when declared, no default */, crewTerms?,
              satisfies:CategoryId[], requires?:DependencyRef[], replacementTerms? }
EventFunction { id, kind:'baraat'|'walima'|'mehndi'|'nikah'|'corporate'|…, date?, venueId, spaceId?, guests, offerings[] }
SharedLine  { categoryId, providerId?, covers:FunctionId[], price:PriceBasis }   // coverage + terms declared
EventPlan   { context:{occasion, city, date?}, functions:EventFunction[], shared:SharedLine[] }
```

### 1.2 Estimate laws — exact, no external reference

| # | Law |
|---|---|
| **E1** | Billing units are taken verbatim from the offering (`scope`); the engine never reinterprets a unit. |
| **E2** | Bill each commitment by its **declared terms** — unit × quantity × coverage as the offering states them. Dates, functions, crews and shifts are inputs the terms reference; they never substitute for the terms. (Two functions ≠ two photography days unless the terms say per-day and cover both; one rig covering two days is one charge if the terms say per-space.) |
| **E3** | An offering satisfies every category in its `satisfies` list, for the function it is scoped to. |
| **E4** | Minimums (guest minimums, day minimums) are enforced and surfaced at selection time, not just in the total. |
| **E5** | Unmet dependencies block with a one-tap resolution path; a malformed override resolves to unresolved, never silently passes. |
| **E6** | Prices are a trichotomy: **catalogue**, **customer-entered estimate**, or **quotation-required**. Quotation-required means *no price data exists* — never *the price lives elsewhere*. The total shows three subtotals and is flagged **incomplete** while any quotation-required item is present. Unknown is never zero. |
| **E7** | Permission and capacity violations (outside caterer where prohibited; guests over space capacity) block with the reason and concrete alternatives. |
| **E8** | Nothing asserts availability. A managed-service enquiry is never described as an accepted booking. |
| **E9** | Choosing a venue+space auto-assembles a curated starting plan for that function with visible reasoning and 2–4 alternatives per category. The first estimate must be reachable in one interaction and be understandable, not cheapest. |
| **E10** | Venue switching is evaluated **per function**: keep / reprice / replace for that function only; other functions untouched. |
| **E11** | Package inclusion implies **no credit**. A deduction exists only via declared `creditTerms`; the UI states "Included — no stated credit" when absent. |
| **E12** | Technical scope is declared, never inferred: `operatorIncluded`, `crewTerms`, `replacementTerms` carry no default in either direction. An included technical package may include its operator; whether it does is read from the offering. |
| **E13** | Membership is route-neutral: sovereign-direct, outside, and Dignitas-managed lines all appear in the estimate; contracting route changes *who confirms*, never *whether it costs*. |

### 1.3 Worked example — fixture target for engine tests `[illustrative]`

Baraat 13 Feb, Shahdin Hall (cap 700, 500 guests): hall 450,000 + Shahi menu 500×3,500 = 1,750,000 + Aster stage 385,000 = **2,585,000**. Walima 14 Feb, Lawn (cap 400, 350 guests): lawn 220,000 + menu 1,225,000 + Aster florals 145,000 = **1,590,000**. Shared by declared terms: SonicRealm per-space-per-function 180,000+95,000 = 275,000 (operator included, declared) · photography per contract-declared basis (fixture shows indicative 130,000/day × 2 covered dates = 260,000, rendered as opaque contract payload) · transport 4×15,000 = 60,000 customer estimate · same-day edit quotation-required. **Catalogue 4,710,000 · estimates 60,000 · indicative 4,770,000 · incomplete (1 awaiting quotation).**

---

## 2. Photography integration — a dependency, not our contract

### 2.1 Stance

The shared photography contract is **owned and specified by the photo-studio.online builder**. dignitas-events builds a *consumer* against the agreed schema. This repo defines consumer requirements and conformance tests only — no `photography-offerings.json` spec, no per-day pricing assumptions, no package-ID return.

**Consumer requirements — the contract must retain, and the planner must round-trip, all seven:**

1. **provider** — identity reference for the delivering studio
2. **package** — the selected offering
3. **coveredFunctions** — which plan functions/dates the selection covers (echoed from plan context, not re-derived)
4. **options** — everything configured in deeper photography setup, not discarded
5. **channel** — desk-managed vs self-serve path taken (both photography channels stay intact)
6. **pricingBasis** — per the E6 trichotomy; the planner renders whatever basis the contract declares and hard-codes no pricing structure
7. **catalogueVersion** — provenance stamp, so lines can read "prices as of version X" and staleness is detectable

The engine treats photography payloads as opaque contract data; even the design-review fixtures flow through the same code path.

### 2.2 Development simulation vs public launch scope

| Surface | Purpose | Boundary |
|---|---|---|
| Fixture payload (`simulated-sync: true`) | Design review (S2), component dev | Clearly labeled in UI; never in the December public catalogue |
| Tested integration | **December public target** | Gated on the dependency chain in 2.3 |
| Desk-mediated fallback | Only if 2.3 slips | An explicit narrowing, proposed — never a silent slip |

**December plan:** the integration target is **December public launch**, rehearsed by Nov 20. If the dependency chain is not green by Nov 20, the proposed tradeoff is explicit: *December ships the photography line as desk-mediated quotation-required* (E6-legal, honest, desk obtains quotes), and the live integration flips the moment the chain passes — dated by test evidence, not by a calendar month. The named blocking dependency is: **tested cross-domain return path + contract conformance in both repos.** Nothing else moves.

### 2.3 Dependency chain (all four required for live integration)

1. Contract schema agreed with the photography builder (see coordination note §7)
2. photo-studio.online emits/serves contract-conformant selections
3. Cross-domain return path tested end-to-end (§3.3 matrix, photo domain included)
4. Conformance tests green in both repositories

---

## 3. Plan-state transfer across hosts

### 3.1 The origin reality `[observed]`

`dignitas-events.com`, `shahdin.dignitas-events.com`, `aster.dignitas-events.com` are **three distinct origins** — localStorage and cookies-by-default do not carry between them. `photo-studio.online` is a **separate registrable domain** — no storage channel exists at all.

### 3.2 Design: URL-canonical plan token `[proposed]`

- The plan's canonical home is the **URL**: `…/plan?p=<token>`. The token is versioned (`p1.` prefix), encodes IDs and numbers only (no display text), and stays under URL length limits.
- Every cross-host link is **generated with the current token appended** — venue → décor subdomain, décor → planner, planner → photography. No host ever assumes another host's storage.
- Per-origin localStorage keeps a **mirror** for same-host reload/restore convenience only; it is never authoritative.
- No cross-subdomain cookies — avoids consent surface and size limits, and works identically for the photography domain.
- Back/forward navigation works natively because URLs are canonical; an absent/invalid token resolves to a clean venue-first state, never a broken planner.

### 3.3 Test matrix (S3 implementation, S6 rehearsal)

Journey: **apex → venue subdomain → décor subdomain → planner → review**, and planner → photography → return (once §2.3 permits). At **each hop**: reload the page, use browser back, then assert the plan is byte-identical (function kind, dates, venue/space, guests, selections, estimate subtotals). Additional cases: token absent → venue-first state; token truncated → rejected, not partially loaded; two plans in two tabs → no bleed. The S2 single-file prototype simulates this journey but does **not** count as the tested cross-host journey — that verdict belongs to the S3 matrix.

---

## 4. Visit enquiry vs event plan — separate actions, shared context

| | **Arrange a Visit** | **Plan your event here** |
|---|---|---|
| Creates | A **visit enquiry** (own type: venue, date preferences, party size, occasion) | **Continues or creates an EventPlan** with the venue pre-selected |
| Output | Desk draft labeled "visit enquiry" | Planner with E9 starting plan |
| Writes to plan state | **Nothing** — the plan chip is unaffected | Everything function-scoped per E10 |
| Context reuse | May prefill from the shared context bar (occasion/date/guests) and, if a plan exists, cite it — **read-only** | Same prefill |

Both CTAs coexist on the venue template. Each labels what it will do and never silently performs the other's action; the shared context bar feeds both without coupling them.

---

## 5. Category templates = adaptable foundations

Templates become **section libraries + default composition manifests**, not fixed page structures:

- **Shared library:** Hero, OccasionSelector, SpaceChapters, PlanVisitBand, HostingFacts, NetworkStrip, WorkGallery, InstallationDetail, PackageCompare, CompatibilityVerdict, EnquiryBand + planner components + shell.
- **Per-business manifest (data, not code):** `page.sections = [{ type, variant, props, order }]` — businesses differ in **which sections appear, their order, and their variants**; two venues or two decorators can be structurally different.
- **Default manifests** per category (venue: place-first composition per the Knot Club reference; décor: work-first per the Décor by Rana reference) are starting points that any business may override, including adding custom sections rendered from a small set of layout primitives (gallery, feature-list, text-block).
- Shared data, identity, offerings, pricing, venue relationships, enquiries and plan-state remain common infrastructure. Reuse is imposed on infrastructure; structure is not.

---

## 6. Stage plan (render-first; milestones Dec 1 2026 / Jan 1 2027 preserved)

**S0 — Foundations.** Persist this plan to `docs/`; theme tokens; shell components; apply the exact AGENTS.md amendment below; baseline gate chain (`npx.cmd tsc --noEmit` → lint → test → build).

> **Proposed AGENTS.md amendment — exact text, applied at S0 only on approval** (existing rule retained verbatim as the first bullet; amendment appended):
>
> ```markdown
> # Architecture
>
> - Keep the launch gate above all routes and lazy-load the homepage so pre-launch visitors cannot navigate to the site and do not load its page content. Use one timezone-explicit deadline shared by the gate and its tests.
> - Every route family — hub, venues, providers, plan and review — sits behind that same gate; wildcard provider subdomains (*.dignitas-events.com) resolve to this same gated SPA and must never bypass it.
> - The event plan is page content: no plan state may be fetched, decoded or rendered before the gate admits a visitor.
> - The single deadline is the LAUNCH_AT constant in src/lib/launch.ts; gate tests import that constant, and no other time value may duplicate it.
> ```

*Handoff: gates green; amendment applied exactly as written; no older appendix referenced.*

**S1 — Headless engine & plan token.** `src/lib/planner/`: types per §1.1, engine implementing E1–E13 as worded above, versioned `planCodec` (URL-canonical per §3.2), fixtures flowing through the contract-shaped code path (`simulated-sync` labeled). Unit tests per law ID; codec round-trip tests. *Handoff: engine reproduces §1.3 from declared terms alone.*

**S2 — Rendered review ← first major review.** Marquee, décor and planner experiences as real components on fixtures, desktop + mobile, against the two references. Simulation labels visible. *Review criteria: place-first vs work-first hierarchies match their references; family resemblance; connected journey preserves function/venue/choices; live selection controls; mobile estimate bar.* *Handoff: sign-off on the rendered pair.*

**S3 — Real data, subdomains, cross-host state.** Blocked on R1 (roster), R3 (relationship authority). Implement §3.2 and pass the §3.3 matrix on real hosts. *Handoff: host test matrix green.*

**S4 — Production integration.** Visit-enquiry flow (§4); consultation retirement; hero relabeled illustrative; **Nov 20 checkpoint:** if §2.3 chain green → live photography integration rehearsed; if not → desk-mediated quotation-required ships, named as the explicit narrowing with the blocking dependency recorded.

**S5 — Gate & SEO.** Gate per amended AGENTS.md over all routes; Dec SEO essentials; `noindex` + `X-Robots-Tag` on non-public surfaces; actual edge protection for any private preview.

**S6 — November rehearsal.** Full cross-host journey per §3.3 including photography round trip if permitted; handoff wording ("draft prepared — not sent") verified; desk rehearsal.

**S7 — January.** Roster growth, city pages, long-tail, `/ur` parity, shareable plan links; live integration flip whenever §2.3 passes (evidence-dated, not calendar-dated).

---

## 7. Coordination note — for the photo-studio.online builder

> **From:** dignitas-events · **Re:** shared photography contract — consumer requirements
>
> dignitas-events will consume your contract as-is; we are not specifying it. What the event planner must be able to round-trip, or the line degrades to desk-mediated quotation-required on our side:
>
> **Seven retained fields per selection:** provider · package · covered functions (actual functions/dates echoed from our plan context — our day-level context, not generic occasion defaults) · options configured on your side · channel (desk vs self-serve) · pricing basis (catalogue / quotation-required / customer-entered) · catalogue version stamp. Do not hard-code per-day pricing into the interchange and do not return a bare package ID — the full selection state comes back.
>
> **Cross-domain reality:** our hosts (`dignitas-events.com` + wildcard subdomains) and `photo-studio.online` share no storage. The selection must return as a URL-carried structured payload on a plan link we generate; plan accordingly on the Match side.
>
> **Sequence:** our design review runs on clearly labeled fixtures — no dependency on you yet. December public integration needs schema agreement + a tested return path in staging by **~Nov 20**; if that slips, our December ships photography as desk quotation-required (explicit tradeoff, recorded) and we flip live on test evidence whenever it lands.
>
> **Ask:** confirm ownership + a schema draft date, and we'll send our plan-context shape (function/date/guest tuples) for the coveredFunctions field.

