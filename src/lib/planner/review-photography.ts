/** Review-only runtime catalogue. Never authorises an inbound partner return. */
import { mergePhotography, phSchema, verifySelection, type PhotoCatalogue, type PhotographyConfig } from "./photography";
import type { EventPlan } from "./types";
import photo1 from "@/assets/demo/photo-1.webp";
import photo2 from "@/assets/demo/photo-2.webp";
import photo3 from "@/assets/demo/photo-3.webp";
import photo4 from "@/assets/demo/photo-4.webp";
import photo5 from "@/assets/demo/photo-5.webp";
import photo6 from "@/assets/demo/photo-6.webp";

export const REVIEW_STUDIOS = [
  { id: "demo-noor", name: "Noor Frames", image: photo1, style: "Portraits", ur: "پورٹریٹ", tier: "classic", women: true, detail: "Soft-light couple portraits and a family-led wedding story.", detailUr: "نرم روشنی میں جوڑے کی تصاویر اور خاندانی شادی کی کہانی۔" },
  { id: "demo-mehfil", name: "Mehfil Stories", image: photo2, style: "Documentary", ur: "قدرتی لمحات", tier: "classic", women: true, detail: "Unposed family moments, rituals and women-only gatherings.", detailUr: "خاندان کے قدرتی لمحات، رسمیں اور خواتین کی محفلیں۔" },
  { id: "demo-motion", name: "Motion House", image: photo3, style: "Film", ur: "فلم", tier: "signature", women: false, detail: "Cinematic entrances, ceremony audio and a narrative event film.", detailUr: "سینمایی آمد، رسم کی آواز اور تقریب کی کہانی والی فلم۔" },
  { id: "demo-heritage", name: "Heritage Lens", image: photo4, style: "Traditional", ur: "روایتی", tier: "classic", women: true, detail: "Bridal portraits, formal groups and traditional ceremony coverage.", detailUr: "دلہن کی تصاویر، رسمی گروپ اور روایتی رسموں کی کوریج۔" },
  { id: "demo-form", name: "Form & Light", image: photo5, style: "Editorial", ur: "ادارتی", tier: "signature", women: true, detail: "Architectural portraits and carefully composed editorial imagery.", detailUr: "عمارتوں کے ساتھ پورٹریٹ اور ترتیب سے بنائی گئی تصاویر۔" },
  { id: "demo-family", name: "Family Archive", image: photo6, style: "Documentary", ur: "قدرتی لمحات", tier: "classic", women: false, detail: "Family groups, guest interactions and the small moments between rituals.", detailUr: "خاندانی گروپ، مہمانوں کی ملاقاتیں اور رسموں کے درمیان کے لمحات۔" },
] as const;
export const REVIEW_PACKAGES = [
  { id: "demo-portraits", name: "Portraits & ceremony", ur: "پورٹریٹ اور رسم", hours: 4, crew: "Two photographers", crewUr: "دو فوٹوگرافر", delivery: "250 edited photographs · delivery target 3 weeks", deliveryUr: "۲۵۰ ایڈٹ شدہ تصاویر · تقریباً ۳ ہفتے", classic: 45000, signature: 65000 },
  { id: "demo-story", name: "Complete event story", ur: "تقریب کی مکمل کہانی", hours: 6, crew: "Two photographers + filmmaker", crewUr: "دو فوٹوگرافر اور فلم ساز", delivery: "400 edited photographs + 5-minute highlight · target 5 weeks", deliveryUr: "۴۰۰ تصاویر اور ۵ منٹ کی فلم · تقریباً ۵ ہفتے", classic: 85000, signature: 120000 },
  { id: "demo-cinema", name: "Cinema & family archive", ur: "سینما اور خاندانی یادیں", hours: 8, crew: "Two photographers + two filmmakers", crewUr: "دو فوٹوگرافر اور دو فلم ساز", delivery: "600 edited photographs + highlight + ceremony film · target 6 weeks", deliveryUr: "۶۰۰ تصاویر، مختصر اور رسم کی فلم · تقریباً ۶ ہفتے", classic: 140000, signature: 185000 },
] as const;
const version = "review-photo-2026-10";
const catalogue: PhotoCatalogue = {
  catalogueVersion: version, supersededBy: null,
  providers: REVIEW_STUDIOS.map((s) => ({ providerId: s.id, displayName: `${s.name} (fictional)`, womenOnlyCrew: s.women, studioTier: { tier: s.tier, evidence: { kind: "illustrative-only", ref: s.id, approved: false, note: "Invented demonstration tier; not partner evidence" } } })),
  packageSpecs: REVIEW_PACKAGES.map((p) => ({ specId: p.id, inclusions: [{ refId: `${p.id}-delivery`, label: p.delivery }] })),
  options: REVIEW_PACKAGES.flatMap((p) => [
    { optionId: `${p.id}-coverage`, label: p.name, billingUnit: "per-day", quantityBasis: "attendanceDays", priceByStudioTier: { classic: p.classic, signature: p.signature }, allowedConstraints: ["womenOnlyCrew"] },
    { optionId: `${p.id}-undated`, label: `${p.name} · dates open`, billingUnit: "per-day", status: "quotation-required", reason: "dates-open", allowedConstraints: ["womenOnlyCrew"] },
  ]),
  channels: { managed: { label: "Demonstration desk", conditionIds: ["review-only"] }, independent: { label: "Demonstration studio", conditionIds: ["review-only"] } },
  conditions: [{ conditionId: "review-only", text: "Fictional studio, generated sample imagery and illustrative prices. No booking, availability or delivery is confirmed." }], withdrawn: [],
};
export const REVIEW_PHOTOGRAPHY_CONFIG: PhotographyConfig = { trusted: { current: version, superseded: [] }, catalogues: { [version]: catalogue } };

