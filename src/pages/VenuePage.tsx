import { useState, type CSSProperties } from "react";
import { ArrowRight, Car, UtensilsCrossed, Accessibility, LayoutGrid, Users } from "lucide-react";
import { SiteShell, SimulatedBadge } from "@/components/SiteShell";
import { PlanChip } from "@/components/planner/PlanChip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { encodePlan } from "@/lib/planner/codec";
import { surfaceHref } from "@/lib/planner/hosts";
import { planAtSpace, type StartContext } from "@/lib/planner/ops";
import type { VenuePage as VenuePageData } from "@/lib/planner/pages";
import type { PracticeBundle } from "@/lib/planner/practice";
import { usePlanParams } from "@/lib/planner/usePlanParams";
import { visitEnquiryMessage } from "@/lib/visit";
import { sendToWhatsApp } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const OCCASIONS: { id: string; label: string; text: string; ctx: Omit<StartContext, "date"> }[] = [
  { id: "wedding", label: "Wedding Celebration", text: "Baraat, walima and the days around them.", ctx: { occasion: "wedding", kind: "baraat", guests: 400 } },
  { id: "intimate", label: "Intimate Gathering", text: "A nikah or family dinner for a smaller circle.", ctx: { occasion: "intimate", kind: "nikah", guests: 120 } },
  { id: "special", label: "Special Occasion", text: "Anniversaries, milestones and company evenings.", ctx: { occasion: "special", kind: "other", guests: 200 } },
];
const HOSTING_ICONS = [Car, UtensilsCrossed, Accessibility, LayoutGrid];

