import { CatalogueImage } from "@/components/CatalogueImage";
import { useEffect, useRef, useState } from "react";
import { Check, Search, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useMarketLanguage } from "./MarketShell";
import { money } from "@/lib/planner/navigation";
import type { EventPlan } from "@/lib/planner/types";
import type { PracticeBundle } from "@/lib/planner/practice";

export function PhotographyChoices({ plan, fnId, data, onChoose }: { plan: EventPlan; fnId: string; data: PracticeBundle; onChoose: (plan: EventPlan) => void }) {
  const { t } = useMarketLanguage();
  const existing = plan.shared.find((s) => s.photography && s.covers.includes(fnId));
  const [studioId, setStudioId] = useState(existing?.photography?.providerId ?? "");
  const [packageId, setPackageId] = useState(existing?.photography?.packageSpecId ?? "demo-story");
  const [covers, setCovers] = useState<string[]>(existing?.covers ?? [fnId]);
  const [women, setWomen] = useState(existing?.photography?.lines.some((l) => l.constraints?.womenOnlyCrew === true) ?? false);
  const [query, setQuery] = useState("");
  const [style, setStyle] = useState("all");
  const [womenFilter, setWomenFilter] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [error, setError] = useState("");
  const panelRef = useRef<HTMLElement>(null);
  const snapPanel = useRef(false);
  useEffect(() => {
    if (!snapPanel.current || !panelRef.current) return;
    snapPanel.current = false;
    panelRef.current.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  });
  const photo = data.photography;
  const studio = photo.studios.find((s) => s.id === studioId);
  const pkg = photo.packages.find((p) => p.id === packageId);
  const options = photo.studios.filter((s) => `${s.name} ${s.style}`.toLowerCase().includes(query.toLowerCase()) && (style === "all" || s.style === style) && (!womenFilter || s.women));
  const undated = plan.functions.filter((f) => covers.includes(f.id)).some((f) => !f.date);
  const fee = studio && pkg ? pkg[studio.tier] : null;
  return <div data-testid="photography-choices">
    <p className="mb-3 text-xs text-muted-foreground">{t("Six fictional studios · generated sample work · illustrative prices, not bookings", "چھ مثالی اسٹوڈیو · مصنوعی نمونہ تصاویر · مثالی قیمتیں، بکنگ نہیں")}</p>
    <div className="mb-3 flex flex-wrap gap-2"><div className="relative min-w-0 flex-1"><Search className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" /><Input aria-label="Search photography studios" className="ps-9" placeholder={t("Search studios or styles", "اسٹوڈیو یا انداز تلاش کریں")} value={query} onChange={(e) => setQuery(e.target.value)} /></div><Button size="sm" variant={womenFilter ? "editorial" : "outline"} aria-pressed={womenFilter} onClick={() => setWomenFilter(!womenFilter)}>{t("Women-only crew", "خواتین کا عملہ")}</Button></div>
    <div className="mb-4 flex flex-wrap gap-2">{["all", ...new Set(photo.studios.map((s) => s.style))].map((value) => <Button key={value} size="sm" variant={style === value ? "editorial" : "outline"} aria-pressed={style === value} onClick={() => setStyle(value)}>{value === "all" ? t("All styles", "تمام انداز") : t(value, photo.studios.find((s) => s.style === value)?.ur ?? value)}</Button>)}</div>
    <div className="visual-choices">{(showAll ? options : options.slice(0, 4)).map((s) => <Button key={s.id} variant="ghost" className="visual-choice" aria-label={`View ${s.name} packages`} aria-expanded={studioId === s.id} onClick={() => { snapPanel.current = true; setStudioId(s.id); if (!s.women) setWomen(false); setError(""); }}><CatalogueImage src={s.image} alt={`${s.name} generated sample work`} loading="lazy" sizes="(max-width: 767px) 44vw, 220px" width={512} height={512} /><span className="block p-3 text-start"><span className="block text-sm font-medium">{s.name}</span><span className="mt-1 block text-xs text-muted-foreground">{t(s.style, s.ur)} · {t("Sialkot", "سیالکوٹ")}</span><span className="mt-2 block text-xs">{t("From", "ابتدا")} {money(photo.packages[0][s.tier])} / {t("day", "دن")}</span></span>{studioId === s.id && <span className="visual-choice-check"><Check className="h-3 w-3" /></span>}</Button>)}</div>
    <div className="mt-3 flex items-center justify-between gap-2"><p className="text-xs text-muted-foreground">{options.length} {t("studios", "اسٹوڈیو")}</p>{options.length > 4 && <Button variant="outline" size="sm" onClick={() => setShowAll(!showAll)}>{showAll ? t("Show fewer", "کم دکھائیں") : t("See all studios", "تمام اسٹوڈیو")}</Button>}</div>
    {!options.length && <p className="py-3 text-sm text-muted-foreground">{t("No studios match these preferences.", "اس ترجیح کے مطابق اسٹوڈیو نہیں۔")}</p>}
    {studio && <section ref={panelRef} className="visual-snap mt-5 border-y border-border py-5" aria-label={`${studio.name} packages`}>
      <h4 className="flex items-center gap-2 font-serif text-2xl"><Camera className="h-4 w-4" />{studio.name}</h4><p className="mt-2 text-sm text-muted-foreground">{t(studio.detail, studio.detailUr)}</p>
      <div className="mt-4 grid gap-2">{photo.packages.map((p) => <Button key={p.id} variant="outline" className={`h-auto justify-start gap-3 p-3 text-start ${packageId === p.id ? "border-primary bg-secondary" : ""}`} aria-label={`Choose ${p.name}`} aria-pressed={packageId === p.id} onClick={() => setPackageId(p.id)}><span className="flex-1"><span className="block font-medium">{t(p.name,p.ur)}</span><span className="mt-1 block text-xs text-muted-foreground">{p.hours} {t("hours", "گھنٹے")} · {t(p.crew,p.crewUr)}</span><span className="mt-1 block text-xs text-muted-foreground">{t(p.delivery,p.deliveryUr)}</span><span className="mt-2 block text-sm">{money(p[studio.tier])} / {t("attendance day · illustrative", "حاضری کا دن · مثالی")}</span></span>{packageId === p.id && <Check className="h-4 w-4 shrink-0" />}</Button>)}</div>
      <fieldset className="mt-5"><legend className="text-sm font-medium">{t("Functions to cover", "کوریج کی تقریبات")}</legend><div className="mt-3 flex flex-wrap gap-4">{plan.functions.map((f) => <label key={f.id} className="flex min-h-11 items-center gap-2 text-sm"><Checkbox checked={covers.includes(f.id)} aria-label={`Cover ${f.label}`} onCheckedChange={(checked) => setCovers(checked ? [...new Set([...covers,f.id])] : covers.filter((id) => id !== f.id))} />{f.label}</label>)}</div></fieldset>
      {studio.women && <label className="mt-2 flex min-h-11 items-center gap-2 text-sm"><Checkbox checked={women} aria-label="Request women-only photography crew" onCheckedChange={(checked) => setWomen(checked === true)} />{t("Request women-only crew", "خواتین کے عملے کی درخواست")}</label>}
      <p className="mt-3 text-xs text-price-quotation">{undated ? t("Dates are open: save the coverage now; no photography amount enters the subtotal until dates are set and coverage is reconfirmed.", "تاریخیں باقی ہیں: کوریج محفوظ کریں؛ تاریخ اور دوبارہ تصدیق تک قیمت مجموعے میں شامل نہیں۔") : t("Charged once per distinct attendance day across these functions. Package reference is not charged again.", "ان تقریبات کے ہر الگ دن کی ایک قیمت۔ پیکیج کے حوالے کی دوبارہ قیمت نہیں۔")}</p>
      <p className="mt-2 text-xs text-muted-foreground">{t("Travel, overtime, extra albums, drone permissions and final delivery need confirmation. Fictional selection replaces any existing shared photography coverage.", "سفر، اضافی وقت، البم، ڈرون کی اجازت اور فراہمی کی تصدیق باقی ہے۔ یہ انتخاب سابقہ مشترکہ فوٹوگرافی کی جگہ لے گا۔")}</p>
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
      <Button variant="editorial" disabled={!covers.length || fee === null} className="mt-4" onClick={() => { try { onChoose(photo.choose(plan, studio.id, packageId, covers, women)); } catch { setError(t("These choices could not be saved. Check the covered functions and crew.", "انتخاب محفوظ نہیں ہوا۔ تقریبات اور عملہ دیکھیں۔")); } }}><Check className="h-4 w-4" />{t("Use this studio & package", "یہ اسٹوڈیو اور پیکیج منتخب کریں")}</Button>
    </section>}
  </div>;
}
