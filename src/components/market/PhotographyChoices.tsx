import { useState } from "react";
import { ChevronDown, Camera, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMarketLanguage } from "./MarketShell";
import { PhotographyPanel } from "@/pages/Plan";
import { PHOTOGRAPHY_CONFIG } from "@/lib/planner/photography";
import type { EventPlan } from "@/lib/planner/types";
import portraits from "@/assets/demo/photo-portraits.webp";
import film from "@/assets/demo/photo-film.webp";
import family from "@/assets/demo/photo-family.webp";

// Editorial coverage previews only. These are not studio listings or packages.
const previews = [
  { id: "portraits", image: portraits, name: ["Couple portraits", "جوڑے کی تصاویر"], text: ["Posed portraits of the couple and close family.", "جوڑے اور قریبی خاندان کی خصوصی تصاویر۔"], details: [["Portrait session timing", "تصاویر کا وقت"], ["Family group list", "خاندان کی گروپ تصاویر"], ["Lighting and portrait location", "روشنی اور تصاویر کی جگہ"]] },
  { id: "film", image: film, name: ["Event film", "تقریب کی فلم"], text: ["Moving coverage of the ceremony, entrances and celebration.", "رسم، آمد اور جشن کی ویڈیو۔"], details: [["Filming hours and crew", "فلم کا وقت اور عملہ"], ["Highlight and full-film deliverables", "مختصر اور مکمل فلم"], ["Audio capture and edit schedule", "آواز اور ایڈیٹنگ کا وقت"]] },
  { id: "family", image: family, name: ["Candid & family", "خاندان اور قدرتی لمحات"], text: ["Guest interactions, rituals and unposed family moments.", "مہمانوں، رسموں اور خاندان کے قدرتی لمحات کی تصاویر۔"], details: [["Functions and portions covered", "تقریبات اور حصوں کی کوریج"], ["Women-only crew requirements", "صرف خواتین کے عملے کی ضرورت"], ["Edited images and delivery timing", "ایڈٹ شدہ تصاویر اور فراہمی کا وقت"]] },
];
const pair = (text: string[], t: (en: string, ur: string) => string) => t(text[0], text[1]);

export function PhotographyChoices({ plan, fnId, venueName }: { plan: EventPlan; fnId: string; venueName: (id: string) => string }) {
  const { t } = useMarketLanguage();
  const [expanded, setExpanded] = useState<string | null>(null);
  const version = PHOTOGRAPHY_CONFIG.trusted.current;
  const catalogue = version ? PHOTOGRAPHY_CONFIG.catalogues[version] : undefined;
  const preview = previews.find((p) => p.id === expanded);
  return <div data-testid="photography-choices">
    <p className="mb-3 text-xs text-muted-foreground">{t("Illustrative coverage previews · not studio portfolios or priced packages", "مثالی کوریج تصاویر · اسٹوڈیو کا کام یا قیمت والی پیکیج نہیں")}</p>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{previews.map((p) => <Button key={p.id} variant="ghost" className={`visual-choice ${expanded === p.id ? "border-primary" : ""}`} aria-label={`View ${p.name[0]} details`} aria-expanded={expanded === p.id} aria-controls="photography-preview-details" onClick={() => setExpanded(expanded === p.id ? null : p.id)}><img src={p.image} alt={pair(p.name, t)} width={1024} height={768} loading="lazy" /><span className="block p-3 text-start"><span className="flex items-center justify-between gap-2 text-sm font-medium">{pair(p.name, t)}<ChevronDown className="h-4 w-4 shrink-0" /></span><span className="mt-2 block text-xs leading-relaxed text-muted-foreground">{pair(p.text, t)}</span></span></Button>)}</div>
    {preview && <div id="photography-preview-details" className="mt-4 border-y border-border py-4" role="region" aria-label={`${preview.name[0]} details`}><h3 className="flex items-center gap-2 text-xl"><Camera className="h-4 w-4" />{pair(preview.name, t)}</h3><ul className="mt-3 space-y-2 text-xs text-muted-foreground">{preview.details.map((detail) => <li key={detail[0]}>{pair(detail, t)}</li>)}</ul><p className="mt-3 text-xs text-price-quotation">{t("Scope, crew, price and delivery must be confirmed against the studio’s package. This preview adds nothing to your estimate.", "کام، عملہ، قیمت اور فراہمی اسٹوڈیو کے پیکیج سے تصدیق ہوں گے۔ یہ مثال تخمینے میں شامل نہیں۔")}</p></div>}
    {catalogue && <div className="mt-5"><h3 className="text-xl">{t("Studios & package details", "اسٹوڈیو اور پیکیج کی تفصیل")}</h3><p className="mt-2 text-xs text-muted-foreground">{catalogue.catalogueVersion}</p><div className="mt-3 grid gap-3 sm:grid-cols-2">{catalogue.providers.map((provider) => <details key={provider.providerId} className="border border-border p-3"><summary className="cursor-pointer text-sm font-medium">{provider.displayName}</summary><p className="mt-3 text-xs text-muted-foreground">{provider.womenOnlyCrew ? t("Women-only crew available in catalogue", "فہرست میں خواتین کا عملہ موجود") : t("Women-only crew needs confirmation", "خواتین کے عملے کی تصدیق درکار")}</p>{provider.studioTier && <p className="mt-2 text-xs">{provider.studioTier.tier} · {provider.studioTier.evidence.approved ? t("Recorded evidence approved", "درج ثبوت منظور شدہ") : t("Evidence unapproved", "ثبوت غیر منظور شدہ")}</p>}</details>)}</div><div className="mt-3 space-y-2">{catalogue.packageSpecs.map((spec) => <details key={spec.specId} className="border-b border-border py-3"><summary className="cursor-pointer text-sm">{spec.specId}</summary><ul className="mt-3 space-y-2 text-xs text-muted-foreground">{spec.inclusions.map((i) => <li key={i.refId}>{i.label}</li>)}</ul><p className="mt-3 text-xs text-price-quotation">{t("Choose studio, coverage and price on Photography; verified details return to this plan.", "اسٹوڈیو، کوریج اور قیمت فوٹوگرافی پر منتخب کریں؛ تصدیق شدہ تفصیل یہاں واپس آئے گی۔")}</p></details>)}</div></div>}
    {!catalogue && <p className="mt-4 flex items-start gap-2 text-xs text-price-quotation"><ArrowUpRight className="h-4 w-4 shrink-0" />{t("Studio choices and prices await the agreed Photography catalogue. Previewing coverage leaves your plan unchanged.", "اسٹوڈیو اور قیمتیں منظور شدہ فوٹوگرافی فہرست کی منتظر ہیں۔ مثال دیکھنے سے منصوبہ تبدیل نہیں ہوتا۔")}</p>}
    <PhotographyPanel plan={plan} fnId={fnId} venueName={venueName} />
  </div>;
}