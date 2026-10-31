/** Fictional review marketplace. Imported only by the review-gated practice bundle. */
import type { Catalogue, EventPlan } from "./types";
import type { ProviderPage } from "./pages";
import hall from "@/assets/demo/darbar-hall.webp";
import courtyard from "@/assets/demo/darbar-courtyard.webp";
import stage from "@/assets/demo/aster-installation.webp";
import tables from "@/assets/demo/aster-tables.webp";

export const DEMO_OFFERS = {
  "darbar-hall-hire": { image: hall, summary: "Main hall, tables, chairs, standard stage dressing and house sound with operator for one function.", ur: "مرکزی ہال، میزیں، کرسیاں، بنیادی اسٹیج اور آپریٹر کے ساتھ ساؤنڈ۔", includes: ["Tables and chairs", "Standard stage dressing — no deductible credit", "House sound and operator", "Five-hour event access"] },
  "darbar-courtyard-hire": { image: courtyard, summary: "Courtyard, tables, chairs and basic stage dressing. Weather cover and amplified sound are not included.", ur: "صحن، میزیں، کرسیاں اور بنیادی اسٹیج۔ بارش کا انتظام اور ساؤنڈ شامل نہیں۔", includes: ["Tables and chairs", "Standard dressing — no deductible credit", "Four-hour event access"] },
  "darbar-family-menu": { image: hall, summary: "Chicken qorma, pulao, naan, salad, soft drinks and dessert. Buffet service and service crew included; minimum 100 guests.", ur: "قورمہ، پلاؤ، نان، سلاد، مشروبات اور میٹھا۔ بوفے اور عملہ شامل؛ کم از کم ۱۰۰ مہمان۔", includes: ["Six-dish buffet", "Serving crew and crockery", "Minimum 100 guests"] },
  "darbar-dinner-menu": { image: courtyard, summary: "Chicken karahi, rice, naan, salad and dessert. Buffet, crockery and crew; minimum 50 guests.", ur: "کڑاہی، چاول، نان، سلاد اور میٹھا۔ بوفے، برتن اور عملہ؛ کم از کم ۵۰ مہمان۔", includes: ["Five-dish dinner", "Serving crew and crockery", "Minimum 50 guests"] },
  "aster-sculptural": { image: stage, summary: "A 24-foot sculptural stage with seasonal white flowers, foliage, plinths and couple's seating. One installation and removal per function.", ur: "سفید پھول، سبز پتوں، ستونوں اور نشستوں کے ساتھ ۲۴ فٹ اسٹیج۔ ایک تقریب کی تنصیب اور ہٹانا۔", includes: ["24 ft stage installation", "Seasonal florals and couple's seats", "Setup and removal", "Replaces standard stage; no credit"] },
  "aster-table-story": { image: tables, summary: "Low floral centrepieces for up to 15 tables and a compact entrance arch. Keeps the venue's standard stage in place.", ur: "۱۵ میزوں کے لیے پھول اور داخلی محراب۔ مقام کا بنیادی اسٹیج برقرار رہتا ہے۔", includes: ["Up to 15 table arrangements", "Compact entrance arch", "Setup and removal", "Standard stage retained"] },
  "aster-bespoke": { image: stage, summary: "A new design developed around your setting. Scope, installation scale and price require an individual quotation.", ur: "آپ کے مقام کے مطابق نیا ڈیزائن۔ کام کی تفصیل اور قیمت کے لیے الگ پیشکش درکار ہے۔", includes: ["Design consultation", "Scope and installation to be quoted", "Not included in the priced subtotal"] },
  "signal-courtyard": { image: courtyard, summary: "Outdoor speakers, wireless microphone and an operator for a four-hour function. Power provided by the venue.", ur: "چار گھنٹے کے لیے بیرونی اسپیکر، وائرلیس مائیک اور آپریٹر۔ بجلی مقام فراہم کرے گا۔", includes: ["Speakers and one microphone", "Operator included", "Four hours; venue power required"] },
  "signal-attendance": { image: hall, summary: "One shared production commitment: lighting rig, setup and operator per distinct attendance day, covering the selected functions.", ur: "مشترکہ لائٹنگ، تنصیب اور آپریٹر؛ منتخب تقریبات کے ہر الگ دن کے مطابق قیمت۔", includes: ["Lighting equipment and operator", "Billed per declared attendance day", "No duplicate function charge"] },
} as const;

