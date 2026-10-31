import { CatalogueImage } from "@/components/CatalogueImage";
import { useState, type CSSProperties } from "react";
import { ArrowRight, Car, UtensilsCrossed, DoorOpen, Users, Gem, Sprout, Sparkles, CalendarDays, Star, type LucideIcon } from "lucide-react";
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

const OCCASIONS: { id: string; label: string; text: string; icon: LucideIcon; ctx: Omit<StartContext, "date"> }[] = [
  { id: "wedding", label: "Wedding Celebration", text: "Baraat, walima and the days around them.", icon: Gem, ctx: { occasion: "wedding", kind: "baraat", guests: 400 } },
  { id: "intimate", label: "Intimate Gathering", text: "A nikah or family dinner for a smaller circle.", icon: Sprout, ctx: { occasion: "intimate", kind: "nikah", guests: 120 } },
  { id: "special", label: "Special Occasion", text: "Anniversaries, milestones and company evenings.", icon: Sparkles, ctx: { occasion: "special", kind: "other", guests: 200 } },
];
const HOSTING_ICONS = [Car, UtensilsCrossed, DoorOpen, Users];

export default function VenuePage({ page, data }: { page: VenuePageData; data: PracticeBundle }) {
  const cat = data.catalogue;
  const venue = cat.venues.find((v) => v.id === page.venueId);
  const { plan, activeId, token } = usePlanParams();
  const host = window.location.hostname;
  const [occasion, setOccasion] = useState(OCCASIONS.find((o) => o.id === plan?.context.occasion) ?? OCCASIONS[0]);
  const [visit, setVisit] = useState({ date: "", party: "" });
  const [chapterIdx, setChapterIdx] = useState(0);
  const activeFn = plan?.functions.find((f) => f.id === activeId);
  const style = { "--biz": page.accent, "--biz-fg": "40 30% 98%" } as CSSProperties;
  const accent = "bg-[hsl(var(--biz))] text-[hsl(var(--biz-fg))] hover:bg-[hsl(var(--biz)/0.9)]";

  if (!venue) return null;

  const planHere = (spaceId: string) => {
    const r = planAtSpace(plan, activeId, cat, venue.id, spaceId, { ...occasion.ctx });
    window.location.assign(surfaceHref({ page: "plan" }, { p: encodePlan(r.plan), f: r.functionId }, host));
  };
  const arrangeVisit = () => sendToWhatsApp({
    message: visitEnquiryMessage({ venueName: page.displayName, datePreference: visit.date || undefined, partySize: parseInt(visit.party, 10) || undefined, occasion: occasion.label }),
  });
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const decorRule = cat.rules.find((r) => r.venueId === venue.id && r.categoryId === "decor");
  const network = (decorRule?.roster ?? []).map((r) => ({ ...r, provider: cat.providers.find((p) => p.id === r.providerId), page: data.pages.find((p) => p.providerId === r.providerId) }));

  const chapter = page.chapters[chapterIdx] ?? page.chapters[0];
  const networkImg = (network.find((n) => n.page)?.page as { hero?: string } | undefined)?.hero ?? page.hero;

  const sections: Record<string, JSX.Element> = {
    hero: (
      <section key="hero" className="relative mt-4 min-h-[440px] md:min-h-[62svh] overflow-hidden">
        <CatalogueImage src={page.hero} sizes="100vw" loading="eager" fetchPriority="high" alt={`${page.displayName} at dusk`} width={1600} height={912} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-image-scrim/80 via-image-scrim/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-image-scrim/60 to-transparent" />
        <div className="relative mx-auto flex min-h-[440px] md:min-h-[62svh] max-w-6xl flex-col items-start justify-end px-5 pb-8 pt-8 text-image-ink">
          <span className="rounded-full bg-background/90"><SimulatedBadge /></span>
          <h1 className="mt-4 max-w-xl font-serif text-5xl leading-[1.05] md:text-7xl">{page.displayName}</h1>
          <p className="mt-4 font-serif text-2xl md:text-3xl">{page.tagline}</p>
          <p className="mt-2 text-sm opacity-85">{page.location}</p>
          <div className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button size="lg" className={cn("rounded-sm", accent)} onClick={() => scrollTo("visit")}>Arrange a Visit</Button>
            <Button size="lg" variant="outline" className="rounded-sm border-image-ink/70 bg-image-scrim/20 text-image-ink hover:bg-image-scrim/40 hover:text-image-ink" onClick={() => scrollTo("spaces")}>Explore the Venue</Button>
          </div>
        </div>
      </section>
    ),
    occasions: (
      <section key="occasions" className="mx-auto max-w-6xl px-5 py-12">
        <h2 className="text-center font-serif text-3xl">What are you celebrating?</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {OCCASIONS.map((o) => { const Icon = o.icon; return (
            <Button variant="outline" key={o.id} type="button" aria-pressed={occasion.id === o.id} onClick={() => setOccasion(o)} title={o.text}
              className={cn("flex h-auto items-center gap-4 whitespace-normal rounded-sm border bg-card px-5 py-4 text-left transition-colors", occasion.id === o.id ? "border-[hsl(var(--biz))] ring-1 ring-[hsl(var(--biz))]" : "border-border hover:border-[hsl(var(--biz)/0.5)]")}>
              <Icon className="h-6 w-6 shrink-0 text-primary" strokeWidth={1.4} />
              <span className="min-w-0 flex-1"><span className="block font-serif text-lg">{o.label}</span><span className="mt-1 block text-sm font-normal text-muted-foreground">{o.text}</span></span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </Button>
          ); })}
        </div>
      </section>
    ),
    chapters: (
      <section key="chapters" className="grid md:grid-cols-[3fr_2fr]">
        <CatalogueImage src={chapter.img} alt={chapter.title} loading="lazy" width={1200} height={912} className="aspect-[4/3] h-full w-full object-cover md:aspect-auto md:min-h-[440px]" />
        <div className="flex flex-col justify-center bg-card px-6 py-10 md:px-10">
          <p className="text-xs uppercase tracking-[0.2em] text-[hsl(var(--biz))]">Experience the venue</p>
          <h2 className="mt-3 font-serif text-3xl leading-tight md:text-4xl">From the first welcome to the final celebration.</h2>
          <ol className="mt-6">
            {page.chapters.map((c, i) => { const on = i === chapterIdx; return (
              <li key={c.title}>
                <button type="button" onClick={() => setChapterIdx(i)} aria-pressed={on}
                  className={cn("flex w-full items-center gap-4 border-b py-3.5 text-left", on ? "border-[hsl(var(--biz))] text-[hsl(var(--biz))]" : "border-border")}>
                  <span className={cn("font-serif text-lg", on ? "" : "text-muted-foreground")}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1 font-serif text-lg">{c.title}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                {on && <p className="pt-2 pl-10 text-sm text-muted-foreground">{c.text}</p>}
              </li>
            ); })}
          </ol>
          <button type="button" onClick={() => scrollTo("spaces")} className="mt-6 inline-flex items-center gap-2 self-end font-serif text-lg text-[hsl(var(--biz))]">Explore the spaces <ArrowRight className="h-4 w-4" /></button>
        </div>
      </section>
    ),
    spaces: (
      <section key="spaces" id="spaces" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-16">
        <h2 className="font-serif text-3xl md:text-4xl">The spaces</h2>
        <p className="mt-2 text-sm text-muted-foreground">Choose a space to start or continue your plan for a {occasion.label.toLowerCase()}.</p>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {venue.spaces.map((s) => {
            const info = page.spaces[s.id];
            const current = activeFn?.venueId === venue.id && activeFn.spaceId === s.id;
            return (
              <article key={s.id} className="overflow-hidden rounded-sm border border-border bg-card" data-space={s.id}>
                {info && <CatalogueImage src={info.img} alt={s.name} loading="lazy" width={1200} height={912} className="aspect-[16/10] w-full object-cover" />}
                <div className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-2xl">{s.name}</h3>
                    <span className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs"><Users className="h-3 w-3" /> Up to {s.capacity}</span>
                  </div>
                  {info && <p className="mt-1 text-sm text-muted-foreground">{info.summary}</p>}
                  {info && <ul className="mt-3 space-y-1 text-sm">{info.features.map((f) => <li key={f}>· {f}</li>)}</ul>}
                  {current && <p className="mt-3 text-sm text-[hsl(var(--biz))]">Your {activeFn?.label} is planned here.</p>}
                  <Button className={cn("mt-4 w-full rounded-sm", accent)} onClick={() => planHere(s.id)}>
                    {plan ? `Plan your ${activeFn?.label ?? "event"} here` : "Plan your event here"}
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
        <div className="mx-auto max-w-5xl px-5 py-14 md:text-center">
          <p className="text-xs uppercase tracking-[0.2em] opacity-80">Plan your visit</p>
          <h2 className="mt-2 font-serif text-3xl md:text-4xl">A setting shaped around your occasion.</h2>
          <div className="mt-8 grid gap-6 text-left md:grid-cols-3 md:text-center">
            <label className="block">
              <span className="flex items-center gap-3 md:flex-col md:gap-2"><Users className="h-6 w-6" strokeWidth={1.4} /><span className="font-serif text-lg">Your guest list</span></span>
              <Input type="number" min={1} placeholder="People visiting" value={visit.party} onChange={(e) => setVisit({ ...visit, party: e.target.value })}
                className="mt-2 rounded-none border-0 border-b border-[hsl(var(--biz-fg)/0.5)] bg-transparent text-[hsl(var(--biz-fg))] placeholder:text-[hsl(var(--biz-fg)/0.6)] md:text-center" />
            </label>
            <label className="block">
              <span className="flex items-center gap-3 md:flex-col md:gap-2"><CalendarDays className="h-6 w-6" strokeWidth={1.4} /><span className="font-serif text-lg">Your preferred date</span></span>
              <Input type="date" value={visit.date} onChange={(e) => setVisit({ ...visit, date: e.target.value })}
                className="mt-2 rounded-none border-0 border-b border-[hsl(var(--biz-fg)/0.5)] bg-transparent text-[hsl(var(--biz-fg))] md:text-center" />
            </label>
            <div>
              <span className="flex items-center gap-3 md:flex-col md:gap-2"><Star className="h-6 w-6" strokeWidth={1.4} /><span className="font-serif text-lg">Your celebration</span></span>
              <p className="mt-2 flex h-10 items-center border-b border-[hsl(var(--biz-fg)/0.5)] px-3 text-sm md:justify-center">{occasion.label}</p>
            </div>
          </div>
          <Button size="lg" variant="outline" className="mt-8 w-full rounded-sm border-[hsl(var(--biz-fg)/0.7)] bg-transparent px-14 font-serif text-lg text-[hsl(var(--biz-fg))] hover:bg-background/10 hover:text-[hsl(var(--biz-fg))] md:w-auto" onClick={arrangeVisit}>Plan a Visit</Button>
          <p className="mt-3 text-xs opacity-80">Sends a visit request to the Dignitas desk on WhatsApp. It does not change your event plan.</p>
        </div>
      </section>
    ),
    hosting: (
      <section key="hosting" className="mx-auto max-w-6xl px-5 py-16">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground md:text-center">Hosting your guests</p>
        <h2 className="mt-2 font-serif text-3xl md:text-center md:text-4xl">Thoughtful details for a seamless experience.</h2>
        <div className="mt-10 grid md:grid-cols-4 md:divide-x md:divide-border">
          {page.hosting.map((h, i) => { const Icon = HOSTING_ICONS[i % 4]; return (
            <div key={h.title} className="flex items-start gap-4 border-b border-border py-4 md:flex-col md:items-center md:border-0 md:px-6 md:py-0 md:text-center">
              <Icon className="h-7 w-7 shrink-0 text-primary" strokeWidth={1.4} />
              <div><h3 className="font-serif text-lg">{h.title}</h3><p className="mt-1 text-sm text-muted-foreground">{h.text}</p></div>
            </div>
          ); })}
        </div>
      </section>
    ),
    network: (
      <section key="network" className="mx-auto max-w-6xl px-5 pb-16">
        <div className="grid overflow-hidden rounded-sm bg-card md:grid-cols-2">
          <CatalogueImage src={networkImg} alt="Décor by partners in the Dignitas network" loading="lazy" width={1200} height={800} className="aspect-[16/9] h-full w-full object-cover" />
          <div className="flex flex-col justify-center p-6 md:p-10">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">In collaboration with Dignitas</p>
            <h2 className="mt-2 font-serif text-3xl">The people behind the setting.</h2>
            <p className="mt-2 text-sm text-muted-foreground">Décor partners with a verified agreement at {venue.name}.</p>
            <ul className="mt-4">
              {network.map((n) => (
                <li key={n.providerId}>
                  <a href={n.page ? surfaceHref({ page: "decor", slug: n.page.slug }, { p: token, f: activeId }, host) : undefined}
                    className="flex items-center justify-between border-b border-border py-3 hover:text-[hsl(var(--biz))]">
                    <span><span className="block font-serif text-lg">{n.provider?.displayName ?? n.providerId}</span><span className="text-xs text-muted-foreground">{n.standing === "exclusive" ? "Exclusive at" : "Accepted at"} {venue.name}</span></span>
                    <ArrowRight className="h-4 w-4 text-[hsl(var(--biz))]" />
                  </a>
                </li>
              ))}
            </ul>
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
