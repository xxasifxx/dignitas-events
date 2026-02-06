
# Adding Background Images to Gate Cards

## Overview
Each of the four gates represents a distinct pathway—we'll enhance them with atmospheric background images that reinforce their unique character while maintaining the premium, elegant aesthetic.

## Visual Concept

| Gate | Theme | Image Mood |
|------|-------|------------|
| **The Sanctuary** (Heritage) | Weddings, family legacy | Soft florals, candlelight, intimate warmth |
| **The Arsenal** (Professional) | Corporate, precision | Clean architecture, modern lines, subtle luxury |
| **The Canvas** (Creative) | Artistry, collaboration | Artistic textures, creative tools, expressive |
| **The Guided Moment** (Experiential) | Curated experiences | Atmospheric dining, adventure, discovery |

## Design Approach

### Option A: Subtle Background with Overlay (Recommended)
- Background image with a dark gradient overlay
- Text remains highly readable (white/cream on dark)
- Image reveals more on hover
- Maintains the premium "less is more" aesthetic

### Option B: Split Design
- Image on one side, text on the other
- More prominent imagery but requires larger cards
- Better for desktop, may need stacking on mobile

### Option C: Accent Strip
- Small image strip at top or side of card
- Minimal disruption to current layout
- Subtle visual cue

---

## Technical Implementation

### 1. Update GateCard Props
Add an optional `backgroundImage` prop to accept image URLs.

### 2. Modify GateCard Component
- Add background image layer with CSS `background-image`
- Apply gradient overlay for text readability: `bg-gradient-to-t from-black/80 via-black/50 to-black/30`
- Adjust text colors to light (cream/white) for contrast on dark backgrounds
- Add subtle image zoom effect on hover for polish

### 3. Update GateSelection Data
Add `backgroundImage` URLs to each gate object. Options:
- **Placeholder approach**: Use placeholder images initially (Unsplash URLs or local placeholders)
- **Upload later**: You can upload your own curated images

### 4. Accessibility
- Ensure sufficient contrast ratios
- Keep the icon and text prominent
- Maintain focus states

---

## Files to Modify

1. **`src/components/consultation/GateCard.tsx`**
   - Add `backgroundImage?: string` to props interface
   - Add background image container with overlay
   - Adjust text styling for light-on-dark
   - Add hover effects for image reveal

2. **`src/components/consultation/GateSelection.tsx`**
   - Add `backgroundImage` URLs to each gate in the data array

---

## Sample Code Structure

```text
GateCard structure:
├── Container (motion.button)
│   ├── Background Image Layer (absolute, covers card)
│   ├── Gradient Overlay (dark, for text readability)
│   ├── Content Layer (z-10, positioned above overlay)
│   │   ├── Icon
│   │   ├── Subtitle
│   │   ├── Title
│   │   ├── Description
│   │   └── Arrow CTA
```

---

## Image Strategy

For initial implementation, I recommend using high-quality placeholder images from Unsplash that match each gate's mood. You can later replace these with your own curated photography.

**Suggested placeholders:**
- Heritage: Elegant wedding/celebration imagery
- Professional: Modern architecture/boardroom
- Creative: Artistic studio/creative tools
- Experiential: Fine dining/adventure landscapes

---

## Next Steps After Implementation
1. Review the placeholder images
2. Upload your own brand photography if desired
3. Fine-tune overlay opacity for perfect balance
