# Photography integration conformance — review pending source contract

## Result

**Not yet conformant to the requested itemised integration.** The upload named “Attached is the actual photography integration” contains seven review instructions, not the v2.2 contract, its schemas or its catalogues. The Windows-local contract remains unavailable. References below to §§5–7 and AF-1 come from those instructions, not inspected contract clauses. Exact clause-level compatibility cannot be certified until both builders provide the saved contract and validate these amendments.

The rendered review is closed per the user's acceptance. On mobile, the hidden comparison-table “Replaces” information remains visible in each package's details, together with “Leaves in place”. No visual architecture changes are needed.

## Verified Events compatibility and gaps

- Existing URL-canonical `p1` plans restore without localStorage. The launch gate and public/practice release separation remain in place.
- Photography already retains the provisional seven fields. Catalogue amounts count only when provider, package, version, amount and unit match the configured catalogue. Customer estimates are a distinct basis.
- Unknown prices are `null`, never zero. Quotation/unresolved lines make the estimate incomplete.
- Per-day billing deduplicates dates only when the illustrative package declares per-day. Per-function terms charge same-date functions separately.
- **Missing:** outbound photography transport and return handler; itemised photography prices; reference-price classification; function/portion custom context; allowed option/ext validation; catalogue inclusions/status checks; real photography source configuration and channel-specific return wording.
- The current `p1` codec restricts function kinds to six values and has no custom labels/portions/ext. Options accept arbitrary scalar keys and therefore do not adequately prevent contact data. Catalogue amount checks are not signatures or proof that an arbitrary payload is authentic.

## Exact amendment proposals and ownership

These are review proposals, not a replacement package catalogue or implemented v2.2 schema. Field placement must be reconciled with the full contract.

### 1. §§5–7: outbound transport

Events supplies **`p=<original token>`, `f=<active function ID>`, `ctx=<versioned context>` and `returnTo=<configured Events callback URL>`** as distinct outbound URL parameters. The callback URL is state-bearing: it contains the same `p` and `f`. `ctx.planRef` may identify a display reference only; it is never the recovery token.

Photography carries these values unchanged through internal links, reloads and the second editing round. Its return adds only the versioned photography payload to the supplied callback. It must not reconstruct or encode the Events token. Both apps allowlist origins and callback paths; conflicting duplicate parameters or inconsistent outer/callback tokens fail closed. Do not log URL-carried customer context.

**Events:** generate the transport and keep the original link recoverable. **Photography:** preserve it through every navigation and return. **Both:** agree parameter names, payload limits, encoding and callback allowlists before implementation.

### 2. §5 / return / AF-1: one consistent fixture

Use the same three stable function IDs (Mehndi, Baraat, Walima), dates and portions in input, configured selection and returned itemised lines. The illustrative provider declares Standard tier with explicit fixture-only evidence; Platinum at **PKR 50,000** follows that evidence, not the package name. A null/unverified tier leaves a tier-dependent option unpriced unless some other authoritative term supplies its price.

**Photography:** amend catalogue/input/return examples together. **Both:** run the accompanying illustrative vectors against the settled schema. Added fixture amounts and dates are invented review data, not approved provider prices.

### 3. Canonical customer context and event types

Keep IDs for catalogue references, but retain bounded customer context in the canonical Events plan: function display label and original type code; stable portion IDs, portion labels and typed requirements; permitted photography-added portion requirements and extension data in the photography selection. Do not put those values in ephemeral labels that disappear when Events regenerates a link. Customer requirements are context, not catalogue labels.

Introduce a negotiated new plan-token version for these fields; continue decoding `p1`. Unknown versions fail visibly with the original link intact. Merge only photography-owned additions by stable function/portion IDs; do not overwrite venue, guests, dates or non-photography selections. Require typed/allowlisted ext, not unrestricted text or arbitrary JSON. Women-only requirements survive each round unchanged.

Explicit type table: `mehndi → FN-MEHNDI`, **`baraat → FN-BARAT`**, `walima → FN-WALIMA`, `nikah → FN-NIKAH`, `corporate → FN-CORPORATE`, `other → FN-OTHER`. Agree every mapping with Photography. Unfamiliar codes retain their original code and label; do not synthesize a prefix/capitalisation fallback or silently relabel them “other”.

**Events:** versioned canonical persistence, mapping and restoration. **Photography:** retain incoming context and return typed portion additions/ext. **Both:** test fresh-browser restoration followed by a second photo editing round. Current `p1` cannot pass this case yet.

### 4. Completeness and reference-only packages

Each selected chargeable commitment must have an authoritative price, a separately labelled customer estimate, or an explicit unpriced status. A benchmark/reference amount is display-only and excluded from every monetary subtotal. A reference-only selected package contributes **one unpriced line** independently of its additions. Included children count as priced only with a verified parent inclusion and a priced parent; they cannot make an unpriced parent complete.

