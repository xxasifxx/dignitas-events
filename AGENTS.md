# Architecture

- Event-day checklist generation uses a request-scoped AI SDK Responses call in a Cloud function, with streaming, explicit cancellation and service-only persistent pause state for credit or access blocks; checklist drafts stay on screen and export separately from canonical plan tokens.

- Keep the launch gate above all routes and lazy-load the homepage so, when the countdown is on, pre-launch visitors cannot navigate to the site or load its page content. Whether the countdown runs is the single COUNTDOWN_ENABLED switch in src/lib/launch.ts, so it can be restored without rewiring routes.
- Every route family — hub, venues, providers, plan and review — sits behind that same gate; wildcard provider subdomains (*.dignitas-events.com) resolve to this same gated SPA and must never bypass it.
- The event plan is page content: no plan state may be fetched, decoded or rendered before the gate admits a visitor.
- The single deadline is the LAUNCH_AT constant in src/lib/launch.ts; gate tests import that constant, and no other time value may duplicate it.
- docs/build-plan.md is the execution brief for the planner product; follow its stage order and estimate laws.
- Marketplace surfaces share MarketShell for contextual navigation and English/Urdu continuity; provider identity leads on provider homes, while legacy surfaces retain SiteShell.
- Planner pricing and plan links live in src/lib/planner as pure, tested functions; the share link (?p=) is the only place plan state is stored, and its strict schema keeps contact details out.
- Release readiness is separate from the countdown: PUBLIC_DEMO_ENABLED in src/lib/release.ts temporarily authorises labelled practice data on all hosts; turning it off restores dev/review-only access without approving real listings. The bundle loads on demand.
- Provider subdomains resolve through src/lib/planner/hosts.ts; cross-surface links use surfaceHref or the bounded marketplace journeyHref wrapper so plan and active function travel across provider origins.
- Provider pages render from per-business manifests (src/lib/planner/pages.ts): templates supply sections, each business chooses which appear and their order.
- Photography integration follows docs/integration/photography-events-contract.md and its single generated fixture file, which Events tests run unmodified; trusted catalogues come only from PHOTOGRAPHY_CONFIG by version (never a payload URL), fixtures stay out of it, and stored photography slots are re-verified on every estimate.
- Plan tokens are written as p2 and p1 stays readable; schema shape order is the token key order, so changes must keep the fixture tokens byte-identical.
- Visit enquiries (src/lib/visit.ts) never read or write plan state.
- The approved October 31 marketplace plan supersedes the old consultation-led page architecture; review-gated catalogue data is reusable independently of its editorial presentation.
- COUNTDOWN_ENABLED independently controls the all-host launch gate; public launch time and catalogue release remain separate checks so either temporary opening can be reversed without removing data.
- Marketplace navigation preserves bounded contact-free pending interest separately from the canonical plan token, so décor-first entry does not invent a venue or change the photography wire schema.
- Shared services are represented once and priced through the existing scope/coverage engine; editorial totals must not introduce an alternative calculation path.
- Visual proposal strips operate on the existing canonical plan; a new function uses the valid `unselected` venue ID until explicitly placed, so neither dates nor another function's providers are inherited. Venue replacement changes hire identity and retains other choices for compatibility review.
- Each function opens as a default quote: withDefaultQuote (src/lib/planner/visual.ts) preselects the lowest-cost fitting venue space, décor and catering; functions are created with a free-text name, their own city and guest count (addNamedFunction), and city is changed only through that function form; per-function core is venue/décor/catering only, photography is one event-level strip, sound is an add-on, and choice strips show the four cheapest plus the current pick (search, no "see all").
- Removed core strips persist as bounded function-index bitmasks in Events-owned ext keys; this keeps optional-service intent shareable without changing the photography wire schema.
- Sitemap generation uses explicit public-approved entries in scripts/sitemap-entries.mjs before dev/build; gated review listings and personal plan URLs are excluded, and lastmod is omitted without authoritative page-specific dates.
- Review inventory and photography load only through the release-gated practice bundle. Its explicit photography config verifies simulated shared slots through the existing contract and estimate engine, keeps choices shareable, and never populates production PHOTOGRAPHY_CONFIG or enables partner returns; generated examples remain labelled fictional.

- Shared button variants wrap labels and use minimum heights; marketplace grids and long enquiry text must shrink and wrap at their source rather than hiding page overflow, so encoded plan links cannot push actions offscreen.
- Catalogue photos use CatalogueImage and pre-generated responsive WebP files from scripts/generate-catalogue-images.mjs so preview and deployment match; slow/data-saving connections get one small variant with lazy loading and eager first-photo priority.