/** Same wire validation and estimate path as real photography, with explicit review config. */
export function chooseReviewPhotography(plan: EventPlan, studioId: string, packageId: string, covers: string[], womenOnly = false) {
  const studio = REVIEW_STUDIOS.find((s) => s.id === studioId);
  const pkg = REVIEW_PACKAGES.find((p) => p.id === packageId);
  const unique = [...new Set(covers)];
  const functions = plan.functions.filter((f) => unique.includes(f.id));
  if (!studio || !pkg || !functions.length || functions.length !== unique.length || (womenOnly && !studio.women)) throw new Error("Invalid photography choices");
  const dates = functions.map((f) => f.date);
  const dated = dates.every((d) => Boolean(d));
  const quantity = new Set(dates).size;
  const perUnit = pkg[studio.tier];
  const ph = phSchema.parse({ v: 2, planRef: "review", catalogueVersion: version, providerId: studio.id, assignmentStatus: "requested-not-confirmed", channel: "managed", packageSpecId: pkg.id,
    lines: [
      { lineId: "review-package", kind: "package", refId: pkg.id, fnInstanceIds: unique, status: "reference" },
      { lineId: "review-coverage", kind: "option", refId: `${pkg.id}-${dated ? "coverage" : "undated"}`, fnInstanceIds: unique, billingUnit: "per-day", ...(dated ? { quantityBasis: "attendanceDays", quantity, perUnit, amount: quantity * perUnit, status: "priced" } : { status: "quotation-required", reason: "dates-open" }), ...(womenOnly ? { constraints: { womenOnlyCrew: true } } : {}) },
      { lineId: "review-delivery", kind: "included", refId: `${pkg.id}-delivery`, fnInstanceIds: unique, status: "included" },
    ], requirements: [], conditionIds: ["review-only"], ext: {}, simulatedSync: true });
  const verdict = verifySelection(plan, ph, REVIEW_PHOTOGRAPHY_CONFIG);
  if (verdict.ok === false) throw new Error(verdict.reason);
  return mergePhotography(plan, ph);
}

export function removePhotographyCoverage(plan: EventPlan, functionId: string): EventPlan {
  const shared = plan.shared.find((s) => s.photography && s.covers.includes(functionId));
  if (!shared?.photography) return plan;
  const covers = shared.covers.filter((id) => id !== functionId);
  if (!covers.length) return { ...structuredClone(plan), shared: plan.shared.filter((s) => s !== shared) };
  return chooseReviewPhotography(plan, shared.photography.providerId, shared.photography.packageSpecId, covers,
    shared.photography.lines.some((l) => l.constraints?.womenOnlyCrew === true));
}