export default function VenuePage({ page, data }: { page: VenuePageData; data: PracticeBundle }) {
  const cat = data.catalogue;
  const venue = cat.venues.find((v) => v.id === page.venueId)!;
  const { plan, activeId, token } = usePlanParams();
  const host = window.location.hostname;
  const [occasion, setOccasion] = useState(OCCASIONS.find((o) => o.id === plan?.context.occasion) ?? OCCASIONS[0]);
  const [visit, setVisit] = useState({ date: "", party: "" });
  const activeFn = plan?.functions.find((f) => f.id === activeId);
  const style = { "--biz": page.accent, "--biz-fg": "40 30% 98%" } as CSSProperties;
  const accent = "bg-[hsl(var(--biz))] text-[hsl(var(--biz-fg))] hover:bg-[hsl(var(--biz)/0.9)]";

  const planHere = (spaceId: string) => {
    const r = planAtSpace(plan, activeId, cat, venue.id, spaceId, { ...occasion.ctx });
    window.location.assign(surfaceHref({ page: "plan" }, { p: encodePlan(r.plan), f: r.functionId }, host));
  };
  const arrangeVisit = () => sendToWhatsApp({
    message: visitEnquiryMessage({ venueName: page.displayName, datePreference: visit.date || undefined, partySize: parseInt(visit.party, 10) || undefined, occasion: occasion.label }),
  });
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const decorRule = cat.rules.find((r) => r.venueId === venue.id && r.categoryId === "decor");
  const network = (decorRule?.roster ?? []).map((r) => ({ ...r, provider: cat.providers.find((p) => p.id === r.providerId)!, page: data.pages.find((p) => p.providerId === r.providerId) }));

  const sections: Record<string, JSX.Element> = {
    hero: (
      <section key="hero" className="relative mt-4 min-h-[70svh] overflow-hidden">
        <img src={page.hero} alt={`${page.displayName} at dusk`} width={1600} height={912} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/40 to-transparent" />
        <div className="relative mx-auto flex min-h-[70svh] max-w-6xl flex-col justify-end px-5 pb-12 text-background">
          <span className="w-fit rounded-full bg-background"><SimulatedBadge /></span>
          <h1 className="mt-3 font-serif text-5xl md:text-7xl">{page.displayName}</h1>
          <p className="mt-3 text-xl md:text-2xl">{page.tagline}</p>
          <p className="mt-1 text-sm opacity-80">{page.location}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button className={accent} onClick={() => scrollTo("visit")}>Arrange a Visit</Button>
            <Button variant="outline" className="border-background/60 bg-transparent text-background hover:bg-background/10 hover:text-background" onClick={() => scrollTo("spaces")}>Explore the Venue</Button>
          </div>
        </div>
      </section>
    ),
    occasions: (
      <section key="occasions" className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="font-serif text-3xl md:text-4xl">What are you celebrating?</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {OCCASIONS.map((o) => (
            <button key={o.id} type="button" aria-pressed={occasion.id === o.id} onClick={() => setOccasion(o)}
              className={cn("flex items-start justify-between rounded-lg border bg-card p-5 text-left transition-colors", occasion.id === o.id ? "border-[hsl(var(--biz))]" : "border-border hover:border-[hsl(var(--biz)/0.5)]")}>
              <span><span className="block font-serif text-xl">{o.label}</span><span className="mt-1 block text-sm text-muted-foreground">{o.text}</span></span>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[hsl(var(--biz))]" />
            </button>
          ))}
        </div>
      </section>
    ),
    chapters: (
      <section key="chapters" className="mx-auto max-w-6xl px-5 pb-16">
        <h2 className="font-serif text-3xl md:text-4xl">Experience the venue</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {page.chapters.map((c, i) => (
            <li key={c.title}>
              <img src={c.img} alt={c.title} loading="lazy" width={1200} height={912} className="aspect-[4/3] w-full rounded-lg object-cover" />
              <p className="mt-4 font-serif text-2xl text-[hsl(var(--biz))]">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="font-serif text-xl">{c.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{c.text}</p>
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => scrollTo("spaces")} className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-[hsl(var(--biz))]">Explore the spaces <ArrowRight className="h-4 w-4" /></button>
      </section>
    ),
    spaces: (
      <section key="spaces" id="spaces" className="mx-auto max-w-6xl scroll-mt-6 px-5 pb-16">
        <h2 className="font-serif text-3xl md:text-4xl">The spaces</h2>
        <p className="mt-2 text-sm text-muted-foreground">Choose a space to start or continue your plan for a {occasion.label.toLowerCase()}.</p>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {venue.spaces.map((s) => {
            const info = page.spaces[s.id];
            const current = activeFn?.venueId === venue.id && activeFn.spaceId === s.id;
            return (
              <article key={s.id} className="overflow-hidden rounded-lg border border-border bg-card" data-space={s.id}>
                {info && <img src={info.img} alt={s.name} loading="lazy" width={1200} height={912} className="aspect-[16/10] w-full object-cover" />}
                <div className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-2xl">{s.name}</h3>
                    <span className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs"><Users className="h-3 w-3" /> Up to {s.capacity}</span>
                  </div>
                  {info && <p className="mt-1 text-sm text-muted-foreground">{info.summary}</p>}
                  {info && <ul className="mt-3 space-y-1 text-sm">{info.features.map((f) => <li key={f}>· {f}</li>)}</ul>}
                  {current && <p className="mt-3 text-sm text-[hsl(var(--biz))]">Your <span className="capitalize">{activeFn!.kind}</span> is planned here.</p>}
                  <Button className={cn("mt-4 w-full", accent)} onClick={() => planHere(s.id)}>
                    {plan ? `Plan your ${activeFn?.kind ?? "event"} here` : "Plan your event here"}
                  </Button>
                  <p className="mt-2 text-xs text-muted-foreground">Opens your event plan with {s.name} selected. Nothing is booked.</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    ),
    visit: (
      <section key="visit" id="visit" className="scroll-mt-6 bg-[hsl(var(--biz))] text-[hsl(var(--biz-fg))]">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <p className="text-xs uppercase tracking-widest opacity-80">Plan your visit</p>
          <h2 className="mt-2 font-serif text-3xl md:text-4xl">A setting shaped around your occasion.</h2>
          <div className="mt-6 grid gap-3 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
            <label className="text-sm">Preferred visit date
              <Input type="date" value={visit.date} onChange={(e) => setVisit({ ...visit, date: e.target.value })} className="mt-1 bg-background text-foreground" />
            </label>
            <label className="text-sm">People visiting
              <Input type="number" min={1} value={visit.party} onChange={(e) => setVisit({ ...visit, party: e.target.value })} className="mt-1 bg-background text-foreground" />
            </label>
            <p className="text-sm">Celebration<span className="mt-1 flex h-10 items-center rounded-md bg-background/15 px-3">{occasion.label}</span></p>
            <Button variant="outline" className="border-[hsl(var(--biz-fg))] bg-transparent text-[hsl(var(--biz-fg))] hover:bg-background/10 hover:text-[hsl(var(--biz-fg))]" onClick={arrangeVisit}>Arrange a Visit</Button>
          </div>
          <p className="mt-3 text-xs opacity-80">Sends a visit request to the Dignitas desk on WhatsApp. It does not change your event plan.</p>
        </div>
      </section>
    ),
    hosting: (
      <section key="hosting" className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="font-serif text-3xl md:text-4xl">Hosting your guests</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-4">
          {page.hosting.map((h, i) => { const Icon = HOSTING_ICONS[i % 4]; return (
            <div key={h.title}><Icon className="h-6 w-6 text-primary" /><h3 className="mt-3 font-serif text-lg">{h.title}</h3><p className="mt-1 text-sm text-muted-foreground">{h.text}</p></div>
          ); })}
        </div>
      </section>
    ),
    network: (
      <section key="network" className="border-t border-border">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <p className="text-xs uppercase tracking-widest text-primary">In collaboration with Dignitas</p>
          <h2 className="mt-2 font-serif text-3xl md:text-4xl">The people behind the setting.</h2>
          <p className="mt-2 text-sm text-muted-foreground">Décor partners with a verified agreement at {venue.name}.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {network.map((n) => (
              <a key={n.providerId} href={n.page ? surfaceHref({ page: "decor", slug: n.page.slug }, { p: token, f: activeId }, host) : undefined}
                className="flex items-center justify-between rounded-lg border border-border bg-card p-5 hover:border-primary">
                <span><span className="block font-serif text-xl">{n.provider.displayName}</span><span className="text-xs text-muted-foreground">{n.standing === "exclusive" ? "Exclusive at" : "Accepted at"} {venue.name}</span></span>
                <ArrowRight className="h-4 w-4 text-primary" />
              </a>
            ))}
          </div>
        </div>
      </section>
    ),
  };

  return (
    <div style={style}>
      <SiteShell breadcrumb={["Venues", venue.city]} planChip={<PlanChip plan={plan} activeId={activeId} token={token} cat={cat} />}>
        <main className="pb-24 md:pb-0">{page.sections.map((s) => sections[s])}</main>
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 p-3 backdrop-blur md:hidden">
          <Button className={cn("w-full", accent)} onClick={() => scrollTo("visit")}>Arrange a Visit</Button>
        </div>
      </SiteShell>
    </div>
  );
}
