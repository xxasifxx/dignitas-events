import { CatalogueImage } from "@/components/CatalogueImage";
import { useState, type CSSProperties } from "react";
import { ArrowRight, Leaf, MapPin } from "lucide-react";
import { SiteShell, SimulatedBadge } from "@/components/SiteShell";
import { PlanChip } from "@/components/planner/PlanChip";
import { Button } from "@/components/ui/button";
import { surfaceHref } from "@/lib/planner/hosts";
import { compatibility, placeOffering } from "@/lib/planner/ops";
import type { DecorPage as DecorPageData } from "@/lib/planner/pages";
import type { PracticeBundle } from "@/lib/planner/practice";
import type { Offering } from "@/lib/planner/types";
import { usePlanParams } from "@/lib/planner/usePlanParams";
import { sendToWhatsApp } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

function PriceChip({ o }: { o: Offering }) {
  if (o.price.kind === "catalogue") return <span className="rounded-full border border-price-catalogue/40 px-2 py-0.5 text-xs text-price-catalogue">Catalogue price · {rs(o.price.amount)} {o.scope}</span>;
  if (o.price.kind === "quotation-required") return <span className="rounded-full border border-price-quotation/40 px-2 py-0.5 text-xs text-price-quotation">Quotation required</span>;
  return <span className="rounded-full border border-price-estimate/40 px-2 py-0.5 text-xs text-price-estimate">Your estimate</span>;
}

