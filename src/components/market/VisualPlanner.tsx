import { CatalogueImage } from "@/components/CatalogueImage";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, ChevronRight, MapPin, Pencil, Plus, Search, Trash2, CalendarDays, Users, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMarketLanguage } from "./MarketShell";
import { addFunction, offeringsAt, placeOffering, setSpace } from "@/lib/planner/ops";
import { citySpaces, CORE_STRIPS, EXTRA_STRIPS, SERVICE_LABELS, hiddenServices, setServiceHidden, withDefaultQuote, byCost, offeringCost } from "@/lib/planner/visual";
import { estimate } from "@/lib/planner/engine";
import { money } from "@/lib/planner/navigation";
import type { PracticeBundle } from "@/lib/planner/practice";
import type { EventPlan, FunctionKind, Offering } from "@/lib/planner/types";
import { PhotographyChoices } from "./PhotographyChoices";

export const OCCASIONS: [FunctionKind, string, string][] = [["mehndi", "Mehndi", "مہندی"], ["nikah", "Nikah", "نکاح"], ["baraat", "Baraat", "بارات"], ["walima", "Walima", "ولیمہ"], ["corporate", "Corporate", "کاروباری تقریب"], ["other", "Other gathering", "دیگر تقریب"]];

export function FunctionChoices({ onChoose }: { onChoose: (kind: FunctionKind) => void }) {
  const { t } = useMarketLanguage();
  return <div className="flex flex-wrap gap-2">{OCCASIONS.map(([kind, en, ur]) => <Button key={kind} variant="outline" size="sm" onClick={() => onChoose(kind)}>{t(en, ur)}<Plus className="h-3 w-3" /></Button>)}</div>;
}

/** Core steps settled for a function: chosen, shared-covered or deliberately removed. */
export function coreProgress(plan: EventPlan, fnId: string) {
  const fn = plan.functions.find((f) => f.id === fnId);
  const hidden = hiddenServices(plan, fnId);
  const done = CORE_STRIPS.filter((c) => hidden.includes(c) || (c === "venue" ? fn?.venueId !== "unselected" && !!fn?.venueId : fn?.selections.some((s) => s.categoryId === c))).length;
  return { done, total: CORE_STRIPS.length };
}

export function VisualPlanner({ data, plan, activeId, write, setActive }: { data: PracticeBundle; plan: EventPlan; activeId: string; write: (p: EventPlan, f?: string) => void; setActive: (f: string) => void }) {
  const { t } = useMarketLanguage();
  const [adding, setAdding] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const switchTo = (id: string, alreadyActive = false) => {
    setAdding(false); if (!alreadyActive) setActive(id);
    // Land on the new function's heading just below the sticky bar, not the page top.
    requestAnimationFrame(() => { const el = document.querySelector<HTMLElement>(`[data-function="${id}"]`); if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); });
  };
  const index = plan.functions.findIndex((f) => f.id === activeId);
  const nextFn = plan.functions[index + 1];
  return <><div ref={barRef} className="planner-daybar" role="tablist" aria-label="Functions">{plan.functions.map((f, i) => {
    const p = data.pages.find((p) => p.kind === "venue" && p.venueId === f.venueId);
    const v = data.catalogue.venues.find((v) => v.id === f.venueId);
    const prog = coreProgress(plan, f.id);
    return <Button key={f.id} role="tab" aria-selected={f.id === activeId} variant="outline" className={`h-auto min-w-[150px] max-w-[240px] shrink-0 justify-start gap-3 rounded-sm p-2 ${f.id === activeId ? "border-primary bg-secondary" : ""}`} onClick={() => switchTo(f.id)}>{p ? <CatalogueImage src={p.kind === "venue" ? p.spaces[f.spaceId ?? ""]?.img ?? p.hero : p.hero} sizes="40px" width={64} height={64} loading="lazy" alt="" className="h-10 w-10 shrink-0 object-cover" /> : <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-muted font-serif text-lg">{String(i + 1).padStart(2, "0")}</span>}<span className="min-w-0 text-start"><span className="block text-sm font-medium">{f.label}</span><span className="block text-[11px] text-muted-foreground">{v?.city ?? t("Location open", "مقام منتخب کریں")} · {prog.done}/{prog.total}</span><span className="planner-progress" aria-hidden><span style={{ width: `${(prog.done / prog.total) * 100}%` }} /></span></span></Button>;
  })}<Button variant="outline" aria-label="Add function" className="h-auto min-h-14 shrink-0 border-dashed" onClick={() => setAdding(!adding)}><Plus />{t("Add function", "تقریب شامل کریں")}</Button></div>{adding && <AddFunctionPanel data={data} plan={plan} onAdd={(next, id) => { write(next, id); switchTo(id, true); }} />}<FunctionCanvas key={activeId} data={data} plan={plan} activeId={activeId} write={write} /><EventPhotography data={data} plan={plan} activeId={activeId} write={write} />
  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-border bg-card p-4"><p className="text-sm text-muted-foreground">{nextFn ? t(`Next: ${nextFn.label}`, `اگلی تقریب: ${nextFn.label}`) : t("All functions are on the board.", "تمام تقریبات شامل ہیں۔")}</p>{nextFn ? <Button variant="editorial" onClick={() => switchTo(nextFn.id)}>{t(`Continue to ${nextFn.label}`, `${nextFn.label} پر جائیں`)}<ChevronRight /></Button> : <Button variant="outline" onClick={() => { setAdding(true); barRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }}><Plus />{t("Add another function", "ایک اور تقریب")}</Button>}</div></>;
}

