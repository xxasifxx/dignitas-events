/** Fictional inventory, imported only through the release-gated practice bundle. */
import type { Catalogue, Offering, Provider } from "./types";
import type { ProviderPage } from "./pages";
import { EXTRA_STRIPS, SERVICE_LABELS } from "./visual";
import venues1 from "@/assets/demo/venues-1.webp";
import venues2 from "@/assets/demo/venues-2.webp";
import venues3 from "@/assets/demo/venues-3.webp";
import venues4 from "@/assets/demo/venues-4.webp";
import decor1 from "@/assets/demo/decor-1.webp";
import decor2 from "@/assets/demo/decor-2.webp";
import decor3 from "@/assets/demo/decor-3.webp";
import decor4 from "@/assets/demo/decor-4.webp";
import catering1 from "@/assets/demo/catering-1.webp";
import catering2 from "@/assets/demo/catering-2.webp";
import catering3 from "@/assets/demo/catering-3.webp";
import catering4 from "@/assets/demo/catering-4.webp";
import sound1 from "@/assets/demo/sound-1.webp";
import sound2 from "@/assets/demo/sound-2.webp";
import sound3 from "@/assets/demo/sound-3.webp";
import sound4 from "@/assets/demo/sound-4.webp";
import extras1 from "@/assets/demo/extras-1.webp";
import extras2 from "@/assets/demo/extras-2.webp";
import extras3 from "@/assets/demo/extras-3.webp";
import extras4 from "@/assets/demo/extras-4.webp";
import extras5 from "@/assets/demo/extras-5.webp";
import extras6 from "@/assets/demo/extras-6.webp";
import extras7 from "@/assets/demo/extras-7.webp";
import extras8 from "@/assets/demo/extras-8.webp";
import extras9 from "@/assets/demo/extras-9.webp";
import extras10 from "@/assets/demo/extras-10.webp";
import extras11 from "@/assets/demo/extras-11.webp";
import extras12 from "@/assets/demo/extras-12.webp";
import extras13 from "@/assets/demo/extras-13.webp";
import extras14 from "@/assets/demo/extras-14.webp";
import extras15 from "@/assets/demo/extras-15.webp";
import extras16 from "@/assets/demo/extras-16.webp";
export interface ReviewStory { image: string; summary: string; ur: string; includes: readonly string[] }
const providers: Provider[] = [];
const offerings: Offering[] = [];
const pages: ProviderPage[] = [];
const venues: Catalogue["venues"] = [];
const stories: Record<string, ReviewStory> = {};
const addProvider = (id: string, name: string) => providers.push({ id, displayName: `${name} (fictional)`, route: "sovereign-direct" });
const addOffer = (id: string, providerId: string, categoryId: string, label: string, image: string, amount: number | null, summary: string, ur: string, includes: string[], scope: Offering["scope"] = "per-function", spaceIds?: string[]) => {
  offerings.push({ id, providerId, categoryId, label, scope, price: amount === null ? { kind: "quotation-required" } : { kind: "catalogue", amount }, ...(spaceIds ? { spaceIds } : {}), ...(categoryId === "sound" ? { operatorIncluded: true } : {}) });
  stories[id] = { image, summary, ur, includes };
};
const venueSeeds = [
  { id: "glasshouse", name: "Glasshouse Pavilion", space: "The Glass Pavilion", capacity: 350, price: 145000, image: venues1, summary: "Daylit glass pavilion with banquet furniture and a private preparation room.", ur: "روشن شیشے کا پویلین، ضیافت کا فرنیچر اور تیاری کا الگ کمرہ۔" },
  { id: "gulbahar", name: "Gulbahar Farm", space: "The Garden Lawn", capacity: 600, price: 120000, image: venues2, summary: "Open lawn for a large gathering. Weather cover and backup power are separate.", ur: "بڑے اجتماع کے لیے کھلا لان۔ موسم کا انتظام اور متبادل بجلی الگ ہیں۔" },
  { id: "haveli-court", name: "Haveli Court", space: "The Heritage Courtyard", capacity: 200, price: 95000, image: venues3, summary: "An intimate courtyard with family seating and a separate bridal room.", ur: "خاندانی نشستوں اور دلہن کے الگ کمرے کے ساتھ صحن۔" },
  { id: "pearl-assembly", name: "Pearl Assembly", space: "The Banquet Hall", capacity: 700, price: 210000, image: venues4, summary: "Indoor banquet hall with tables, chairs, stage platform and cooling.", ur: "میزوں، کرسیوں، اسٹیج اور ٹھنڈک کے ساتھ اندرونی ضیافت ہال۔" },
];
for (const v of venueSeeds) {
  addProvider(v.id, v.name);
  const spaceId = `${v.id}-space`;
  venues.push({ id: v.id, providerId: v.id, name: v.name, city: "Sialkot", spaces: [{ id: spaceId, name: v.space, capacity: v.capacity }] });
  addOffer(`${v.id}-hire`, v.id, "venue", v.space, v.image, v.price, v.summary, v.ur, ["Space and banquet furniture", "Setup access to be confirmed", "Catering and specialist services selected separately"], "per-function", [spaceId]);
  pages.push({ kind: "venue", slug: v.id, providerId: v.id, venueId: v.id, displayName: v.name, tagline: v.summary, location: "Sialkot · fictional demonstration venue", hero: v.image, accent: "38 65% 30%", sections: ["hero", "spaces", "hosting", "network", "visit"], chapters: [], spaces: { [spaceId]: { img: v.image, summary: v.summary, features: [`Up to ${v.capacity} guests`, "Outside providers subject to venue approval", "Illustrative hire; availability unconfirmed"] } }, hosting: [{ title: "Supplier choice", text: "Browse the demonstration catalogue; access, power and installation require venue approval." }, { title: "Dates", text: "Availability is not connected. Your preferred date remains tentative." }] });
}
const decorSeeds = [
  ["rose-atelier", "Rose Atelier", "Velvet & Roses", decor1, 135000, "Burgundy roses, carved couple seating and a 20-foot stage.", "سرخ گلاب، نقش والی نشست اور ۲۰ فٹ اسٹیج۔"],
  ["rang-studio", "Rang Studio", "Marigold Mehndi", decor2, 80000, "Marigold backdrop, colourful cushions and a compact mehndi stage.", "گیندے کا پس منظر، رنگین گدیاں اور مہندی کا اسٹیج۔"],
  ["petal-form", "Petal & Form", "White Garden Arch", decor3, 110000, "White floral arch, translucent plinths and a light garden setting.", "سفید پھولوں کی محراب اور روشن باغ کی سجاوٹ۔"],
  ["mirror-house", "Mirror House", "Silver Reflection", decor4, 175000, "Mirrored backdrop, hanging flowers and contemporary couple seating.", "آئینے کا پس منظر، لٹکتے پھول اور جدید نشست۔"],
] as const;
for (const [id, name, label, image, amount, summary, ur] of decorSeeds) {
  addProvider(id, name);
  addOffer(`${id}-stage`, id, "decor", label, image, amount, summary, ur, ["Stage, seating and backdrop", "Installation and removal", "Venue approval required; no assumed credit"]);
  addOffer(`${id}-entrance`, id, "decor", `${name} · Entrance & tables`, image, Math.round(amount * .45), "Compact entrance treatment and low arrangements for 15 tables; stage remains as supplied by the venue.", "داخلے کی سجاوٹ اور ۱۵ میزوں کے لیے پھول؛ مقام کا اسٹیج برقرار۔", ["Entrance treatment", "15 low table arrangements", "Stage retained"]);
  pages.push({ kind: "decor", slug: id, providerId: id, displayName: name, tagline: summary, location: "Sialkot · fictional demonstration specialist", hero: image, accent: "38 65% 30%", sections: ["hero", "galleries", "offerings", "enquire"], galleries: [{ title: label, text: summary, img: image }], offeringDetails: { [`${id}-stage`]: { summary, includes: [...stories[`${id}-stage`].includes], replaces: "Standard stage dressing; no assumed credit.", leavesInPlace: "Venue furniture, catering and house services.", scale: "One function; fit and access to be confirmed" } } });
}
const cateringSeeds = [
 ["ember-kitchen", "Ember Kitchen", "Live BBQ supper", catering1, 2450, "Seekh kebab, chicken tikka, naan, salad and dessert, cooked at live counters.", "لائیو کاؤنٹر پر کباب، تکہ، نان، سلاد اور میٹھا۔"],
 ["daawat-table", "Daawat Table", "Traditional wedding buffet", catering2, 2100, "Biryani, qorma, naan, salad, drinks and gulab jamun with buffet service.", "بریانی، قورمہ، نان، سلاد، مشروبات اور گلاب جامن کا بوفے۔"],
 ["saffron-service", "Saffron Service", "Plated celebration dinner", catering3, 3200, "Three-course plated dinner with table service, crockery and service crew.", "تین کھانوں کی پلیٹ سروس، برتن اور عملے کے ساتھ۔"],
 ["bazaar-bites", "Bazaar Bites", "Mehndi street-food feast", catering4, 1750, "Chaat, savoury snacks, live counters and a dessert selection for a relaxed gathering.", "چاٹ، نمکین، لائیو کاؤنٹر اور میٹھے کے ساتھ محفل کا کھانا۔"],
] as const;
for (const [id,name,label,image,amount,summary,ur] of cateringSeeds) {
 addProvider(id,name);
 addOffer(`${id}-menu`,id,"catering",label,image,amount,summary,ur,["Serving crew and crockery", "Menu tasting and dietary requirements to confirm", "Venue kitchen/access approval required"],"per-guest");
 addOffer(`${id}-signature`,id,"catering",`${name} · Signature menu`,image,amount+450,"Expanded menu with an additional main course, drinks and dessert service. Final dishes and dietary needs to be agreed.","اضافی مرکزی ڈش، مشروبات اور میٹھا؛ آخری مینو اور غذائی ضرورتیں طے ہوں گی۔",["Expanded menu", "Service crew and crockery", "Dietary needs to confirm"],"per-guest");
}
const soundSeeds = [
 ["clear-note", "Clear Note Audio", "Intimate ceremony sound", sound1, 22000, "Two speakers, two wireless microphones and an operator for four hours.", "چار گھنٹے کے لیے دو اسپیکر، دو وائرلیس مائیک اور آپریٹر۔"],
 ["stagewave", "Stagewave Production", "Banquet line-array sound", sound2, 55000, "Line-array system, mixing desk and sound engineer for a five-hour banquet.", "پانچ گھنٹے کے لیے لائن ارے، مکسنگ ڈیسک اور ساؤنڈ انجینئر۔"],
 ["acoustic-circle", "Acoustic Circle", "Live performance audio", sound3, 42000, "Stage monitors, microphones and an engineer for acoustic performers; musicians separate.", "فنکاروں کے لیے مانیٹر، مائیک اور انجینئر؛ موسیقار الگ۔"],
 ["pulse-social", "Pulse Social", "Celebration DJ & sound", sound4, 65000, "DJ console, dance-floor speakers and operator for four hours; playlist agreed in advance.", "چار گھنٹے کے لیے ڈی جے، اسپیکر اور آپریٹر؛ موسیقی پہلے طے ہوگی۔"],
] as const;
for (const [id,name,label,image,amount,summary,ur] of soundSeeds) {
 addProvider(id,name);
 addOffer(`${id}-system`,id,"sound",label,image,amount,summary,ur,["Operator/engineer included", "Venue power and noise permission required", "Four to five hours as described"]);
 addOffer(`${id}-extended`,id,"sound",`${name} · Extended coverage`,image,amount+18000,"Six-hour coverage with an additional wireless microphone and an operator. Venue power and sound limits require confirmation.","چھ گھنٹے کی کوریج، اضافی مائیک اور آپریٹر؛ بجلی اور آواز کی حد کی تصدیق ضروری۔",["Six-hour coverage", "Additional microphone", "Operator included"]);
}
const extraImages = [extras1,extras2,extras3,extras4,extras5,extras6,extras7,extras8,extras9,extras10,extras11,extras12,extras13,extras14,extras15,extras16];
// Four genuinely separate sample teams per category, each with a concrete scope.
const extraSeeds: Record<string, { names: string[]; scopes: string[]; ur: string[] }> = {
 dholki: { names: ["Dhol Darbar", "Rang Beats", "Punjab Rhythm", "Mehfil Dhol"], scopes: ["Two dhol players · arrival set", "Dholki cushions & percussion host", "Four-player procession", "Dhol & folk dance set"], ur: ["دو ڈھول والے · آمد", "ڈھولکی، گدیاں اور میزبان", "چار فنکاروں کا جلوس", "ڈھول اور لوک رقص"] },
 children: { names: ["Jump Junction", "Play Garden", "Happy Hoppers", "Little Carnival"], scopes: ["Compact bounce castle", "Castle & slide inflatable", "Toddler soft-play zone", "Large obstacle inflatable"], ur: ["چھوٹا باؤنس ہاؤس", "سلائیڈ والا باؤنس ہاؤس", "چھوٹے بچوں کا نرم کھیل", "بڑا رکاوٹوں والا کھیل"] },
 music: { names: ["Mehfil Voices", "Sur Ensemble", "Raag Circle", "Sialkot Strings"], scopes: ["Qawwali ensemble", "Acoustic duo", "Shehnai welcome set", "Live wedding band"], ur: ["قوالی گروپ", "دو صوتی فنکار", "شہنائی استقبال", "شادی کا لائیو بینڈ"] },
 lighting: { names: ["Glow Craft", "Lightline", "Amber Rig", "Scene Light"], scopes: ["Warm architectural uplights", "Stage wash & operator", "Garden festoon installation", "Moving-head celebration rig"], ur: ["عمارت کی گرم روشنی", "اسٹیج لائٹس اور آپریٹر", "باغ کی لڑیوں کی روشنی", "جشن کی متحرک لائٹس"] },
 transport: { names: ["Gather Shuttle", "Family Fleet", "City Coach", "Guestlink"], scopes: ["22-seat coaster with driver", "Two family vans with drivers", "45-seat guest coach", "Hotel-to-venue shuttle"], ur: ["ڈرائیور کے ساتھ ۲۲ نشستوں کی کوسٹر", "دو خاندانی وین", "۴۵ نشستوں کی بس", "ہوٹل سے مقام کی شٹل"] },
 valet: { names: ["Arrival Valet", "Park Circle", "Gate Assist", "Welcome Wheels"], scopes: ["Four-person valet team", "Parking marshals & signage", "Guest drop-off team", "Large-banquet valet team"], ur: ["چار افراد کی ویلٹ ٹیم", "پارکنگ عملہ اور نشان", "مہمان اتارنے کی ٹیم", "بڑی ضیافت کی ویلٹ ٹیم"] },
 guestcare: { names: ["Welcome Table", "Mehman Care", "Guest Circle", "Front Row Hosts"], scopes: ["Welcome desk & ushers", "Women-only guest-care team", "Elder guest assistance", "Seating & family hosts"], ur: ["استقبال اور رہنمائی", "خواتین کی مہمان ٹیم", "بزرگ مہمانوں کی مدد", "نشست اور خاندان کے میزبان"] },
 security: { names: ["Safe Gather", "Gatewatch", "Event Shield", "Secure Circle"], scopes: ["Entry-check team", "Perimeter & parking guards", "Women-only screening team", "Large-event security brief"], ur: ["داخلے کی نگرانی", "حدود اور پارکنگ کے محافظ", "خواتین کی جانچ ٹیم", "بڑی تقریب کی سیکیورٹی"] },
 power: { names: ["Quiet Current", "Powerline Hire", "Backup Grid", "Event Volt"], scopes: ["40 kVA silent generator", "80 kVA banquet backup", "Lighting backup & technician", "Dual-generator standby"], ur: ["۴۰ کے وی اے خاموش جنریٹر", "۸۰ کے وی اے متبادل بجلی", "روشنی کی بجلی اور ٹیکنیشن", "دو جنریٹر کا متبادل"] },
 weather: { names: ["Cover Craft", "Canopy Circle", "All Weather Events", "Garden Shelter"], scopes: ["Courtyard rain canopy", "Large lawn marquee", "Patio heaters & operator", "Summer mist fans"], ur: ["صحن کا بارش سے بچاؤ", "بڑے لان کی مارکی", "ہیٹر اور آپریٹر", "گرمی کے مسٹ پنکھے"] },
 desserts: { names: ["Sweet Assembly", "Mithai Table", "Sugar Studio", "Dessert Lane"], scopes: ["Mini dessert buffet", "Traditional mithai station", "Wedding cake & dessert table", "Live jalebi & ice cream"], ur: ["چھوٹا میٹھے کا بوفے", "روایتی مٹھائی اسٹال", "شادی کا کیک اور میٹھا", "لائیو جلیبی اور آئس کریم"] },
 kidsactivities: { names: ["Little Makers", "Play Circle", "Happy Hands", "Tiny Guests"], scopes: ["Supervised arts table", "Storytelling & games host", "Face painting & crafts", "Activity zone & attendants"], ur: ["نگرانی والا آرٹ میز", "کہانی اور کھیل کا میزبان", "چہرے کے رنگ اور ہنر", "سرگرمیوں کا حصہ اور عملہ"] },
 effects: { names: ["Spark Scene", "Moment FX", "Cloud Stage", "Celebration Effects"], scopes: ["Cold-spark entrance", "Confetti moment", "Low-fog stage effect", "Combined entrance effects"], ur: ["داخلے کے کولڈ اسپارک", "کنفیٹی کا لمحہ", "اسٹیج کی ہلکی دھند", "داخلے کے مشترکہ اثرات"] },
 coordination: { names: ["Daylight Coordination", "Occasion Desk", "Gather Team", "Sequence Events"], scopes: ["Event-day coordinator", "Family itinerary & hosts", "Vendor setup supervisor", "Multi-function coordination"], ur: ["تقریب کے دن کا نگران", "خاندانی ترتیب اور میزبان", "فراہم کنندوں کی تنصیب کا نگران", "متعدد تقریبات کی نگرانی"] },
 bridal: { names: ["Bridal Haven", "Ready Room", "Quiet Suite", "Bride Circle"], scopes: ["Bridal room preparation", "Dressing assistant", "Private family preparation suite", "Bridal room & refreshments"], ur: ["دلہن کے کمرے کی تیاری", "لباس کی مددگار", "خاندان کا نجی تیاری کمرہ", "دلہن کا کمرہ اور مشروبات"] },
 stage: { names: ["Screenline", "Visual Stage", "Projection Works", "Pixel Assembly"], scopes: ["Indoor LED screen & operator", "Projection & playback", "Large stage LED wall", "Live-feed screen & technician"], ur: ["اندرونی ایل ای ڈی اور آپریٹر", "پروجیکشن اور پلے بیک", "بڑی اسٹیج ایل ای ڈی", "لائیو اسکرین اور ٹیکنیشن"] },
};
for (const [index, category] of EXTRA_STRIPS.entries()) {
 const seed = extraSeeds[category];
 if (!seed) continue;
 seed.names.forEach((name, i) => {
  const id = `demo-${category}-${i+1}`;
  addProvider(id,name);
  addOffer(`${id}-offer`,id,category,seed.scopes[i],extraImages[index],null,`${name}: ${seed.scopes[i]}. Duration, crew, installation and venue permission require an individual quotation.`,`${seed.ur[i]}۔ وقت، عملہ، تنصیب اور مقام کی اجازت کی الگ تصدیق اور قیمت ضروری۔`,[seed.scopes[i], "Duration, crew and installation to be agreed", "Venue safety/access approval required"]);
 });
}
export const expandedReview = { providers, offerings, venues, pages, stories };