export const DEMO_CATALOGUE: Catalogue = {
  version: "demo-sialkot-2026-10", simulated: true,
  providers: [
    { id: "darbar", displayName: "Darbar Marquee (fictional)", route: "sovereign-direct" },
    { id: "aster", displayName: "Aster Décor (illustrative)", route: "dignitas-managed" },
    { id: "signal-works", displayName: "Signal Works (fictional)", route: "sovereign-direct" },
  ],
  venues: [{ id: "darbar", providerId: "darbar", name: "Darbar Marquee", city: "Sialkot", spaces: [
    { id: "darbar-hall", name: "The Main Hall", capacity: 500 }, { id: "darbar-courtyard", name: "The Courtyard", capacity: 150 },
  ] }],
  rules: [
    { venueId: "darbar", categoryId: "catering", outsidePolicy: "prohibited", roster: [{ providerId: "darbar", standing: "exclusive" }] },
    { venueId: "darbar", categoryId: "decor", outsidePolicy: "prohibited", roster: [{ providerId: "aster", standing: "accepted" }] },
    { venueId: "darbar", categoryId: "sound", outsidePolicy: "conditions", roster: [{ providerId: "signal-works", standing: "accepted" }] },
  ],
  offerings: [
    { id: "darbar-hall-hire", providerId: "darbar", categoryId: "venue", label: "Main Hall · space & house services", scope: "per-function", price: { kind: "catalogue", amount: 180000 }, spaceIds: ["darbar-hall"] },
    { id: "darbar-courtyard-hire", providerId: "darbar", categoryId: "venue", label: "Courtyard · space & furniture", scope: "per-function", price: { kind: "catalogue", amount: 85000 }, spaceIds: ["darbar-courtyard"] },
    { id: "darbar-family-menu", providerId: "darbar", categoryId: "catering", label: "Family buffet", scope: "per-guest", price: { kind: "catalogue", amount: 2200, minimumGuests: 100 } },
    { id: "darbar-dinner-menu", providerId: "darbar", categoryId: "catering", label: "Small gathering dinner", scope: "per-guest", price: { kind: "catalogue", amount: 1650, minimumGuests: 50 } },
    { id: "aster-sculptural", providerId: "aster", categoryId: "decor", label: "The Sculptural Stage", scope: "per-function", price: { kind: "catalogue", amount: 165000 }, spaceIds: ["darbar-hall"] },
    { id: "aster-table-story", providerId: "aster", categoryId: "decor", label: "Table & Entrance Story", scope: "per-function", price: { kind: "catalogue", amount: 65000 } },
    { id: "aster-bespoke", providerId: "aster", categoryId: "decor", label: "A Bespoke Setting", scope: "per-function", price: { kind: "quotation-required" } },
    { id: "signal-courtyard", providerId: "signal-works", categoryId: "sound", label: "Courtyard sound & operator", scope: "per-function", price: { kind: "catalogue", amount: 35000 }, operatorIncluded: true, spaceIds: ["darbar-courtyard"] },
    { id: "signal-attendance", providerId: "signal-works", categoryId: "lighting", label: "Lighting & operator · attendance days", scope: "per-day", price: { kind: "catalogue", amount: 28000 }, operatorIncluded: true },
  ],
};

