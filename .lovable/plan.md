
# PKR Currency Fix + Value Proposition Enhancement

## Overview

This plan addresses two critical issues:
1. **Wrong Currency**: All prices display ₱ (Philippine Peso) instead of Rs. (Pakistani Rupee)
2. **Missing Differentiation**: Nothing explains what sets Dignitas apart from other event managers

---

## Part 1: Currency Correction (₱ → Rs.)

All budget ranges will be converted from Philippine Peso to Pakistani Rupees with appropriate values for the Pakistani market.

### Files to Update

| File | Current | New (PKR) |
|------|---------|-----------|
| **HeritageConsultation.tsx** | ₱500K - ₱5M | Rs. 5L - Rs. 50L (5 Lakh to 50 Lakh) |
| **ProfessionalConsultation.tsx** | ₱200K - ₱3M+ | Rs. 2L - Rs. 30L+ |
| **ExperientialConsultation.tsx** | ₱10K - ₱75K+ | Rs. 10K - Rs. 75K+ (smaller experiences) |

### Currency Format
- Use "Rs." prefix (standard Pakistani format)
- Use "L" for Lakh (100,000) and "K" for thousands
- Examples: "Rs. 5L - Rs. 15L", "Rs. 50K - Rs. 2L"

---

## Part 2: Value Proposition Section

Add a new section between WelcomeHero and GateSelection that communicates what makes Dignitas unique.

### Core Messaging (from BRD)

**Headline**: "Industrial Empathy. Flawless Execution."

**Philosophy pillars**:
1. **Cultural Authenticity**: We don't just plan events - we understand the cultural nuances, family dynamics, and traditions that make your celebration meaningful
2. **Guaranteed Absence of Friction**: Every detail handled so you can be fully present for your moment
3. **Vision-to-Reality Pipeline**: Your vision becomes a precise production brief, ensuring nothing is lost in translation

### New Component: `ValueProposition.tsx`

A premium, visually striking section featuring:
- 3 value pillars with icons and brief descriptions
- Subtle gold accents and serif typography
- Responsive grid layout (3 columns on desktop, stacked on mobile)
- Smooth fade-in animations on scroll

### Visual Design
```text
+------------------------------------------------------------------+
|                                                                   |
|              "Industrial Empathy. Flawless Execution."            |
|         The difference between an event and a legacy moment       |
|                                                                   |
|  +--------------------+  +--------------------+  +--------------+ |
|  | [Icon]             |  | [Icon]             |  | [Icon]       | |
|  | Cultural           |  | Zero Friction      |  | Vision-      | |
|  | Authenticity       |  | Experience         |  | First Design | |
|  |                    |  |                    |  |              | |
|  | We understand the  |  | Every detail is    |  | Your ideas   | |
|  | traditions and     |  | handled with such  |  | become a     | |
|  | nuances that make  |  | precision that you |  | precise      | |
|  | your moment sacred |  | can be fully       |  | blueprint    | |
|  |                    |  | present            |  |              | |
|  +--------------------+  +--------------------+  +--------------+ |
|                                                                   |
+------------------------------------------------------------------+
```

---

## Implementation

### Step 1: Create ValueProposition Component

New file: `src/components/consultation/ValueProposition.tsx`

Features:
- Responsive 3-column grid
- Icon circles with gold/primary color accents
- Framer Motion animations (respecting AnimationContext)
- Theme-aware styling

### Step 2: Update Currency Values

**HeritageConsultation.tsx** (lines 48-54):
```tsx
const budgetRanges = [
  { value: "exploring", label: "Still Exploring", description: "Let's discuss what's possible" },
  { value: "modest", label: "Considered Investment", description: "Rs. 5L - Rs. 15L" },
  { value: "significant", label: "Significant Investment", description: "Rs. 15L - Rs. 30L" },
  { value: "premium", label: "Premium Experience", description: "Rs. 30L - Rs. 50L" },
  { value: "unlimited", label: "No Constraints", description: "Vision-first approach" },
];
```

**ProfessionalConsultation.tsx** (lines 38-44):
```tsx
const budgetRanges = [
  { value: "starter", label: "Rs. 2L - Rs. 5L" },
  { value: "standard", label: "Rs. 5L - Rs. 15L" },
  { value: "premium", label: "Rs. 15L - Rs. 30L" },
  { value: "enterprise", label: "Rs. 30L+" },
  { value: "discuss", label: "Prefer to discuss" },
];
```

**ExperientialConsultation.tsx** (lines 37-42):
```tsx
const budgetRanges = [
  { value: "budget", label: "Under Rs. 10K" },
  { value: "moderate", label: "Rs. 10K - Rs. 30K" },
  { value: "premium", label: "Rs. 30K - Rs. 75K" },
  { value: "luxury", label: "Rs. 75K+" },
  { value: "flexible", label: "Flexible" },
];
```

### Step 3: Add ValueProposition to Index Page

Update `src/pages/Index.tsx` to include the new section:
```tsx
<main className="pt-20">
  <WelcomeHero />
  <ValueProposition />  {/* NEW */}
  <GateSelection />
</main>
```

---

## Files Modified

| File | Changes |
|------|---------|
| `src/components/consultation/ValueProposition.tsx` | **NEW** - Value proposition section |
| `src/pages/Index.tsx` | Import and add ValueProposition component |
| `src/pages/consultation/HeritageConsultation.tsx` | Update budgetRanges to PKR |
| `src/pages/consultation/ProfessionalConsultation.tsx` | Update budgetRanges to PKR |
| `src/pages/consultation/ExperientialConsultation.tsx` | Update budgetRanges to PKR |

---

## Expected Outcome

1. **Currency Accuracy**: All prices display in Pakistani Rupees (Rs.) with appropriate market-relevant values
2. **Clear Differentiation**: Visitors immediately understand what makes Dignitas unique before choosing their consultation path
3. **Brand Alignment**: Messaging reflects the "Industrial Empathy" philosophy from the BRD
4. **Visual Cohesion**: Value proposition section matches the premium aesthetic with gold accents and serif typography
