import { CatalogueImage } from "@/components/CatalogueImage";
import { ArrowUpRight, MapPin, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PracticeBundle } from "@/lib/planner/practice";
import type { VenuePage, DecorPage } from "@/lib/planner/pages";
import { money } from "@/lib/planner/navigation";
import { useMarketLanguage } from "./MarketShell";

export function VenueResult({ page, data }: { page: VenuePage; data: PracticeBundle }) {
  const { t, href } = useMarketLanguage();
  const venue = data.catalogue.venues.find((v) => v.id === page.venueId);
  const hire = data.catalogue.offerings.filter((o) => o.providerId === page.providerId && o.categoryId === "venue");
  const amounts = hire.flatMap((o) => o.price.kind === "catalogue" ? [o.price.amount] : []);
  return <article className="min-w-0" data-venue-result={page.slug}>
    <a href={href(`/venues/${page.slug}`)} className="group block overflow-hidden"><CatalogueImage src={page.hero} alt={page.displayName} loading="lazy" width={1536} height={1024} className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-105" /></a>
    <div className="mt-4 flex items-start justify-between gap-2"><div><p className="mb-1 flex items-center gap-1 text-xs uppercase text-muted-foreground"><MapPin className="h-3 w-3" />{venue?.city} · {t("Illustrative venue", "مثالی مقام")}</p><h3 className="font-serif text-2xl"><a href={href(`/venues/${page.slug}`)} className="hover:text-primary">{page.displayName}</a></h3></div><Button asChild variant="ghost" size="icon" className="shrink-0"><a href={href(`/venues/${page.slug}`)} aria-label={`Explore ${page.displayName}`}><ArrowUpRight /></a></Button></div>
    <p className="mt-2 text-sm text-muted-foreground">{page.slug === "darbar" ? t("A family marquee with an indoor hall and a smaller courtyard. In-house menus; accepted décor partners.", "خاندانی مارکی، اندرونی ہال اور چھوٹا صحن۔ اپنے مینو اور منظور شدہ ڈیکور پارٹنر۔") : page.tagline}</p>
    <p className="mt-3 flex items-center gap-2 text-xs"><Users className="h-4 w-4" />{venue?.spaces.map((s) => s.capacity).join(" / ")} {t("guests · two settings", "مہمان · دو جگہیں")}</p>
    {amounts.length > 0 && <p className="mt-3 border-t border-border pt-3 text-sm"><span className="font-medium">{money(Math.min(...amounts))}</span> {t("from · space hire / function", "سے · فی تقریب جگہ کا کرایہ")}<span className="mt-1 block text-xs text-price-catalogue">{t("Illustrative catalogue price · catering additional", "مثالی فہرست قیمت · کھانا الگ")}</span></p>}
  </article>;
}

export function DecorResult({ page }: { page: DecorPage }) {
  const { t, href } = useMarketLanguage();
  return <article className="min-w-0"><a href={href(`/decor/${page.slug}`)}><CatalogueImage src={page.hero} alt={`${page.displayName} work`} loading="lazy" width={1536} height={1024} className="aspect-[3/2] w-full object-cover" /></a><div className="mt-4 flex items-start justify-between"><div><p className="text-xs uppercase text-muted-foreground">{t("Décor & installations", "ڈیکور اور تنصیب")}</p><h3 className="mt-1 font-serif text-2xl"><a href={href(`/decor/${page.slug}`)} className="hover:text-primary">{page.displayName}</a></h3></div><Button asChild variant="ghost" size="icon" className="shrink-0"><a href={href(`/decor/${page.slug}`)} aria-label={`Explore ${page.displayName}`}><ArrowUpRight /></a></Button></div><p className="mt-2 text-sm text-muted-foreground">{page.slug === "aster" ? t("Sculptural floral stages and low table arrangements. Scope stays attached to the work you choose.", "پھولوں کے اسٹیج اور میزوں کی سجاوٹ۔ ہر انتخاب کے ساتھ کام کی تفصیل۔") : page.tagline}</p></article>;
}