export const DEMO_PAGES: ProviderPage[] = [
  { kind: "venue", slug: "darbar", providerId: "darbar", venueId: "darbar", displayName: "Darbar Marquee", tagline: "A hall for the family. A courtyard for the close circle.", location: "Sialkot · fictional review venue", hero: hall, accent: "156 23% 25%", sections: ["hero", "chapters", "spaces", "hosting", "network", "visit"],
    chapters: [{ title: "Gather in the Main Hall", text: "A single-level hall, shared dining space and a clear view of the stage.", img: hall }, { title: "A smaller gathering outside", text: "An enclosed courtyard for up to 150; a weather decision is required.", img: courtyard }],
    spaces: { "darbar-hall": { img: hall, summary: "Indoor dining and celebration for 100–500 guests.", features: ["House sound with operator", "Five-hour access", "In-house catering only"] }, "darbar-courtyard": { img: courtyard, summary: "An outdoor setting for 50–150 guests.", features: ["Four-hour access", "Weather cover quoted separately", "Sound available separately"] } },
    hosting: [{ title: "Catering", text: "In-house menus only; service crew and crockery included." }, { title: "Décor", text: "Aster is accepted in this fictional network. Stage scale must fit the space." }, { title: "House services", text: "Hall sound includes its operator. Standard dressing has no replacement credit." }, { title: "Outdoor decisions", text: "Courtyard cover is quotation-required; weather arrangements need confirmation." }],
  },
  { kind: "decor", slug: "aster", providerId: "aster", displayName: "Aster Décor", tagline: "Flowers with structure. Settings with room to gather.", location: "Sialkot · illustrative provider", hero: stage, accent: "156 23% 25%", sections: ["hero", "galleries", "offerings", "enquire"], galleries: [{ title: "The Sculptural Stage", text: "A 24-foot installation with white florals, foliage and pale stone forms.", img: stage }, { title: "Table & Entrance Story", text: "Low arrangements preserve conversation and sightlines.", img: tables }], offeringDetails: {
    "aster-sculptural": { summary: DEMO_OFFERS["aster-sculptural"].summary, includes: [...DEMO_OFFERS["aster-sculptural"].includes], replaces: "The venue's standard stage dressing. No deductible credit.", leavesInPlace: "House sound, tables, linen and menu.", scale: "24 ft; Main Hall only" },
    "aster-table-story": { summary: DEMO_OFFERS["aster-table-story"].summary, includes: [...DEMO_OFFERS["aster-table-story"].includes], replaces: "Table centrepieces and entrance treatment.", leavesInPlace: "The standard stage, house sound and catering.", scale: "15 tables; hall or courtyard" },
    "aster-bespoke": { summary: DEMO_OFFERS["aster-bespoke"].summary, includes: [...DEMO_OFFERS["aster-bespoke"].includes], replaces: "Determined in the agreed design.", leavesInPlace: "Confirmed after design review.", scale: "Quotation required" },
  } },
];

export const DEMO_WEDDING: EventPlan = {
  context: { occasion: "wedding", city: "Sialkot" },
  functions: [
    { id: "f-baraat", kind: "baraat", typeCode: "baraat", label: "Baraat", date: "2027-02-13", dateTentative: true, venueId: "darbar", spaceId: "darbar-hall", guests: 300, portions: [], selections: [{ categoryId: "venue", offeringId: "darbar-hall-hire" }, { categoryId: "catering", offeringId: "darbar-family-menu" }, { categoryId: "decor", offeringId: "aster-sculptural" }] },
    { id: "f-nikah", kind: "nikah", typeCode: "nikah", label: "Nikah", date: "2027-02-14", dateTentative: true, venueId: "darbar", spaceId: "darbar-courtyard", guests: 100, portions: [], selections: [{ categoryId: "venue", offeringId: "darbar-courtyard-hire" }, { categoryId: "catering", offeringId: "darbar-dinner-menu" }, { categoryId: "decor", offeringId: "aster-table-story" }, { categoryId: "sound", offeringId: "signal-courtyard" }] },
  ], shared: [{ id: "s-lighting", categoryId: "lighting", covers: ["f-baraat", "f-nikah"], selection: { categoryId: "lighting", offeringId: "signal-attendance" } }], ext: {},
};

export function offeringStory(id: string) { return DEMO_OFFERS[id as keyof typeof DEMO_OFFERS]; }