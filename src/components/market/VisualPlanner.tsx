import { CatalogueImage } from "@/components/CatalogueImage";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Pencil, Plus, Search, Trash2, CalendarDays, Users, Image as ImageIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMarketLanguage } from "./MarketShell";
import { offeringsAt, placeOffering, setSpace } from "@/lib/planner/ops";
import { addNamedFunction, citySpaces, CORE_STRIPS, EXTRA_GROUPS, HERO_ADDONS, FUNCTION_SUGGESTIONS, SERVICE_LABELS, hiddenServices, setServiceHidden, withDefaultQuote, byCost, offeringCost, type NewFunction } from "@/lib/planner/visual";
import { estimate } from "@/lib/planner/engine";
import { money } from "@/lib/planner/navigation";
import type { PracticeBundle } from "@/lib/planner/practice";
import type { EventPlan, Offering } from "@/lib/planner/types";
import { PhotographyChoices } from "./PhotographyChoices";

const smooth = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth") as ScrollBehavior;

/** Name, city and guests: the only three things needed before a function gets its default quote. */
export function FunctionForm({ cities, initial, submitLabel, onSubmit, onCancel }: { cities: string[]; initial: Partial<NewFunction>; submitLabel: string; onSubmit: (v: NewFunction) => void; onCancel?: () => void }) {
  const { t } = useMarketLanguage();
  const [name, setName] = useState(initial.name ?? "");
  const [city, setCity] = useState(initial.city ?? cities[0]);
  const [guests, setGuests] = useState(String(initial.guests ?? 150));
  const n = Number(guests);
  const valid = name.trim().length > 0 && Number.isInteger(n) && n >= 1 && n <= 20000;
  return <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (valid) onSubmit({ name, city, guests: n }); }}>
    <label className="block text-xs text-muted-foreground">{t("Name", "نام")}<Input aria-label="Function name" maxLength={80} className="mt-1" placeholder={t("e.g. Mehndi, Aunty's dinner", "مثلاً مہندی")} value={name} onChange={(e) => setName(e.target.value)} /></label>
    <div className="flex flex-wrap gap-2">{FUNCTION_SUGGESTIONS.map(([en, ur]) => <Button key={en} type="button" size="sm" variant={name === en ? "editorial" : "outline"} className="rounded-full text-xs" onClick={() => setName(en)}>{t(en, ur)}</Button>)}</div>
    <div className="flex flex-wrap items-end gap-4">
      <label className="text-xs text-muted-foreground">{t("City", "شہر")}<select aria-label="Function city" className="market-select mt-1" value={city} onChange={(e) => setCity(e.target.value)}>{cities.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label className="text-xs text-muted-foreground">{t("Guests", "مہمان")}<Input aria-label="Function guests" type="number" min={1} max={20000} className="mt-1 w-28" value={guests} onChange={(e) => setGuests(e.target.value)} /></label>
    </div>
    <div className="flex flex-wrap gap-2"><Button type="submit" variant="editorial" disabled={!valid}>{submitLabel}</Button>{onCancel && <Button type="button" variant="ghost" onClick={onCancel}>{t("Cancel", "منسوخ")}</Button>}</div>
  </form>;
}

