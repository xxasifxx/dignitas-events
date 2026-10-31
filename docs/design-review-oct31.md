# First populated design checkpoint — October 31, 2026

## Approved scope and current checkpoint

The approved product direction is in `.lovable/plan.md`, including all five owner amendments. This checkpoint deliberately precedes full marketplace expansion.

Implemented connected surfaces: `/`, `/explore`, `/venues/darbar`, `/decor/aster`, `/plan`, with assistance `/assist` and separate business enquiries `/participate`. Existing Shahdin/Rana pages remain secondary illustrative review material, not newly approved listings. Old consultation routes remain accessible until replacement flows are reviewed.

New scope uses fictional Darbar in Sialkot, explicitly illustrative Aster and fictional Signal Works. Four generated review images distinguish Darbar's setting from Aster's work. Images are compressed WebP; non-opening imagery loads lazily. Both themes use semantic tokens; principal navigation, summaries and price explanations support English/Urdu and RTL. Detailed package names and some evidence lists remain English at this checkpoint; complete bilingual inventory belongs to expansion.

## Compact slice inventory and relationship map

| Business | Offering | Declared price / unit | Scope and constraints |
|---|---|---|---|
| Darbar Marquee — fictional | Main Hall | PKR 180,000 / function | Capacity 500; five hours; furniture, standard stage dressing and sound/operator included; no stage credit |
| Darbar Marquee — fictional | Courtyard | PKR 85,000 / function | Capacity 150; four hours; furniture/basic dressing; cover and amplified sound excluded |
| Darbar kitchen | Family buffet | PKR 2,200 / guest, minimum 100 | Six dishes, crew and crockery |
| Darbar kitchen | Small gathering dinner | PKR 1,650 / guest, minimum 50 | Five dishes, crew and crockery |
| Aster — illustrative | Sculptural Stage | PKR 165,000 / function | 24 ft; Darbar Main Hall only; replaces standard stage, no invented credit |
| Aster — illustrative | Table & Entrance Story | PKR 65,000 / function | Up to 15 tables; hall/courtyard; standard stage retained |
| Aster — illustrative | Bespoke Setting | Quotation required | Excluded from subtotal; remains incomplete |
| Signal Works — fictional | Courtyard sound/operator | PKR 35,000 / function | Courtyard only; four hours; venue supplies power |
| Signal Works — fictional | Shared lighting/operator | PKR 28,000 / attendance day | One commitment covering selected functions; two distinct dates cost PKR 56,000 |

```text
Darbar
  catering -> Darbar kitchen exclusively; outside catering prohibited
  décor    -> Aster accepted; Sculptural Stage restricted to Main Hall
  sound    -> house sound included in hall; Signal courtyard bundle separate
  lighting -> Signal independent commitment, counted once using coverage days
Shahdin / Lahore -> retained earlier illustrative catalogue; not public inventory
```

Provider acceptance is not delivery responsibility: Darbar and Signal are independent; Aster uses the Dignitas route. Neither route changes whether priced services count.

## Working consequences

- Venue-led entry declares space, guests and first in-house menu; selection remains editable.
- Décor-first entry preserves a bounded offering ID separately from the plan token. It can be cleared and is applied only after choosing a compatible space.
- Switching space shows a preview before applying. Incompatible selections are retained with warnings rather than silently replaced; provider replacement policy remains unresolved.
- Quotation-required décor remains unknown, not zero. Missing photography is visibly outside the priced subtotal and blocks presentation as a complete quotation.
- The wedding starting plan includes 300-guest Baraat and 100-guest Nikah on different days, with one lighting commitment. PKR 1,411,000 is the known selected scope, not a complete event quotation.
- Share links preserve function IDs, context and selections through p2, retaining p1 reading and unchanged shared fixture token rules.
- Assistance carries the actual selected brief. WhatsApp preparation is not message delivery. Manual Web choice follows one desktop app attempt; no unreliable app-success detector or automatic duplicate fallback was introduced.
- Visit enquiry only prepares a visit message; no plan read/write in the visit helper, no booking implication.

## Verified destination and launch controls

Authoritative runtime destination is `WHATSAPP_NUMBER` in `src/lib/whatsapp.ts`: `923091617191`. It matches the settled R2 desk decision in `docs/build-plan.md` line 3. All new enquiry actions call existing WhatsApp helpers instead of duplicating this number.

