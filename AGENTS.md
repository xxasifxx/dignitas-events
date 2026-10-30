# Architecture

- Keep the launch gate above all routes and lazy-load the homepage so pre-launch visitors cannot navigate to the site and do not load its page content. Use one timezone-explicit deadline shared by the gate and its tests.
- Every route family — hub, venues, providers, plan and review — sits behind that same gate; wildcard provider subdomains (*.dignitas-events.com) resolve to this same gated SPA and must never bypass it.
- The event plan is page content: no plan state may be fetched, decoded or rendered before the gate admits a visitor.
- The single deadline is the LAUNCH_AT constant in src/lib/launch.ts; gate tests import that constant, and no other time value may duplicate it.
- docs/build-plan.md is the execution brief for the planner product; follow its stage order and estimate laws.
- Pages share SiteShell (logo home link + theme toggle) so every route family has one consistent frame.
- Planner pricing and plan links live in src/lib/planner as pure, tested functions; the share link (?p=) is the only place plan state is stored, and its strict schema keeps contact details out.