export function VisualPlanner({ data, plan, activeId, write, setActive }: { data: PracticeBundle; plan: EventPlan; activeId: string; write: (p: EventPlan, f?: string) => void; setActive: (f: string) => void }) {
  const { t } = useMarketLanguage();
  const [adding, setAdding] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const cat = data.catalogue;
  const cities = Array.from(new Set(cat.venues.map((v) => v.city)));
  const est = estimate(plan, cat);
  // Keep the active tab visible inside the horizontal bar.
  useEffect(() => { barRef.current?.querySelector<HTMLElement>(`[data-tab="${activeId}"]`)?.scrollIntoView({ behavior: smooth(), block: "nearest", inline: "nearest" }); }, [activeId, plan.functions.length]);
  const switchTo = (id: string, alreadyActive = false) => {
    setAdding(false); if (!alreadyActive) setActive(id);
    requestAnimationFrame(() => { const el = document.querySelector<HTMLElement>(`[data-function="${id}"]`); if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: smooth(), block: "start" }); });
  };
  const last = plan.functions[plan.functions.length - 1];
  return <>
    <div ref={barRef} className="planner-daybar" role="tablist" aria-label="Functions">{plan.functions.map((f) => {
      const p = data.pages.find((p) => p.kind === "venue" && p.venueId === f.venueId);
      const v = cat.venues.find((v) => v.id === f.venueId);
      const total = est.lines.filter((l) => l.id.startsWith(`${f.id}:`)).reduce((s, l) => s + (l.amount ?? 0), 0);
      return <Button key={f.id} data-tab={f.id} role="tab" aria-selected={f.id === activeId && !adding} variant="outline" className={`h-auto min-w-[150px] max-w-[240px] shrink-0 justify-start gap-3 rounded-sm p-2 ${f.id === activeId && !adding ? "border-primary bg-secondary" : ""}`} onClick={() => switchTo(f.id)}>{p?.kind === "venue" && <CatalogueImage src={p.spaces[f.spaceId ?? ""]?.img ?? p.hero} sizes="40px" width={64} height={64} loading="lazy" alt="" className="h-10 w-10 shrink-0 object-cover" />}<span className="min-w-0 text-start"><span className="block truncate text-sm font-medium">{f.label}</span><span className="block text-[11px] text-muted-foreground">{v?.city} · {f.guests} · {money(total)}</span></span></Button>;
    })}<Button variant="outline" aria-label="Add function" aria-expanded={adding} className="h-auto min-h-14 shrink-0 border-dashed" onClick={() => setAdding(!adding)}><Plus />{t("Add function", "تقریب شامل کریں")}</Button></div>
    {adding ? <div className="mt-4 border border-border bg-card p-5"><h2 className="mb-4 font-serif text-2xl">{t("New function", "نئی تقریب")}</h2><FunctionForm cities={cities} initial={{ city: cat.venues.find((v) => v.id === last?.venueId)?.city ?? plan.context.city, guests: last?.guests }} submitLabel={t("Add to event", "تقریب میں شامل کریں")} onCancel={() => setAdding(false)} onSubmit={(v) => { const out = addNamedFunction(plan, cat, v); write(out.plan, out.functionId); switchTo(out.functionId, true); }} /></div>
      : <FunctionCanvas key={activeId} data={data} plan={plan} activeId={activeId} write={write} />}
  </>;
}