export default function DecorPage({ page, data }: { page: DecorPageData; data: PracticeBundle }) {
  const cat = data.catalogue;
  const provider = cat.providers.find((p) => p.id === page.providerId)!;
  const offerings = cat.offerings.filter((o) => o.providerId === page.providerId);
  const { plan, activeId, token, write, setActive } = usePlanParams();
  const host = window.location.hostname;
  const activeFn = plan?.functions.find((f) => f.id === activeId);
  const [notice, setNotice] = useState<string | null>(null);
  const style = { "--biz": page.accent } as CSSProperties;
  const venuePage = data.pages.find((p) => p.kind === "venue" && p.venueId === (activeFn?.venueId ?? "shahdin"));
  const venueName = activeFn ? cat.venues.find((v) => v.id === activeFn.venueId)?.name : undefined;

  const enquire = () => sendToWhatsApp({ message: `Décor enquiry: ${page.displayName}\n\nI'd like to talk about décor for my event.` });
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const add = (o: Offering) => {
    if (!plan || !activeFn) return;
    const r = placeOffering(plan, activeFn.id, o);
    write(r.plan, activeFn.id);
    const old = r.replaced && cat.offerings.find((x) => x.id === r.replaced)?.label;
    setNotice(old ? `${o.label} replaced ${old} in your ${activeFn.label}.` : `${o.label} added to your ${activeFn.label}.`);
  };

  const sections: Record<string, JSX.Element> = {
    hero: (
      <section key="hero" className="mt-4">
        <CatalogueImage src={page.hero} sizes="100vw" loading="eager" fetchPriority="high" alt={`${page.displayName} installation`} width={1600} height={912} className="aspect-[16/9] w-full object-cover md:aspect-[16/6]" />
        <div className="mx-auto max-w-6xl px-5">
          <div className="relative flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="bg-background pt-6 md:-mt-20 md:max-w-xl md:pr-10 md:pt-8 md:pl-6 md:-ml-6">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-xs uppercase tracking-[0.25em] text-[hsl(var(--biz))]">Décor &amp; Event Styling</p>
                <SimulatedBadge />
              </div>
              <h1 className="mt-3 font-serif text-5xl md:text-6xl">{page.displayName}</h1>
              <p className="mt-2 inline-flex items-center gap-1.5 text-base"><MapPin className="h-4 w-4" /> {page.location}</p>
              <p className="mt-3 font-serif text-xl">{page.tagline}</p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Button size="lg" className="rounded-sm bg-foreground text-background hover:bg-foreground/90" onClick={enquire}>Enquire through Dignitas <ArrowRight className="ml-1 h-4 w-4" /></Button>
                <Button size="lg" variant="outline" className="rounded-sm" onClick={() => scrollTo("work")}>View Portfolio</Button>
              </div>
            </div>
            <p className="inline-flex items-center gap-2 text-sm text-muted-foreground md:mt-6"><Leaf className="h-4 w-4 text-primary" /> Dignitas Network Member</p>
          </div>
        </div>
      </section>
    ),
    galleries: (
      <section key="galleries" id="work" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-14">
        <h2 className="font-serif text-3xl">Explore the work</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {page.galleries.map((g) => (
            <figure key={g.title}>
              <CatalogueImage src={g.img} alt={g.title} loading="lazy" width={1200} height={912} className="aspect-[16/10] w-full object-cover" />
              <figcaption className="mt-3"><span className="block font-serif text-lg">{g.title}</span><span className="mt-2 block h-px w-10 bg-primary" /><span className="mt-2 block text-sm text-muted-foreground">{g.text}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>
    ),
    offerings: (
      <section key="offerings" id="offerings" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-16">
        <h2 className="font-serif text-3xl md:text-4xl">Add to your event plan</h2>
        {plan ? (
          <div className="mt-4">
            <p className="text-sm text-muted-foreground">Choose which function this décor is for.</p>
            <div className="mt-2 flex flex-wrap gap-2" role="tablist">
              {plan.functions.map((f) => (
                <button key={f.id} role="tab" aria-selected={f.id === activeId} onClick={() => setActive(f.id)}
                  className={cn("rounded-full border px-4 py-1.5 text-sm", f.id === activeId ? "border-foreground bg-foreground text-background" : "border-border")}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">Décor is planned per function at a venue.{" "}
            {venuePage && <a className="underline underline-offset-4" href={surfaceHref({ page: "venue", slug: venuePage.slug }, {}, host, "spaces")}>Start from a venue</a>}
          </p>
        )}
        {notice && plan && (
          <p className="mt-4 rounded-md border border-price-catalogue/40 bg-card p-3 text-sm" role="status">
            {notice} <a className="font-medium underline underline-offset-4" href={surfaceHref({ page: "plan" }, { p: token, f: activeId }, host)}>Return to your plan →</a>
          </p>
        )}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {offerings.map((o) => {
            const d = page.offeringDetails[o.id];
            const verdict = activeFn ? compatibility(cat, activeFn.venueId, o) : null;
            const current = activeFn?.selections.find((s) => s.categoryId === o.categoryId);
            const selected = current?.offeringId === o.id;
            const currentLabel = current && cat.offerings.find((x) => x.id === current.offeringId)?.label;
            return (
              <article key={o.id} className="rounded-lg border border-border bg-card p-5" data-offering={o.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif text-2xl">{o.label}</h3>
                  <PriceChip o={o} />
                </div>
                {d && (
                  <>
                    <p className="mt-1 text-sm text-muted-foreground">{d.summary} · {d.scale}</p>
                    <ul className="mt-3 space-y-1 text-sm">{d.includes.map((x) => <li key={x}>· {x}</li>)}</ul>
                    <p className="mt-3 text-sm"><span className="font-medium">Replaces:</span> {d.replaces}</p>
                    <p className="text-sm"><span className="font-medium">Leaves in place:</span> {d.leavesInPlace}</p>
                  </>
                )}
                {verdict && (
                  <p className={cn("mt-3 inline-block rounded-full border px-2 py-0.5 text-xs", verdict.permitted ? "border-price-catalogue/40 text-price-catalogue" : "border-destructive/40 text-destructive")}>{verdict.label}</p>
                )}
                {activeFn && (
                  <Button className="mt-4 w-full" variant={selected ? "outline" : "default"} disabled={selected || !verdict?.permitted} onClick={() => add(o)}>
                    {selected ? `In your ${activeFn.label}` : current ? `Replace ${currentLabel} in ${activeFn.label}` : `Add to ${activeFn.label}`}
                  </Button>
                )}
              </article>
            );
          })}
        </div>
      </section>
    ),
    comparison: (
      <section key="comparison" className="mx-auto max-w-6xl px-5 pb-16">
        <h2 className="font-serif text-3xl">Compare packages</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-border"><th className="py-2 pr-4 font-medium">Package</th><th className="py-2 pr-4 font-medium">Scale</th><th className="hidden py-2 pr-4 font-medium md:table-cell">Replaces</th><th className="py-2 font-medium">Price</th></tr></thead>
            <tbody>
              {offerings.map((o) => (
                <tr key={o.id} className="border-b border-border align-top">
                  <td className="py-3 pr-4 font-serif text-base">{o.label}</td>
                  <td className="py-3 pr-4">{page.offeringDetails[o.id]?.scale}</td>
                  <td className="hidden py-3 pr-4 text-muted-foreground md:table-cell">{page.offeringDetails[o.id]?.replaces}</td>
                  <td className="py-3"><PriceChip o={o} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    ),
    enquire: (
      <section key="enquire" className="mx-auto max-w-6xl px-5 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm bg-card px-6 py-8 md:px-10">
          <div className="flex items-center gap-5">
            <Leaf className="hidden h-10 w-10 text-primary/50 md:block" strokeWidth={1} />
            <div><p className="font-serif text-2xl md:text-3xl">Planning something special?</p><p className="mt-1 text-sm text-muted-foreground">Tell us your date, venue and vision.</p></div>
          </div>
          <Button size="lg" className="rounded-sm bg-foreground text-background hover:bg-foreground/90" onClick={enquire}>Enquire through Dignitas <ArrowRight className="ml-1 h-4 w-4" /></Button>
        </div>
      </section>
    ),
  };

  return (
    <div style={style}>
      <SiteShell breadcrumb={["Décor & Event Styling", page.location.split(",")[0]]} planChip={<PlanChip plan={plan} activeId={activeId} token={token} cat={cat} />}>
        <main className="pb-24 md:pb-0" data-provider={provider.id}>
          {venueName && <p className="mx-auto max-w-6xl px-5 pt-4 text-sm text-muted-foreground">Showing compatibility for {venueName}.</p>}
          {page.sections.map((s) => sections[s])}
        </main>
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 p-3 backdrop-blur md:hidden">
          {plan ? (
            <a href={surfaceHref({ page: "plan" }, { p: token, f: activeId }, host)} className="block w-full rounded-md bg-foreground py-2.5 text-center text-sm font-medium text-background">Return to your plan</a>
          ) : (
            <Button className="w-full bg-foreground text-background hover:bg-foreground/90" onClick={enquire}>Enquire through Dignitas</Button>
          )}
        </div>
      </SiteShell>
    </div>
  );
}
