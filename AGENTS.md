# Architecture

- Keep the launch gate above all routes and lazy-load the homepage so, when the countdown is on, pre-launch visitors cannot navigate to the site or load its page content. Whether the countdown runs is the single COUNTDOWN_ENABLED switch in src/lib/launch.ts, so it can be restored without rewiring routes.
- Every route family — hub, venues, providers, plan and review — sits behind that same gate; wildcard provider subdomains (*.dignitas-events.com) resolve to this same gated SPA and must never bypass it.
- The event plan is page content: no plan state may be fetched, decoded or rendered before the gate admits a visitor.
- The single deadline is the LAUNCH_AT constant in src/lib/launch.ts; gate tests import that constant, and no other time value may duplicate it.
- docs/build-plan.md is the execution brief for the planner product; follow its stage order and estimate laws.
- Pages share SiteShell (logo home link + theme toggle) so every route family has one consistent frame.
- Planner pricing and plan links live in src/lib/planner as pure, tested functions; the share link (?p=) is the only place plan state is stored, and its strict schema keeps contact details out.
- Release readiness, not the countdown, decides what listings are public: src/lib/release.ts allows practice data only in dev, review builds (VITE_REVIEW_BUILD=1) or the review preview, and practice data loads on demand so public hosts never download it.
- Provider subdomains resolve through src/lib/planner/hosts.ts; every cross-surface link is built with surfaceHref so ?p= (plan) and ?f= (active function) travel with it.
- Provider pages render from per-business manifests (src/lib/planner/pages.ts): templates supply sections, each business chooses which appear and their order.
- Photography integration follows docs/integration/photography-events-contract.md and its single generated fixture file, which Events tests run unmodified; trusted catalogues come only from PHOTOGRAPHY_CONFIG by version (never a payload URL), fixtures stay out of it, and stored photography slots are re-verified on every estimate.
- Plan tokens are written as p2 and p1 stays readable; schema shape order is the token key order, so changes must keep the fixture tokens byte-identical.
- Visit enquiries (src/lib/visit.ts) never read or write plan state.