The primary fixture has **three unpriced lines**: package reference plus two quotation-required options. Its only monetary contribution is Platinum at PKR 50,000. The contrast has reference-only package plus priced Platinum and no quotation options: **one unpriced line**, PKR 50,000 known subtotal, still incomplete. Distinguish photography completeness from the overall Events completeness; either becomes false with an unpriced photography commitment.

**Photography:** emit explicit per-line status and completeness evidence. **Events:** independently recompute both completeness and subtotals; never trust a returned total or `complete:true` flag.

### 5. Independent-channel conditions

Replace **all** managed-desk clauses for independent selections, not only the third condition. Independent wording must establish: (1) the customer and selected studio confirm scope, assignment and final price directly; (2) availability/booking is unconfirmed until their agreement; (3) Dignitas Managed Desk does not manage or assume responsibility for the independent arrangement. Independent known charges remain in the estimate.

**Photography:** channel-specific conditions without desk-confirmation language. **Events:** preserve the route and show the matching conditions; never turn a managed enquiry into a confirmed booking. Agree the wire enum mapping for existing Events `desk` / `self-serve` versus the contract's actual channel values.

### 6. Authoritative selection validation and atomic return

Resolve provider + catalogue version through **trusted configured sources**, not a payload URL. A missing version remains unresolved; never silently substitute a newer catalogue. Validate the package, tier evidence, configured option keys/values, eligible coverage and portion IDs, declared billing quantities, allowed pricing statuses and inclusions. A package cannot declare itself included without an authoritative parent inclusion. Compute each quantity from its actual terms (event, function, shift, hours, covered dates, etc.); unsupported/missing terms stay unpriced, never default to per-day.

Configured selections and itemised lines must agree exactly: no omitted required charge, extra option, duplicate line/coverage, unknown reference, altered amount/unit or unsupported status. Child inclusions require catalogue-backed parent linkage; no credit without declared credit terms. Customer estimates remain clearly separate and do not override catalogue amounts.

Proposed safety envelope to ratify: URL payload ≤32 KiB UTF-8, ≤12 functions, ≤20 portions/function, ≤40 itemised lines, ≤32 configured option keys, ≤16 allowlisted ext keys, bounded IDs/labels, finite non-negative prices with agreed currency/ceiling, and positive bounded quantities. Ext depth ≤2 with field-specific schemas. Reject contact fields and unknown keys recursively; no arbitrary free-text ext values. Requirement labels must reject contact patterns in addition to length checks; browser URLs are not suitable for sensitive data. Agree exact safe label rules and bounds jointly.

Validate the entire return and unchanged `p` before an **atomic photography-only update**. On any failure leave the original plan, token and existing photo selection untouched; show a recoverable error with retry/return actions. URL validation is not sender authentication: use the trusted catalogue to recompute commercial facts and add signed returns if authenticity of returned assertions is required.

**Photography:** authoritative versioned terms, permitted configuration schemas and consistent lines. **Events:** trusted source registry, independent validation/recalculation and atomic merge. **Both:** tamper, invalid-return recovery and schema conformance tests.

### 7. December release dependencies

The saved brief targets tested integration in December with a November 20 rehearsal. Live scope needs: agreed complete contract; actual approved packages/options/inclusions/billing terms; verified tier evidence where prices depend on tier; trusted versioned catalogue delivery; working photo configuration and itemised return; Events transport/validator/context codec; real studio pages/host routing if those pages are in the intended offering; and green cross-domain tests in both repos.

An empty `studioOfferings` catalogue and reserved slugs do **not** satisfy that target. Their alleged December status is not verifiable without the Photography repo/contract. Missing tier/options/terms must be supplied; already supported explicit unit × quantity calculations are not commercially unknowable simply because integration code is unfinished.

If dependencies slip, **propose** December desk-mediated quotation-required photography as a reduced release with live integration/subdomain pages deferred. This requires explicit approval; it is not approved by this review or countdown expiry. Public practice listings remain forbidden. No publishing or release-setting changes are made.

## Shared machine-readable review vectors

`docs/integration/photography-review-fixtures.json` pairs the exact original Events token with the proposed outbound transport and corresponding photo return. It includes customer-context, reference-only completeness, same-date distinct billing, independent-channel and invalid-return vectors. All data is illustrative. Its adapter-neutral review envelope is **not** asserted to match the absent v2.2 wire schema; both builders must map it to that schema after the source contract is supplied.

Fixture consistency checks do not establish that the missing integration works. Remaining required evidence: actual contract parse on both sides; authoritative option/inclusion validation; atomic invalid-return recovery; full cross-domain return, canonicalisation, fresh-browser restoration and second editing round. Runtime photography changes remain pending.