function FunctionCanvas({ data, plan, activeId, write }: { data: PracticeBundle; plan: EventPlan; activeId: string; write: (p: EventPlan, f?: string) => void }) {
  const { t } = useMarketLanguage();
  const fn = plan.functions.find((f) => f.id === activeId) ?? plan.functions[0];
  const cat = data.catalogue;
  const venue = cat.venues.find((v) => v.id === fn.venueId);
  const city = venue?.city ?? plan.context.city;
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  useEffect(() => { if (!venue) write(withDefaultQuote(plan, cat, fn.id, city), fn.id); }, [venue, fn.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [extras, setExtras] = useState<string[]>(fn.selections.map((s) => s.categoryId).filter((c) => !CORE_STRIPS.some((core) => core === c)));
  const removed: string[] = hiddenServices(plan, fn.id);
  const [query, setQuery] = useState("");
  const [fit, setFit] = useState(false);
  const [setting, setSetting] = useState("all");
  const rootRef = useRef<HTMLDivElement>(null);
  const snapTo = useRef<string | null>(null);
  useEffect(() => {
    const id = snapTo.current;
    if (!id) return;
    snapTo.current = null;
    const frame = requestAnimationFrame(() => {
      const el = rootRef.current?.querySelector<HTMLElement>(`[data-strip="${id}"]`);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (expanded === id || rect.top < 0 || rect.bottom > window.innerHeight) el.scrollIntoView({ behavior: smooth(), block: expanded === id ? "start" : "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  });
  const cities = Array.from(new Set(cat.venues.map((v) => v.city)));
  const label = (category: string) => t(...(SERVICE_LABELS[category] ?? [category, category]));
  const est = estimate(plan, cat);
  const open = (category: string) => { snapTo.current = category; setExpanded(category); setQuery(""); setSetting("all"); };
  const collapse = (category: string) => { snapTo.current = category; setExpanded(null); setQuery(""); };
  const remove = (category: string) => { const next = setServiceHidden(plan, fn.id, category, true); const f = next.functions.find((f) => f.id === fn.id); if (f) f.selections = f.selections.filter((s) => s.categoryId !== category); write(next, fn.id); setExtras(extras.filter((c) => c !== category)); setExpanded(null); };
  const imageFor = (offer: Offering) => data.stories[offer.id]?.image ?? data.pages.find((p) => p.providerId === offer.providerId)?.hero;
  const venuePage = data.pages.find((p) => p.kind === "venue" && p.venueId === fn.venueId);
  const venueImage = venuePage?.kind === "venue" ? venuePage.spaces[fn.spaceId ?? ""]?.img ?? venuePage.hero : undefined;
  const chooseVenue = (venueId: string, spaceId: string) => { write(withDefaultQuote(setSpace(plan, cat, fn.id, venueId, spaceId), cat, fn.id), fn.id); collapse("venue"); };
  const choose = (o: Offering) => { write(placeOffering(plan, fn.id, o).plan, fn.id); collapse(o.categoryId); };
  const edit = (v: NewFunction) => {
    const next = structuredClone(plan); const f = next.functions.find((x) => x.id === fn.id)!;
    f.label = v.name.trim().slice(0, 80); f.guests = v.guests;
    if (v.city !== city) { f.venueId = "unselected"; f.spaceId = undefined; f.selections = f.selections.filter((s) => !CORE_STRIPS.some((c) => c === s.categoryId)); }
    write(withDefaultQuote(next, cat, fn.id, v.city), fn.id); setEditing(false);
  };
  const selectedExtras = fn.selections.map((s) => s.categoryId).filter((c) => !CORE_STRIPS.some((core) => core === c));
  const categories = [...CORE_STRIPS, ...new Set([...selectedExtras, ...extras])].filter((c) => !removed.includes(c));
  const fnTotal = est.lines.filter((l) => l.id.startsWith(`${fn.id}:`)).reduce((sum, l) => sum + (l.amount ?? 0), 0);
  const fnQuoted = est.lines.some((l) => l.id.startsWith(`${fn.id}:`) && l.amount == null);
  const available = (c: string) => !extras.includes(c) && !fn.selections.some((s) => s.categoryId === c);
  const addExtra = (c: string) => { if (CORE_STRIPS.some((core) => core === c)) { write(withDefaultQuote(setServiceHidden(plan, fn.id, c, false), cat, fn.id), fn.id); snapTo.current = c; } else { if (removed.includes(c)) write(setServiceHidden(plan, fn.id, c, false), fn.id); setExtras([...extras, c]); open(c); } };
  const restorable = removed.filter((c) => CORE_STRIPS.some((core) => core === c));
  return <div ref={rootRef} className="mt-4 min-w-0" data-function={fn.id}>
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h2 className="font-serif text-3xl">{fn.label}</h2><p className="mt-1 text-sm text-muted-foreground">{city} · {fn.guests} {t("guests", "مہمان")}</p></div><div className="text-end"><p className="text-[10px] uppercase text-muted-foreground">{t("This function", "یہ تقریب")}</p><p className="font-medium tabular-nums">{money(fnTotal)}{fnQuoted && <span className="text-xs font-normal text-muted-foreground"> + {t("quotes", "قیمتیں")}</span>}</p></div></div>
    {editing ? <div className="mb-4 border border-border bg-card p-4"><FunctionForm cities={cities} initial={{ name: fn.label, city, guests: fn.guests }} submitLabel={t("Save", "محفوظ کریں")} onCancel={() => setEditing(false)} onSubmit={edit} /></div>
      : <Button variant="ghost" size="sm" className="mb-3 -ms-2" onClick={() => setEditing(true)}><Pencil className="h-3 w-3" />{t("Change name, city or guests", "نام، شہر یا مہمان بدلیں")}</Button>}
    {categories.map((category) => {
      const selected = fn.selections.find((s) => s.categoryId === category);
      const offer = cat.offerings.find((o) => o.id === selected?.offeringId);
      const image = category === "venue" ? venueImage : offer ? imageFor(offer) : undefined;
      const story = offer ? data.stories[offer.id] : undefined;
      const active = expanded === category;
      const line = selected ? est.lines.find((l) => l.id === `${fn.id}:${fn.selections.indexOf(selected)}`) : undefined;
      const options = category === "venue" ? [] : byCost(offeringsAt(cat, fn.venueId, fn.spaceId, category).filter((o) => `${o.label} ${cat.providers.find((p) => p.id === o.providerId)?.displayName ?? ""}`.toLowerCase().includes(query.toLowerCase())), fn.guests);
      const spaces = citySpaces(cat, city, fit ? fn.guests : undefined).filter(({ venue: v, space: s }) => `${v.name} ${s.name}`.toLowerCase().includes(query.toLowerCase()) && (setting === "all" || (setting === "outside" ? /lawn|courtyard|outdoor/i.test(s.name) : !/lawn|courtyard|outdoor/i.test(s.name)))).map((x) => ({ ...x, cost: offeringCost(cat.offerings.find((o) => o.categoryId === "venue" && o.providerId === x.venue.providerId && o.spaceIds?.includes(x.space.id)), fn.guests) })).sort((a, b) => a.cost - b.cost);
      const top = <T,>(list: T[], isSelected: (x: T) => boolean) => { const head = list.slice(0, 4); const chosen = list.find(isSelected); return chosen && !head.includes(chosen) ? [chosen, ...head.slice(0, 3)] : head; };
      const totalOptions = category === "venue" ? spaces.length : options.length;
      const blocked = category !== "venue" && !venue;
      const space = venue?.spaces.find((s) => s.id === fn.spaceId);
      const title = category === "venue" ? (venue && space ? `${venue.name} · ${space.name}` : t("Not selected", "منتخب نہیں")) : offer?.label ?? t("Not selected", "منتخب نہیں");
      const sub = category === "venue" ? (space ? `${city} · ${t("up to", "زیادہ سے زیادہ")} ${space.capacity} ${t("guests", "مہمان")}` : "") : offer ? cat.providers.find((p) => p.id === offer.providerId)?.displayName : "";
      return <section key={category} data-strip={category} className={`visual-strip ${!active && image ? "visual-strip-selected" : ""} ${active ? "visual-strip-open" : ""} ${!active && offer && !image ? "visual-strip-confirmed" : ""}`}>
        {!active && image && <CatalogueImage src={image} alt="" width={1536} height={1024} loading="lazy" sizes="(max-width: 767px) 100vw, 800px" className="visual-strip-background" />}
        <div className={`relative z-10 flex min-h-20 items-center gap-3 p-4 ${!active && !blocked ? "cursor-pointer" : ""}`} onClick={(e) => { if (!active && !blocked && !(e.target as HTMLElement).closest("button")) open(category); }}><div className="min-w-0 flex-1"><p className="text-[10px] uppercase opacity-80">{label(category)}</p><h3 className="mt-1 text-lg leading-tight">{active ? t("Choose", "منتخب کریں") + " " + label(category).toLowerCase() : title}</h3>{!active && (offer || sub) && <p className="mt-1 text-[11px] opacity-90">{line ? (line.amount != null ? money(line.amount) : t("Quotation required", "قیمت درکار")) : ""}{line && sub ? " · " : ""}{sub}</p>}</div><Button variant="outline" size="icon" disabled={blocked} className={!active && image ? "visual-image-button shrink-0" : "shrink-0"} aria-expanded={active} aria-controls={`choices-${fn.id}-${category}`} aria-label={`${active ? "Close" : offer || category === "venue" ? "Edit" : "Choose"} ${category}`} onClick={() => active ? setExpanded(null) : open(category)}>{active ? <X className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}</Button>{category !== "venue" && <Button variant="ghost" size="icon" aria-label={`Remove ${category}`} title={t("Remove", "ہٹائیں")} className={!active && image ? "visual-image-button shrink-0" : "shrink-0 text-muted-foreground"} onClick={() => remove(category)}><Trash2 className="h-4 w-4" /></Button>}</div>
        {!active && story && <details className="relative z-10 px-4 pb-3"><summary className="flex cursor-pointer items-center gap-2 text-xs">{t("What's included", "کیا شامل ہے")}<ChevronDown className="h-3 w-3" /></summary><p className="mt-2 text-xs leading-relaxed">{t(story.summary, story.ur)}</p></details>}
        {!active && line?.issues.map((issue) => <p key={issue} className="relative z-10 px-4 pb-3 text-xs">{issue}</p>)}
        {active && <div id={`choices-${fn.id}-${category}`} className="px-4 pb-5">
          <div className="mb-4 flex flex-wrap gap-2"><div className="relative min-w-0 flex-1"><Search className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" /><Input aria-label={`Search ${category}`} placeholder={t("Search", "تلاش کریں")} value={query} onChange={(e) => setQuery(e.target.value)} className="ps-9" /></div>{category === "venue" && <Button variant={fit ? "editorial" : "outline"} size="sm" className="h-10" aria-pressed={fit} onClick={() => setFit(!fit)}><Users className="h-3 w-3" />{t("Fits", "گنجائش")} {fn.guests}</Button>}</div>
          {category === "venue" && <div className="mb-4 flex flex-wrap gap-2">{[["all", "All", "تمام"], ["inside", "Indoor", "اندرونی"], ["outside", "Outdoor", "بیرونی"]].map(([value, en, ur]) => <Button key={value} size="sm" variant={setting === value ? "editorial" : "outline"} aria-pressed={setting === value} onClick={() => setSetting(value)}>{t(en, ur)}</Button>)}</div>}
          <div className="visual-choices">
            {category === "venue" ? top(spaces, (x) => x.venue.id === fn.venueId && x.space.id === fn.spaceId).map(({ venue: v, space: s }) => {
              const p = data.pages.find((p) => p.kind === "venue" && p.venueId === v.id);
              const img = p?.kind === "venue" ? p.spaces[s.id]?.img ?? p.hero : undefined;
              const hire = cat.offerings.find((o) => o.categoryId === "venue" && o.providerId === v.providerId && o.spaceIds?.includes(s.id));
              return <Button key={`${v.id}-${s.id}`} variant="ghost" className="visual-choice" aria-label={`Select ${v.name} ${s.name}`} onClick={() => chooseVenue(v.id, s.id)}>{img && <CatalogueImage src={img} alt={s.name} sizes="(max-width: 767px) 44vw, 220px" width={320} height={240} loading="lazy" />}<span className="block px-2 py-3 text-start"><span className="block text-[10px] text-muted-foreground">{v.name}</span><span className="mt-1 block text-sm font-medium">{s.name}</span><span className="mt-2 block text-[11px] text-muted-foreground">{s.capacity} {t("guests", "مہمان")} · {hire?.price.kind === "catalogue" ? money(hire.price.amount) : t("Quotation", "قیمت درکار")}</span></span>{s.id === fn.spaceId && v.id === fn.venueId && <span className="visual-choice-check"><Check className="h-3 w-3" /></span>}</Button>;
            }) : top(options, (o) => o.id === selected?.offeringId).map((o) => { const img = imageFor(o); const story = data.stories[o.id]; return <Button key={o.id} variant="ghost" className="visual-choice" aria-label={`Select ${o.label}`} onClick={() => choose(o)}>{img ? <CatalogueImage src={img} alt={o.label} sizes="(max-width: 767px) 44vw, 220px" width={320} height={240} loading="lazy" /> : <span className="flex aspect-[4/3] w-full items-center justify-center bg-muted text-muted-foreground"><ImageIcon className="h-6 w-6" /></span>}<span className="block px-2 py-3 text-start"><span className="block text-sm font-medium">{o.label}</span><span className="mt-2 block text-[11px] text-muted-foreground">{o.price.kind === "catalogue" ? `${money(o.price.amount)} / ${o.scope.replace("per-", "")}` : t("Quotation required", "قیمت درکار")}</span>{story && <span className="mt-2 line-clamp-2 block text-[11px] leading-relaxed text-muted-foreground">{t(story.summary, story.ur)}</span>}</span>{selected?.offeringId === o.id && <span className="visual-choice-check"><Check className="h-3 w-3" /></span>}</Button>; })}
          </div>
          {totalOptions === 0 && <p className="py-4 text-sm text-muted-foreground">{t("No matches.", "کوئی نتیجہ نہیں۔")}</p>}
          {totalOptions > 4 && <p className="mt-4 text-[11px] text-muted-foreground">{t(`Showing the 4 lowest-cost of ${totalOptions}. Search to find others.`, `${totalOptions} میں سے 4 کم قیمت۔ دیگر کے لیے تلاش کریں۔`)}</p>}
        </div>}
      </section>;
    })}
    {venue && <div className="mt-8 border-t border-border pt-5"><h3 className="text-lg">{t("Optional", "اختیاری")}</h3><p className="mt-1 text-xs text-muted-foreground">{t("Skip these or add them now.", "انہیں چھوڑ دیں یا ابھی شامل کریں۔")}</p>
      <EventPhotography data={data} plan={plan} activeId={fn.id} write={write} />
      {HERO_ADDONS.filter((h) => h !== "photography" && !categories.includes(h)).map((h) => { const sample = byCost(cat.offerings.filter((o) => o.categoryId === h), fn.guests)[0]; const img = sample ? imageFor(sample) : undefined; return <section key={h} data-strip={`hero-${h}`} className={`visual-strip mt-4 cursor-pointer ${img ? "visual-strip-selected" : ""}`} onClick={() => addExtra(h)}>{img && <CatalogueImage src={img} alt="" width={1536} height={1024} loading="lazy" sizes="(max-width: 767px) 100vw, 800px" className="visual-strip-background opacity-60" />}<div className="relative z-10 flex min-h-20 items-center gap-3 p-4"><div className="min-w-0 flex-1"><p className="text-[10px] uppercase opacity-80">{label(h)}</p><h3 className="mt-1 text-lg leading-tight">{t(`Add ${label(h).toLowerCase()} to ${fn.label}`, `${fn.label} میں ${label(h)} شامل کریں`)}</h3></div><Button variant="outline" size="icon" className={img ? "visual-image-button shrink-0" : "shrink-0"} aria-label={`Add ${h}`}><Plus className="h-4 w-4" /></Button></div></section>; })}
    </div>}
    <div data-strip="extras" className="mt-8 border-t border-border pt-5"><h3 className="text-lg">{t("More for", "مزید:")} {fn.label}</h3>
      {restorable.length > 0 && <div className="mt-4"><p className="mb-2 text-xs text-muted-foreground">{t("Removed", "ہٹائی گئی")}</p><div className="flex flex-wrap gap-2">{restorable.map((c) => <Button key={c} variant="outline" size="sm" className="rounded-full text-xs" onClick={() => addExtra(c)}><Plus className="h-3 w-3" />{label(c)}</Button>)}</div></div>}
      {EXTRA_GROUPS.map((g) => { const items = g.items.filter(available); return items.length > 0 && <div key={g.id} className="mt-4"><p className="mb-2 text-xs text-muted-foreground">{t(...g.label)}</p><div className="flex flex-wrap gap-2">{items.map((c) => <Button key={c} variant="outline" size="sm" className="rounded-full text-xs" disabled={!venue} onClick={() => addExtra(c)}><Plus className="h-3 w-3" />{label(c)}</Button>)}</div></div>; })}
    </div>
    <div className="mt-6 border-y border-border py-4"><details><summary className="flex cursor-pointer items-center gap-2 text-sm"><CalendarDays className="h-4 w-4" />{fn.date ? fn.date : t("Add a preferred date", "پسندیدہ تاریخ شامل کریں")}<ChevronDown className="ms-auto h-4 w-4" /></summary><p className="mt-3 text-xs text-muted-foreground">{t("Providers confirm availability for this date when you send your enquiry.", "درخواست بھیجنے پر فراہم کنندہ اس تاریخ کی دستیابی بتائیں گے۔")}</p><Input type="date" aria-label={`${fn.label} preferred date`} value={fn.date ?? ""} className="mt-3 max-w-xs" onChange={(e) => { const next = structuredClone(plan); const f = next.functions.find((x) => x.id === fn.id); if (f) { f.date = e.target.value || undefined; f.dateTentative = true; write(next, fn.id); } }} /></details></div>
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
  const amount = estimate(plan, data.catalogue).lines.filter((l) => shared && (l.id === shared.id || l.id.startsWith(`${shared.id}:`))).reduce((s, l) => s + (l.amount ?? 0), 0);
  const ref = useRef<HTMLElement>(null);
  const toggle = () => { setOpen(!open); if (!open) requestAnimationFrame(() => ref.current?.scrollIntoView({ behavior: smooth(), block: "start" })); };
  return <section ref={ref} data-strip="photography" className={`visual-strip mt-4 ${!open && studio ? "visual-strip-selected" : ""} ${open ? "visual-strip-open" : ""}`}>
    {!open && studio?.image && <CatalogueImage src={studio.image} alt="" width={1536} height={1024} loading="lazy" sizes="(max-width: 767px) 100vw, 800px" className="visual-strip-background" />}
    <div className={`relative z-10 flex min-h-20 items-center gap-3 p-4 ${!open ? "cursor-pointer" : ""}`} onClick={(e) => { if (!open && !(e.target as HTMLElement).closest("button")) toggle(); }}><div className="min-w-0 flex-1"><p className="text-[10px] uppercase opacity-80">{t("Photography", "فوٹوگرافی")}</p><h3 className="mt-1 text-lg leading-tight">{open ? t("Choose a studio", "اسٹوڈیو منتخب کریں") : studio ? `${studio.name} · ${pkg ? t(pkg.name, pkg.ur) : ""}` : t("Add one studio for your functions", "اپنی تقریبات کے لیے اسٹوڈیو شامل کریں")}</h3>{!open && shared && <p className="mt-1 text-[11px] opacity-90">{amount > 0 ? `${money(amount)} · ` : ""}{shared.covers.map((id) => plan.functions.find((f) => f.id === id)?.label ?? id).join(" · ")}</p>}</div><Button variant="outline" size="icon" className={!open && studio ? "visual-image-button shrink-0" : "shrink-0"} aria-expanded={open} aria-label={`${open ? "Close" : studio ? "Edit" : "Choose"} photography`} onClick={toggle}>{open ? <X className="h-4 w-4" /> : studio ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}</Button>{studio && <Button variant="ghost" size="icon" aria-label="Remove photography" className={!open ? "visual-image-button shrink-0" : "shrink-0"} onClick={() => { let next = plan; for (const id of shared?.covers ?? []) next = data.photography.removeCoverage(next, id); write(next, activeId); setOpen(false); }}><Trash2 className="h-4 w-4" /></Button>}</div>
    {open && <div className="px-4 pb-5"><PhotographyChoices plan={plan} fnId={fnId} data={data} onChoose={(next) => { write(next, activeId); setOpen(false); }} /></div>}
  </section>;
}