function FunctionCanvas({ data, plan, activeId, write }: { data: PracticeBundle; plan: EventPlan; activeId: string; write: (p: EventPlan, f?: string) => void }) {
  const { t } = useMarketLanguage();
  const fn = plan.functions.find((f) => f.id === activeId) ?? plan.functions[0];
  const venue = data.catalogue.venues.find((v) => v.id === fn.venueId);
  const [city, setCity] = useState(venue?.city ?? plan.context.city);
  const [locationOpen, setLocationOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  useEffect(() => { if (!venue) write(withDefaultQuote(plan, data.catalogue, fn.id, city), fn.id); }, [venue, fn.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [extras, setExtras] = useState<string[]>(fn.selections.map((s) => s.categoryId).filter((c) => !CORE_STRIPS.some((core) => core === c)));
  const removed: string[] = hiddenServices(plan, fn.id);
  const [query, setQuery] = useState("");
  const [fit, setFit] = useState(false);
  const [setting, setSetting] = useState("all");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [pending, setPending] = useState<EventPlan | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const snapTo = useRef<string | null>(null);
  useEffect(() => {
    const id = snapTo.current;
    if (!id) return;
    snapTo.current = null;
    const frame = requestAnimationFrame(() => {
      const el = rootRef.current?.querySelector<HTMLElement>(`[data-strip="${id}"]`);
      if (!el) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const rect = el.getBoundingClientRect();
      // Open strips align to the top; collapsed final strips only nudge into view.
      if (expanded === id || rect.top < 0 || rect.bottom > window.innerHeight) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: expanded === id ? "start" : "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  });
  const cat = data.catalogue;
  const cities = Array.from(new Set(cat.venues.map((v) => v.city)));
  const label = (category: string) => t(...(SERVICE_LABELS[category] ?? [category, category]));
  const est = estimate(plan, cat);
  const patchFunction = (change: (f: EventPlan["functions"][number]) => void) => { const next = structuredClone(plan); const f = next.functions.find((f) => f.id === fn.id); if (f) { change(f); write(next, fn.id); } };
  const open = (category: string) => { snapTo.current = category; setExpanded(category); setQuery(""); setSetting("all"); };
  // A swap collapses the strip in place; the quote is already complete, so nothing else opens.
  const advance = (category: string, _nextPlan?: EventPlan) => { snapTo.current = category; setExpanded(null); setQuery(""); };
  const remove = (category: string) => { const source = plan; const next = setServiceHidden(source, fn.id, category, true); const f = next.functions.find((f) => f.id === fn.id); if (f) f.selections = f.selections.filter((s) => s.categoryId !== category); write(next, fn.id); setExtras(extras.filter((c) => c !== category)); advance(category, next); };
  const imageFor = (offer: Offering) => data.stories[offer.id]?.image ?? data.pages.find((p) => p.providerId === offer.providerId)?.hero;
  const venueImage = data.pages.find((p) => p.kind === "venue" && p.venueId === fn.venueId);
  const locationImage = venueImage?.kind === "venue" ? venueImage.spaces[fn.spaceId ?? ""]?.img ?? venueImage.hero : undefined;
  const chooseVenue = (venueId: string, spaceId: string) => {
    const next = setSpace(plan, cat, fn.id, venueId, spaceId);
    // Swaps apply immediately; the quote total updates live, so no confirmation step hides the result.
    write(withDefaultQuote(next, cat, fn.id), fn.id); setLocationOpen(false); advance("venue", next);
  };
  const choose = (o: Offering) => { const next = placeOffering(plan, fn.id, o).plan; write(next, fn.id); advance(o.categoryId, next); };
  const selectedExtras = fn.selections.map((s) => s.categoryId).filter((c) => !CORE_STRIPS.some((core) => core === c));
  const categories = [...CORE_STRIPS, ...new Set([...selectedExtras, ...extras])].filter((c) => !removed.includes(c));
  const fnTotal = est.lines.filter((l) => l.id.startsWith(`${fn.id}:`)).reduce((sum, l) => sum + (l.amount ?? 0), 0);
  const fnQuoted = est.lines.some((l) => l.id.startsWith(`${fn.id}:`) && l.amount == null);
  return <div ref={rootRef} className="mt-4 min-w-0" data-function={fn.id}>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><h2 className="font-serif text-2xl">{fn.label}</h2><p className="mt-1 text-sm"><span className="font-medium">{money(fnTotal)}</span>{fnQuoted && <span className="text-muted-foreground"> + {t("quotes", "قیمتیں درکار")}</span>}</p><p className="mt-1 text-xs text-muted-foreground">{t("Starting quote · lowest-cost choices are filled in. Tap any to change it.", "ابتدائی قیمت · سب سے کم قیمت انتخاب پہلے سے منتخب ہیں۔ بدلنے کے لیے کسی پر ٹیپ کریں۔")}</p></div><Button variant="ghost" size="sm" onClick={() => setDetailsOpen(!detailsOpen)} aria-expanded={detailsOpen}><Users className="h-4 w-4" />{fn.guests} {t("guests", "مہمان")}<ChevronDown className="h-3 w-3" /></Button></div>
    {detailsOpen && <div className="mb-4 flex flex-wrap items-end gap-4 border-y border-border py-4"><label className="text-xs text-muted-foreground">{t("Guest count", "مہمانوں کی تعداد")}<Input aria-label={`${fn.kind} guests`} type="number" min={1} max={20000} className="mt-1 w-32" value={fn.guests} onChange={(e) => { const n = Number(e.target.value); if (Number.isInteger(n) && n >= 1 && n <= 20000) patchFunction((f) => { f.guests = n; }); }} /></label><p className="max-w-xs text-xs text-muted-foreground">{t("Capacity and per-guest menus use this count.", "گنجائش اور فی مہمان کھانے کی قیمت اسی تعداد سے ہیں۔")}</p></div>}
    <section className={`visual-strip ${!locationOpen && locationImage ? "visual-strip-selected" : ""}`}>
      {!locationOpen && locationImage && <CatalogueImage src={locationImage} alt="" width={1536} height={1024} loading="lazy" sizes="(max-width: 767px) 100vw, 800px" className="visual-strip-background" />}
      <div className="relative z-10 flex items-center justify-between gap-3 p-4"><div className="flex items-center gap-3"><MapPin className="h-4 w-4" /><div><p className="text-[10px] uppercase opacity-80">{t("LOCATION", "شہر")}</p><p className="font-serif text-xl">{city}</p></div></div><Button variant={locationOpen ? "ghost" : "outline"} size="sm" className={!locationOpen && locationImage ? "visual-image-button" : ""} aria-label="Edit location" aria-expanded={locationOpen} title={t("Edit location", "شہر بدلیں")} onClick={() => setLocationOpen(!locationOpen)}>{locationOpen ? <ChevronDown /> : <Pencil className="h-4 w-4" />}</Button></div>
      {locationOpen && <div className="px-4 pb-4"><label className="text-xs text-muted-foreground">{t("Function city", "اس تقریب کا شہر")}<select aria-label="Function city" className="market-select mt-2" value={city} onChange={(e) => { setCity(e.target.value); const cleared = structuredClone(plan); const f = cleared.functions.find((x) => x.id === fn.id); if (f) { f.venueId = "unselected"; f.spaceId = undefined; f.selections = f.selections.filter((s) => !["venue", "decor", "catering"].includes(s.categoryId)); } write(withDefaultQuote(cleared, cat, fn.id, e.target.value), fn.id); setLocationOpen(false); }}>{cities.map((c) => <option key={c}>{c}</option>)}</select></label></div>}
    </section>
    {categories.map((category, index) => {
      const selected = fn.selections.find((s) => s.categoryId === category);
      const offer = cat.offerings.find((o) => o.id === selected?.offeringId);
      const sharedPhoto = category === "photography" ? plan.shared.find((s) => s.photography && s.covers.includes(fn.id)) : undefined;
      const photoStudio = data.photography.studios.find((s) => s.id === sharedPhoto?.photography?.providerId);
      const photoPackage = data.photography.packages.find((p) => p.id === sharedPhoto?.photography?.packageSpecId);
      const image = category === "venue" ? locationImage : photoStudio?.image ?? (offer ? imageFor(offer) : undefined);
      const story = offer ? data.stories[offer.id] : undefined;
      const active = expanded === category && !locationOpen;
      const line = selected ? est.lines.find((l) => l.id === `${fn.id}:${fn.selections.indexOf(selected)}`) : undefined;
      const options = category === "venue" ? [] : byCost(offeringsAt(cat, fn.venueId, fn.spaceId, category).filter((o) => `${o.label} ${cat.providers.find((p) => p.id === o.providerId)?.displayName ?? ""}`.toLowerCase().includes(query.toLowerCase())), fn.guests);
      const spaces = citySpaces(cat, city, fit ? fn.guests : undefined).filter(({ venue: v, space: s }) => `${v.name} ${s.name}`.toLowerCase().includes(query.toLowerCase()) && (setting === "all" || (setting === "outside" ? /lawn|courtyard|outdoor/i.test(s.name) : !/lawn|courtyard|outdoor/i.test(s.name)))).map((x) => ({ ...x, cost: offeringCost(cat.offerings.find((o) => o.categoryId === "venue" && o.providerId === x.venue.providerId && o.spaceIds?.includes(x.space.id)), fn.guests) })).sort((a, b) => a.cost - b.cost);
      const top = <T,>(list: T[], isSelected: (x: T) => boolean) => { const head = list.slice(0, 4); const chosen = list.find(isSelected); return chosen && !head.includes(chosen) ? [chosen, ...head.slice(0, 3)] : head; };
      const totalOptions = category === "venue" ? spaces.length : options.length;
      const blocked = category !== "venue" && !venue;
      return <section key={category} data-strip={category} className={`visual-strip ${!active && image ? "visual-strip-selected" : ""} ${active ? "visual-strip-open" : ""} ${!active && (offer || sharedPhoto) && !image ? "visual-strip-confirmed" : ""}`}>
        {!active && image && <CatalogueImage src={image} alt="" width={1536} height={1024} loading="lazy" sizes="(max-width: 767px) 100vw, 800px" className="visual-strip-background" />}
        <div className={`relative z-10 flex min-h-20 items-center gap-3 p-4 ${!active && !blocked ? "cursor-pointer" : ""}`} onClick={(e) => { if (!active && !blocked && !(e.target as HTMLElement).closest("button")) open(category); }}><span className="self-start pt-1 text-[10px] tabular-nums opacity-70">{String(index + 1).padStart(2, "0")}</span><div className="min-w-0 flex-1"><p className="text-[10px] uppercase opacity-80">{label(category)}</p><h3 className="mt-1 text-lg leading-tight">{active ? t("Choose your", "منتخب کریں") + " " + label(category) : offer?.label ?? (sharedPhoto ? t("Shared coverage selected", "مشترکہ کوریج منتخب") : t("Not selected", "ابھی منتخب نہیں"))}</h3>{!active && offer && <p className="mt-1 text-[11px] opacity-90">{line?.amount != null ? money(line.amount) : t("Quotation required", "قیمت درکار")} · {category === "venue" ? `${cat.venues.find((v) => v.id === fn.venueId)?.city} · ${cat.venues.find((v) => v.id === fn.venueId)?.spaces.find((s) => s.id === fn.spaceId)?.capacity} ${t("capacity", "گنجائش")}` : cat.providers.find((p) => p.id === offer.providerId)?.displayName}</p>}</div><Button variant="outline" size="icon" disabled={blocked} className={!active && image ? "visual-image-button shrink-0" : "shrink-0"} aria-expanded={active} aria-controls={`choices-${fn.id}-${category}`} title={`${active ? "Close" : offer || sharedPhoto ? "Edit" : "Choose"} ${label(category)}`} aria-label={`${active ? "Close" : offer || sharedPhoto ? "Edit" : "Choose"} ${category}`} onClick={() => active ? setExpanded(null) : open(category)}>{active ? <ChevronDown className="h-4 w-4" /> : offer || sharedPhoto ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}</Button>{category !== "venue" && <Button variant="ghost" size="icon" aria-label={`Remove ${category}`} title={t("Remove this service", "خدمت ہٹائیں")} className={!active && image ? "visual-image-button shrink-0" : "shrink-0 text-muted-foreground"} onClick={() => remove(category)}><Trash2 className="h-4 w-4" /></Button>}</div>
        {!active && sharedPhoto && <div className="relative z-10 px-4 pb-3 text-xs"><p>{photoStudio?.name} · {photoPackage ? t(photoPackage.name, photoPackage.ur) : sharedPhoto.photography?.packageSpecId}</p><p className="mt-1">{t("Covers", "کوریج")}: {sharedPhoto.covers.map((id) => plan.functions.find((f) => f.id === id)?.label ?? id).join(" · ")}</p><p className="mt-1">{t("Illustrative · dates, crew and availability unconfirmed", "مثالی · تاریخ، عملہ اور دستیابی غیر مصدقہ")}</p></div>}
        {!active && story && <details className="relative z-10 px-4 pb-3"><summary className="flex cursor-pointer items-center gap-2 text-xs">{t("Scope & inclusions", "کام اور شامل خدمات")}<ChevronDown className="h-3 w-3" /></summary><p className="mt-2 text-xs leading-relaxed">{t(story.summary, story.ur)}</p></details>}
        {!active && line?.issues.map((issue) => <p key={issue} className="relative z-10 px-4 pb-3 text-xs">{issue}</p>)}
        {active && <div id={`choices-${fn.id}-${category}`} className="px-4 pb-5">
          {<>
            <div className="mb-4 flex flex-wrap gap-2"><div className="relative min-w-0 flex-1"><Search className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" /><Input aria-label={`Search ${category}`} placeholder={t("Search choices", "انتخاب تلاش کریں")} value={query} onChange={(e) => setQuery(e.target.value)} className="ps-9" /></div>{category === "venue" && <Button variant={fit ? "editorial" : "outline"} size="sm" className="h-10" aria-pressed={fit} onClick={() => setFit(!fit)}><Users className="h-3 w-3" />{t("Fits", "گنجائش")} {fn.guests}</Button>}</div>
            {category === "venue" && <div className="mb-4 flex flex-wrap gap-2">{[["all", "All settings", "تمام مقامات"], ["inside", "Indoor", "اندرونی"], ["outside", "Outdoor", "بیرونی"]].map(([value, en, ur]) => <Button key={value} size="sm" variant={setting === value ? "editorial" : "outline"} aria-pressed={setting === value} onClick={() => setSetting(value)}>{t(en, ur)}</Button>)}</div>}
            <div className="visual-choices">
              {category === "venue" ? top(spaces, (x) => x.venue.id === fn.venueId && x.space.id === fn.spaceId).map(({ venue: v, space: s }) => {
                const p = data.pages.find((p) => p.kind === "venue" && p.venueId === v.id);
                const img = p?.kind === "venue" ? p.spaces[s.id]?.img ?? p.hero : undefined;
                const hire = cat.offerings.find((o) => o.categoryId === "venue" && o.providerId === v.providerId && o.spaceIds?.includes(s.id));
                return <Button key={`${v.id}-${s.id}`} variant="ghost" className="visual-choice" aria-label={`Select ${v.name} ${s.name}`} onClick={() => chooseVenue(v.id, s.id)}>{img && <CatalogueImage src={img} alt={s.name} sizes="(max-width: 767px) 44vw, 220px" width={320} height={240} loading="lazy" />}<span className="block px-2 py-3 text-start"><span className="block text-[10px] text-muted-foreground">{v.name}</span><span className="mt-1 block text-sm font-medium">{s.name}</span><span className="mt-2 block text-[11px] text-muted-foreground">{s.capacity} {t("guests", "مہمان")} · {hire?.price.kind === "catalogue" ? money(hire.price.amount) : t("Quotation", "قیمت درکار")}</span></span>{s.id === fn.spaceId && v.id === fn.venueId && <span className="visual-choice-check"><Check className="h-3 w-3" /></span>}</Button>;
              }) : top(options, (o) => o.id === selected?.offeringId).map((o) => { const img = imageFor(o); const story = data.stories[o.id]; return <Button key={o.id} variant="ghost" className="visual-choice" aria-label={`Select ${o.label}`} onClick={() => choose(o)}>{img ? <CatalogueImage src={img} alt={o.label} sizes="(max-width: 767px) 44vw, 220px" width={320} height={240} loading="lazy" /> : <span className="flex aspect-[4/3] w-full items-center justify-center bg-muted text-muted-foreground"><ImageIcon className="h-6 w-6" /></span>}<span className="block px-2 py-3 text-start"><span className="block text-sm font-medium">{o.label}</span><span className="mt-2 block text-[11px] text-muted-foreground">{o.price.kind === "catalogue" ? `${money(o.price.amount)} / ${o.scope.replace("per-", "")}` : t("Quotation required", "قیمت درکار")}</span>{story && <span className="mt-2 line-clamp-2 block text-[11px] leading-relaxed text-muted-foreground">{t(story.summary, story.ur)}</span>}</span>{selected?.offeringId === o.id && <span className="visual-choice-check"><Check className="h-3 w-3" /></span>}</Button>; })}
            </div>
            {totalOptions === 0 && <p className="py-4 text-sm text-muted-foreground">{t("No matching choices in this review catalogue.", "اس مثالی فہرست میں موزوں انتخاب نہیں۔")}</p>}
            <p className="mt-4 text-[10px] text-muted-foreground">{totalOptions > 4 ? t(`Lowest-cost 4 of ${totalOptions} · search to find others`, `${totalOptions} میں سے کم قیمت 4 · دیگر کے لیے تلاش کریں`) : t("Illustrative · availability unconfirmed", "مثالی · دستیابی غیر مصدقہ")}</p>
          </>}
        </div>}
      </section>;
    })}
    {pending && <div role="dialog" aria-label="Review venue change" className="my-4 border border-primary bg-secondary p-5"><h3 className="text-xl">{t("Change this function’s venue?", "اس تقریب کا مقام بدلیں؟")}</h3><p className="mt-2 text-sm text-muted-foreground">{t("Venue hire changes. Your other selections stay for review; nothing is removed automatically.", "مقام کا کرایہ بدلے گا۔ دیگر انتخاب جائزے کے لیے برقرار؛ خود بخود حذف نہیں ہوں گے۔")}</p><p className="mt-3 text-sm">{money(est.indicativeTotal)} → {money(estimate(pending, cat).indicativeTotal)}</p>{estimate(pending, cat).blocking.map((b) => <p key={b} className="mt-2 text-xs text-destructive">{b}</p>)}<div className="mt-4 flex flex-wrap gap-2"><Button variant="editorial" onClick={() => { write(pending, fn.id); setPending(null); setLocationOpen(false); advance("venue", pending); }}>{t("Apply venue change", "مقام بدلیں")}</Button><Button variant="outline" onClick={() => setPending(null)}>{t("Keep current venue", "موجودہ مقام رکھیں")}</Button></div></div>}
    <div data-strip="extras" className="visual-snap mt-6 border-t border-border pt-5"><p className="mb-3 text-xs uppercase text-muted-foreground">{t("ADD TO THIS FUNCTION", "اس تقریب میں شامل کریں")}</p><div className="flex flex-wrap gap-2">{[...removed.filter((c) => CORE_STRIPS.some((core) => core === c)), ...EXTRA_STRIPS].filter((c) => !extras.includes(c) && !fn.selections.some((s) => s.categoryId === c)).map((c) => <Button key={c} variant="outline" size="sm" className="rounded-full text-xs" disabled={!venue} onClick={() => { if (CORE_STRIPS.some((core) => core === c)) { write(withDefaultQuote(setServiceHidden(plan, fn.id, c, false), cat, fn.id), fn.id); snapTo.current = c; } else { setExtras([...extras, c]); open(c); } }}><Plus className="h-3 w-3" />{label(c)}</Button>)}</div></div>
    <div className="mt-6 border-y border-border py-4"><details><summary className="flex cursor-pointer items-center gap-2 text-sm"><CalendarDays className="h-4 w-4" />{fn.date ? fn.date : t("Dates & availability · still open", "تاریخ اور دستیابی · ابھی باقی")}<ChevronDown className="ms-auto h-4 w-4" /></summary><p className="mt-3 text-xs text-muted-foreground">{t("Live provider calendars are not connected. A preferred date is tentative, not confirmed availability.", "فراہم کنندہ کا کیلنڈر ابھی منسلک نہیں۔ پسندیدہ تاریخ عارضی ہے، دستیابی کی تصدیق نہیں۔")}</p><Input type="date" aria-label={`${fn.kind} preferred date`} value={fn.date ?? ""} className="mt-3 max-w-xs" onChange={(e) => patchFunction((f) => { f.date = e.target.value || undefined; f.dateTentative = true; })} /></details></div>
  </div>;
}

/** Photography is hired once and covers several functions, so it sits outside the per-function strips. */
function EventPhotography({ data, plan, activeId, write }: { data: PracticeBundle; plan: EventPlan; activeId: string; write: (p: EventPlan, f?: string) => void }) {
  const { t } = useMarketLanguage();
  const [open, setOpen] = useState(false);
  const shared = plan.shared.find((s) => s.photography);
  const studio = data.photography.studios.find((s) => s.id === shared?.photography?.providerId);
  const pkg = data.photography.packages.find((p) => p.id === shared?.photography?.packageSpecId);
  const fnId = shared?.covers[0] ?? activeId;
  const ref = useRef<HTMLElement>(null);
  const toggle = () => { setOpen(!open); if (!open) requestAnimationFrame(() => ref.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })); };
  return <section ref={ref} data-strip="photography" className={`visual-strip mt-6 ${!open && studio ? "visual-strip-selected" : ""} ${open ? "visual-strip-open" : ""}`}>
    {!open && studio?.image && <CatalogueImage src={studio.image} alt="" width={1536} height={1024} loading="lazy" sizes="(max-width: 767px) 100vw, 800px" className="visual-strip-background" />}
    <div className="relative z-10 flex min-h-20 items-center gap-3 p-4"><div className="min-w-0 flex-1"><p className="text-[10px] uppercase opacity-80">{t("PHOTOGRAPHY · WHOLE EVENT", "فوٹوگرافی · پوری تقریب")}</p><h3 className="mt-1 text-lg leading-tight">{studio ? `${studio.name} · ${pkg ? t(pkg.name, pkg.ur) : ""}` : t("One studio for all your functions", "تمام تقریبات کے لیے ایک اسٹوڈیو")}</h3>{!open && shared && <p className="mt-1 text-[11px] opacity-90">{t("Covers", "کوریج")}: {shared.covers.map((id) => plan.functions.find((f) => f.id === id)?.label ?? id).join(" · ")}</p>}</div><Button variant="outline" size="icon" className={!open && studio ? "visual-image-button shrink-0" : "shrink-0"} aria-expanded={open} aria-label={`${open ? "Close" : studio ? "Edit" : "Choose"} photography`} onClick={toggle}>{open ? <ChevronDown className="h-4 w-4" /> : studio ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}</Button>{studio && <Button variant="ghost" size="icon" aria-label="Remove photography" className={!open ? "visual-image-button shrink-0" : "shrink-0"} onClick={() => { let next = plan; for (const id of shared?.covers ?? []) next = data.photography.removeCoverage(next, id); write(next, activeId); setOpen(false); }}><Trash2 className="h-4 w-4" /></Button>}</div>
    {open && <div className="px-4 pb-5"><PhotographyChoices plan={plan} fnId={fnId} data={data} onChoose={(next) => { write(next, activeId); setOpen(false); }} /></div>}
  </section>;
}


/** Same three inputs as the first function: occasion, city and guests. */
function AddFunctionPanel({ data, plan, onAdd }: { data: PracticeBundle; plan: EventPlan; onAdd: (plan: EventPlan, id: string) => void }) {
  const { t } = useMarketLanguage();
  const cat = data.catalogue;
  const last = plan.functions[plan.functions.length - 1];
  const cities = Array.from(new Set(cat.venues.map((v) => v.city)));
  const [city, setCity] = useState(cat.venues.find((v) => v.id === last?.venueId)?.city ?? plan.context.city);
  const [guests, setGuests] = useState(last?.guests ?? 150);
  const add = (kind: FunctionKind) => {
    const out = addFunction(plan, cat, kind);
    const f = out.plan.functions.find((x) => x.id === out.functionId);
    if (f) f.guests = guests;
    onAdd(withDefaultQuote(out.plan, cat, out.functionId, city), out.functionId);
  };
  return <div className="border-y border-border py-4">
    <div className="mb-4 flex flex-wrap items-end gap-4">
      <label className="text-xs text-muted-foreground">{t("City", "شہر")}<select aria-label="New function city" className="market-select mt-1" value={city} onChange={(e) => setCity(e.target.value)}>{cities.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label className="text-xs text-muted-foreground">{t("Guests", "مہمان")}<Input aria-label="New function guests" type="number" min={1} max={20000} className="mt-1 w-28" value={guests} onChange={(e) => { const n = Number(e.target.value); if (Number.isInteger(n) && n >= 1 && n <= 20000) setGuests(n); }} /></label>
    </div>
    <p className="mb-2 text-xs text-muted-foreground">{t("Which function?", "کون سی تقریب؟")}</p>
    <FunctionChoices onChoose={add} />
  </div>;
}
