import { CatalogueImage } from "@/components/CatalogueImage";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MarketShell, useMarketLanguage } from "@/components/market/MarketShell";
import { VenueResult, DecorResult } from "@/components/market/MarketCards";
import { ReleasePending } from "@/components/planner/ReleasePending";
import { useCatalogue } from "@/lib/planner/useCatalogue";
import { encodePlan } from "@/lib/planner/codec";
import { estimate } from "@/lib/planner/engine";
import { money } from "@/lib/planner/navigation";
import type { PracticeBundle } from "@/lib/planner/practice";

export default function MarketHome() { const state = useCatalogue(); return state.status === "ready" ? <Home data={state.data} /> : <ReleasePending state={state} />; }
function Home({ data }: { data: PracticeBundle }) {
  const { t, href } = useMarketLanguage();
  const [city, setCity] = useState("Sialkot");
  const [occasion, setOccasion] = useState("wedding");
  const [guests, setGuests] = useState("150");
  const venue = data.pages.find((p) => p.kind === "venue" && p.slug === "darbar");
  const decor = data.pages.filter((p) => p.kind === "decor");
  const venues = data.pages.filter((p) => p.kind === "venue");
  if (!venue) return null;
  const example = href("/plan", { p: encodePlan(data.sample), f: data.sample.functions[0].id });
  const exampleEstimate = estimate(data.sample, data.catalogue);
  const exampleGroups = [
    [t("Venue & house services", "مقام اور بنیادی خدمات"), "venue"],
    [t("In-house menus", "اپنے مینو"), "catering"],
    [t("Aster décor", "Aster ڈیکور"), "decor"],
    [t("Sound & shared lighting", "ساؤنڈ اور مشترکہ لائٹنگ"), "production"],
  ].map(([name, category]) => [name, exampleEstimate.lines.filter((l) => category === "production" ? ["sound", "lighting"].includes(l.categoryId) : l.categoryId === category).reduce((sum, l) => sum + (l.amount ?? 0), 0)] as const);
  return <MarketShell><main>
    <section className="market-hero relative overflow-hidden">
      <CatalogueImage src={venue.hero} sizes="100vw" loading="eager" fetchPriority="high" alt="Darbar's hall, dining layout and stage" width={1536} height={1024} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-image-scrim/85 via-image-scrim/40 to-image-scrim/10" />
      <div className="market-wrap relative flex h-full flex-col justify-end pb-12 pt-12 text-image-ink">
        <p className="mb-4 flex items-center gap-2 text-xs uppercase"><MapPin className="h-4 w-4" />{t("Sialkot, Pakistan · an illustrative local market", "سیالکوٹ، پاکستان · مثالی مقامی مارکیٹ")}</p>
        <h1 className="max-w-2xl font-serif text-5xl leading-[1.08] md:text-7xl">Dignitas Events</h1>
        <p className="mt-5 max-w-lg text-lg leading-relaxed">{t("Find a place for your occasion. Bring the right people and services together around it.", "اپنی تقریب کے لیے جگہ تلاش کریں۔ موزوں کاروبار اور خدمات کو ساتھ لائیں۔")}</p>
        <div className="mt-7 flex flex-wrap gap-3"><Button asChild size="lg" variant="editorial"><a href={href("/explore")}>{t("Explore places & possibilities", "مقامات اور امکانات دیکھیں")}<ArrowRight /></a></Button><Button asChild size="lg" variant="imageOutline"><a href={href("/assist")}>{t("Plan with the Dignitas desk", "Dignitas کے ساتھ منصوبہ بنائیں")}<ArrowUpRight /></a></Button></div>
        <p className="mt-5 text-xs text-image-ink/80">{t("Pictured: fictional Darbar Marquee. Prices and imagery are illustrative.", "تصویر: فرضی دربار مارکی۔ قیمتیں اور تصاویر مثالی ہیں۔")}</p>
      </div>
    </section>
    <section className="border-b border-border bg-card"><form className="market-wrap grid gap-4 py-6 sm:grid-cols-[1fr_1fr_1fr_auto]" onSubmit={(e) => { e.preventDefault(); window.location.assign(href("/explore", { city, occasion, guests })); }}>
      <label className="text-xs uppercase text-muted-foreground">{t("Where", "شہر")}<select className="market-select mt-2" value={city} onChange={(e) => setCity(e.target.value)}><option>Sialkot</option><option>Lahore</option></select></label>
      <label className="text-xs uppercase text-muted-foreground">{t("Occasion", "تقریب")}<select className="market-select mt-2" value={occasion} onChange={(e) => setOccasion(e.target.value)}><option value="wedding">{t("Family wedding", "خاندانی شادی")}</option><option value="intimate">{t("Smaller celebration", "چھوٹی تقریب")}</option><option value="corporate">{t("Corporate gathering", "کاروباری اجتماع")}</option></select></label>
      <label className="text-xs uppercase text-muted-foreground">{t("Approximate guests", "تقریباً مہمان")}<select className="market-select mt-2" value={guests} onChange={(e) => setGuests(e.target.value)}><option value="50">50</option><option value="150">150</option><option value="300">300</option><option value="500">500</option></select></label>
      <Button variant="editorial" className="self-end" type="submit">{t("Find a setting", "جگہ تلاش کریں")}<ArrowRight /></Button>
    </form></section>
    <section className="market-wrap py-12 md:py-16"><div className="mb-7 flex flex-wrap items-end justify-between gap-3"><div><p className="market-eyebrow">{t("THE PLACE COMES FIRST", "پہلے جگہ")}</p><h2 className="mt-2 font-serif text-3xl md:text-4xl">{t("Rooms for real occasions", "آپ کی تقریب کے لیے جگہیں")}</h2></div><Button asChild variant="link"><a href={href("/explore")}>{t("Browse venues", "مقامات دیکھیں")}<ArrowUpRight /></a></Button></div><div className="grid gap-8 md:grid-cols-2">{venues.map((v) => v.kind === "venue" && <VenueResult key={v.slug} page={v} data={data} />)}</div></section>
    <section className="border-y border-border bg-secondary/35"><div className="market-wrap py-12 md:py-16"><p className="market-eyebrow">{t("THE WORK THAT SHAPES IT", "تقریب کو شکل دینے والا کام")}</p><h2 className="mb-7 mt-2 font-serif text-3xl md:text-4xl">{t("A setting is more than a space", "جگہ سے آگے کی سجاوٹ")}</h2><div className="grid gap-8 md:grid-cols-2">{decor.map((p) => p.kind === "decor" && <DecorResult key={p.slug} page={p} />)}</div></div></section>
    <section className="market-wrap grid gap-8 py-12 md:grid-cols-2 md:py-16"><div><p className="market-eyebrow">{t("AN EVENT, ASSEMBLED", "ایک مکمل ہوتی تقریب")}</p><h2 className="mt-3 font-serif text-3xl md:text-4xl">{t("Two functions. One developing proposal.", "دو تقریبات۔ ایک مشترکہ منصوبہ۔")}</h2><p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t("A 300-guest Baraat in the Main Hall and a 100-guest Nikah in the Courtyard. Different menus and décor, with one lighting commitment across two attendance days.", "مرکزی ہال میں ۳۰۰ مہمانوں کی بارات اور صحن میں ۱۰۰ مہمانوں کا نکاح۔ الگ مینو اور سجاوٹ، دو دن کے لیے مشترکہ لائٹنگ۔")}</p><Button asChild variant="editorial" className="mt-6"><a href={example}>{t("Open & adjust this event", "یہ تقریب کھولیں اور تبدیل کریں")}<ArrowRight /></a></Button></div><div className="border-y border-border py-4"><p className="text-xs uppercase text-muted-foreground">{t("Illustrative priced scope", "مثالی قیمت والا کام")}</p>{exampleGroups.map(([name, amount]) => <div key={name} className="flex justify-between gap-3 border-b border-border py-3 text-sm"><span>{name}</span><span className="tabular-nums">{money(amount)}</span></div>)}<p className="mt-4 flex justify-between gap-3 font-serif text-2xl"><span>{t("Priced subtotal", "قیمت والا ذیلی مجموعہ")}</span><span>{money(exampleEstimate.indicativeTotal)}</span></p><p className="mt-3 text-xs leading-relaxed text-price-quotation">{t("Photography is not selected. Dates, availability and outdoor weather arrangements still need confirmation. This is not a complete booking quotation.", "فوٹوگرافی منتخب نہیں۔ تاریخوں، دستیابی اور بارش کے انتظام کی تصدیق باقی ہے۔ یہ بکنگ کی حتمی قیمت نہیں۔")}</p></div></section>
    <section className="bg-editorial text-editorial-foreground"><div className="market-wrap flex flex-wrap items-center justify-between gap-6 py-12"><div><h2 className="font-serif text-3xl">{t("Start with what you already know", "جو معلوم ہے، وہاں سے شروع کریں")}</h2><p className="mt-3 text-sm text-editorial-foreground/80">{t("A venue, a date, a direction—or a decision you need help making.", "مقام، تاریخ، انداز یا وہ فیصلہ جس میں مدد درکار ہے۔")}</p></div><Button asChild variant="imageOutline"><a href={href("/assist")}>{t("Ask the Dignitas desk", "Dignitas سے مدد لیں")}<ArrowUpRight /></a></Button></div></section>
  </main></MarketShell>;
}