Latest approved amendment supersedes the earlier universal countdown removal: `COUNTDOWN_ENABLED=false` bypasses only in development/review. Public hosts retain `LAUNCH_AT`; `PUBLIC_CATALOGUE_READY=false` continues to exclude practice data after launch too. No deployment settings were changed.

## Photography deliverable and coordination findings

Read-only inspection of the accessible Photography project (`alveenasstudio`, snapshot 54161fa9) found supplier profiles in `src/data/suppliers.ts` and `/match` in `src/pages/Match.tsx`, but no agreed standalone illustrative integration catalogue or the required Events return implementation. Existing supplier profiles are not a substitute for the agreed model.

Required handoff to Photography:
1. Create a separate clearly illustrative runtime catalogue, not the conformance fixtures, containing three studios representing Budget, Standard and Cinematic with usable offerings under v2.3.0.
2. Supply the authoritative version/source and checksum, provider IDs, tier evidence, package inclusions, allowed options/constraints, billing units and quantities, channel conditions, supersession/withdrawal metadata.
3. Implement `/match?ctx=...` preservation and return original `p` and active `f` plus valid `ph` to the allowed Events return host.
4. Run shared fixture conformance and provide Photography's fixture SHA-256 for comparison; Events' existing fixture checksum is `ef03d0e496f8cd6f9b27749d386f1ab64848e8e69efc095f0d897818c73bf791`.
5. Rehearse real browser selection and return, verify photography-only merge and repeat editing/restoration.

Events runtime `PHOTOGRAPHY_CONFIG` stays empty until an authoritative coordinated source exists. The UI names the dependency and disables the misleading selection action. No fixtures become runtime catalogues and no successful round trip is claimed.

## Original owner decisions remain open

Provider replacement policy; historical catalogue acceptance window; approval of five booking-condition texts; real studio tier evidence and listings. The separate review catalogue does not approve any of these.

Draft texts, not approved:
1. “Indicative only. Not an availability confirmation and not an accepted booking.”
2. “Studio assignment and final price are confirmed by the Managed Desk.”
3. “Managed route proceeds under the Managed Desk's defined scope and terms.”
4. “Studio assignment and final price are confirmed directly with the studio.”
5. “Independent route is arranged directly with the studio; Dignitas is not the production contractor.”

Platinum-specific condition remains separate: “Studio leadership attendance availability is unconfirmed.”

## Expansion after the early checkpoint

## Verification evidence

- All 64 tests passed across six files, including the unchanged photography fixture suite and new demo commercial/navigation rules. Latest automatic check reported build OK.
- Desktop browser journey: entrance → discovery → Darbar → space → proposal → Aster → add décor → proposal. Changing guests to 300 and replacing Sculptural Stage with Table & Entrance Story changed known subtotal from PKR 1,005,000 to PKR 905,000. Bespoke selection excluded its unknown amount, left PKR 840,000 known and displayed one awaiting quotation.
- Clipboard share URL matched the current plan URL. A new browser context restored 300 guests and Table & Entrance Story with no existing storage.
- Decorator-first entry retained Table & Entrance Story through venue selection into a Courtyard plan.
- Two-function example displayed PKR 1,411,000, with lighting counted once at PKR 56,000 for two attendance days. Revised Nikah guest count preserved the active function.
- Visit date and party-size edits left plan/function parameters unchanged. A damaged photography return displayed rejection, preserved the original plan and retained active Nikah.
- Screenshots inspected for all five surfaces, lower venue/décor sections, assistance, Urdu and light/dark presentation. No horizontal overflow at 390×844 and 507×609. Images loaded; no page exceptions in the central journey. Dark navigation foreground verified after the theme transition completed.
- Browser screenshots and reproduction scripts are in `/tmp/browser/market-review/`; they are internal verification evidence, not user deliverables.
- Public launch enforcement and release exclusion are covered by automated host-matrix tests; successful cross-domain Photography return remains unverified and blocked on its explicit handoff.

The wider three-venue market, Rana's distinct redesign, third decorator, other category homes, explicit creditable inclusions/general staffing dependencies and three complete starting events are not represented as finished. They follow review of this first connected slice. No changes to pricing laws or new engine for visual demonstrations were made.