/**
 * ILLUSTRATIVE TEST DATA ONLY. These names and figures come from the worked
 * example in docs/build-plan.md §1.3. They are not approved provider prices.
 */
import type { Catalogue, EventPlan } from "./types";

export const FIXTURE_CATALOGUE: Catalogue = {
  version: "fixture-2026-10",
  simulated: true,
  providers: [
    { id: "shahdin", displayName: "Shahdin", route: "sovereign-direct" },
    { id: "aster", displayName: "Aster Décor", route: "dignitas-managed" },
    { id: "rana", displayName: "Décor by Rana", route: "dignitas-managed" },
    { id: "sonic", displayName: "SonicRealm", route: "dignitas-managed" },
    { id: "transport", displayName: "Guest transport", route: "dignitas-managed" },
    { id: "edit-studio", displayName: "Same-day edit studio", route: "dignitas-managed" },
  ],
  venues: [
    {
      id: "shahdin", providerId: "shahdin", name: "Shahdin", city: "Lahore",
      spaces: [
        { id: "hall", name: "Shahdin Hall", capacity: 700 },
        { id: "lawn", name: "Shahdin Lawn", capacity: 400 },
      ],
    },
  ],
  rules: [
    { venueId: "shahdin", categoryId: "catering", outsidePolicy: "prohibited", roster: [{ providerId: "shahdin", standing: "exclusive" }] },
    { venueId: "shahdin", categoryId: "decor", outsidePolicy: "prohibited", roster: [{ providerId: "aster", standing: "accepted" }, { providerId: "rana", standing: "accepted" }] },
  ],
  offerings: [
    { id: "shahdin-hall", providerId: "shahdin", categoryId: "venue", label: "Shahdin Hall hire", scope: "per-function", price: { kind: "catalogue", amount: 450_000 }, spaceIds: ["hall"] },
    { id: "shahdin-lawn", providerId: "shahdin", categoryId: "venue", label: "Shahdin Lawn hire", scope: "per-function", price: { kind: "catalogue", amount: 220_000 }, spaceIds: ["lawn"] },
    { id: "shahi-menu", providerId: "shahdin", categoryId: "catering", label: "Shahi menu", scope: "per-guest", price: { kind: "catalogue", amount: 3_500, minimumGuests: 300 } },
    { id: "classic-menu", providerId: "shahdin", categoryId: "catering", label: "Classic menu", scope: "per-guest", price: { kind: "catalogue", amount: 2_600, minimumGuests: 200 } },
    { id: "aster-stage", providerId: "aster", categoryId: "decor", label: "Aster stage", scope: "per-function", price: { kind: "catalogue", amount: 385_000 } },
    { id: "aster-florals", providerId: "aster", categoryId: "decor", label: "Aster florals", scope: "per-function", price: { kind: "catalogue", amount: 145_000 } },
    { id: "rana-heritage", providerId: "rana", categoryId: "decor", label: "Rana heritage set", scope: "per-function", price: { kind: "quotation-required" } },
    { id: "sonic-hall", providerId: "sonic", categoryId: "sound", label: "SonicRealm hall rig", scope: "per-function", price: { kind: "catalogue", amount: 180_000 }, operatorIncluded: true, spaceIds: ["hall"] },
    { id: "sonic-lawn", providerId: "sonic", categoryId: "sound", label: "SonicRealm lawn rig", scope: "per-function", price: { kind: "catalogue", amount: 95_000 }, operatorIncluded: true, spaceIds: ["lawn"] },
    { id: "transport-coaster", providerId: "transport", categoryId: "transport", label: "Guest coaster", scope: "per-item", price: { kind: "customer-estimate" } },
    { id: "same-day-edit", providerId: "edit-studio", categoryId: "film", label: "Same-day edit", scope: "per-event", price: { kind: "quotation-required" } },
    { id: "aster-entrance", providerId: "aster", categoryId: "decor", label: "Aster entrance & stage", scope: "per-function", price: { kind: "catalogue", amount: 520_000 } },
  ],
  photography: [
    // This package's own terms are per covered date: two functions on one date are one charge.
    { provider: "photo-studio-fixture", package: "fixture-signature", catalogueVersion: "photo-fixture-1", pricingBasis: { kind: "catalogue", unit: "per-day", amount: 130_000 } },
    // This package's own terms are per function: two functions on one date are two charges.
    { provider: "photo-studio-fixture", package: "fixture-coverage", catalogueVersion: "photo-fixture-1", pricingBasis: { kind: "catalogue", unit: "per-function", amount: 90_000 } },
  ],
};

export const WORKED_EXAMPLE: EventPlan = {
  context: { occasion: "wedding", city: "Lahore" },
  functions: [
    {
      id: "f-baraat", kind: "baraat", date: "2027-02-13", venueId: "shahdin", spaceId: "hall", guests: 500,
      selections: [
        { categoryId: "venue", offeringId: "shahdin-hall" },
        { categoryId: "catering", offeringId: "shahi-menu" },
        { categoryId: "decor", offeringId: "aster-stage" },
        { categoryId: "sound", offeringId: "sonic-hall" },
      ],
    },
    {
      id: "f-walima", kind: "walima", date: "2027-02-14", venueId: "shahdin", spaceId: "lawn", guests: 350,
      selections: [
        { categoryId: "venue", offeringId: "shahdin-lawn" },
        { categoryId: "catering", offeringId: "shahi-menu" },
        { categoryId: "decor", offeringId: "aster-florals" },
        { categoryId: "sound", offeringId: "sonic-lawn" },
      ],
    },
  ],
  shared: [
    {
      id: "s-photo", categoryId: "photography", covers: ["f-baraat", "f-walima"],
      photography: {
        provider: "photo-studio-fixture", package: "fixture-signature", coveredFunctions: ["f-baraat", "f-walima"],
        options: { secondShooter: true }, channel: "desk",
        pricingBasis: { kind: "catalogue", unit: "per-day", amount: 130_000 },
        catalogueVersion: "photo-fixture-1", simulatedSync: true,
      },
    },
    { id: "s-transport", categoryId: "transport", covers: ["f-baraat", "f-walima"], selection: { categoryId: "transport", offeringId: "transport-coaster", quantity: 4, customerAmount: 15_000 } },
    { id: "s-edit", categoryId: "film", covers: ["f-baraat"], selection: { categoryId: "film", offeringId: "same-day-edit" } },
  ],
};
