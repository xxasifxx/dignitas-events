

# Improving Step 1 Screens Across Consultation Flows

## Current Issues Identified

Looking at all four consultation flows, the Step 1 screens have several problems:

### Visual Design Problems

| Issue | Description |
|-------|-------------|
| **Plain option cards** | Just text in bordered boxes - no visual hierarchy or delight |
| **No icons in Heritage/Professional** | While Experiential has icons, Heritage and Professional Step 1s are just text grids |
| **Tiny icons in Experiential** | The icons are small (w-12 h-12) and don't make enough visual impact |
| **Scale animations feel cheap** | The `whileHover: scale(1.02)` and `whileTap: scale(0.98)` feel jarring, not premium |
| **No visual differentiation** | All options look identical until selected |

### Specific Step 1 Content

| Gate | Step 1 Question | Current State |
|------|-----------------|---------------|
| **Heritage** | "What occasion are we celebrating?" | 8 text-only cards in a 2-column grid |
| **Professional** | "What type of event?" | 8 text-only cards in a 2-column grid |
| **Creative** | "What's your expertise?" | 13 text-only tags in a 3-column grid |
| **Experiential** | "What experience calls to you?" | 6 cards with small icons |

---

## Proposed Solution: Icon-Forward Design

### 1. Add Icons to Heritage Event Types

Create or use icons for each event type:
- Wedding: Ring/hearts icon
- Engagement: Sparkle/diamond icon
- Anniversary: Intertwined rings icon
- Milestone Birthday: Cake/crown icon
- Family Reunion: Family tree/group icon
- Cultural Ceremony: Traditional motif icon
- Memorial: Candle/dove icon
- Other: Star/plus icon

### 2. Add Icons to Professional Event Types

Create or use icons for each event type:
- Conference: Podium/audience icon
- Product Launch: Rocket/unveil icon
- Corporate Gala: Champagne/award icon
- Seminar/Workshop: Presentation/board icon
- Team Building: Hands/group icon
- Client Appreciation: Handshake/gift icon
- Executive Meeting: Briefcase/table icon
- Other: Building icon

### 3. Redesign Card Layout

**New visual structure:**
```text
+----------------------------------+
|  [ICON - 48x48, gold accent]     |
|                                   |
|  Event Type Name                 |
|  Short description text          |
+----------------------------------+
```

- Larger icons (w-12 h-12 minimum)
- Icon positioned prominently at top or left
- Subtle gradient or glow on hover instead of scale
- Smooth border/background transitions

### 4. Replace Jarring Scale Animations

**Current (problematic):**
```
whileHover={{ scale: 1.02 }}
whileTap={{ scale: 0.98 }}
```

**Proposed (premium feel):**
- Remove scale animations entirely
- Use `translateY(-2px)` on hover for subtle lift
- Use smooth color/border/shadow transitions
- Add subtle glow effect on selected state

### 5. Make Experiential Icons Larger & More Impactful

- Increase icon size from 48x48 to 64x64
- Add subtle background circle behind icon
- More breathing room in card layout

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/pages/consultation/HeritageConsultation.tsx` | Add icons to eventTypes, redesign card layout |
| `src/pages/consultation/ProfessionalConsultation.tsx` | Add icons to eventTypes, redesign card layout |
| `src/pages/consultation/CreativeConsultation.tsx` | Add icons to expertiseOptions, improve layout |
| `src/pages/consultation/ExperientialConsultation.tsx` | Enlarge icons, improve visual hierarchy |

## New Assets Needed

Create 16+ new icon images:
- 8 for Heritage event types
- 8 for Professional event types  
- 13 for Creative expertise types (can reuse some)

All icons should match the existing gold-on-charcoal style from the significance icons.

---

## Technical Implementation

### Animation Changes

Replace in all consultation files:
```tsx
// REMOVE
whileHover={{ scale: 1.02 }}
whileTap={{ scale: 0.98 }}

// REPLACE WITH CSS-only transitions
className={cn(
  "transition-all duration-300",
  "hover:-translate-y-0.5 hover:shadow-elevated",
  // ...existing classes
)}
```

### Card Structure Template

```tsx
<button
  onClick={() => updateData({ eventType: type.value })}
  className={cn(
    "p-6 rounded-xl border text-left",
    "transition-all duration-300 ease-out",
    "hover:-translate-y-0.5 hover:shadow-elevated hover:border-primary/50",
    selected
      ? "border-primary bg-primary/5 shadow-soft ring-1 ring-primary/20"
      : "border-border bg-card"
  )}
>
  <img 
    src={type.icon} 
    alt="" 
    className="w-12 h-12 mb-4 object-contain"
  />
  <p className="font-medium text-foreground mb-1">{type.label}</p>
  <p className="text-sm text-muted-foreground">{type.description}</p>
</button>
```

---

## Expected Outcome

- Step 1 screens feel visually rich and premium
- Icons communicate meaning instantly (feel vs. interpret)
- Smoother, more elegant interactions
- Consistent design language across all gates
- Better alignment with the Dignitas brand aesthetic

