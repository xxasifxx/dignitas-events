
# Low-Bandwidth Architecture for Dignitas

## The Challenge

Users will access this site on weak/slow connections, so we need to ensure:
- Fast initial load (content visible quickly)
- Graceful image loading (no layout shifts)
- Minimal JavaScript blocking
- Offline resilience where possible

---

## Current State Analysis

| Asset Type | Current State | Issue |
|------------|---------------|-------|
| **Images** | 4 gate images (~1-2MB each estimated) + 12 icons | Loaded eagerly, block rendering |
| **Fonts** | 2 Google Fonts (Cormorant Garamond + Inter) | External request, render-blocking |
| **JavaScript** | framer-motion in 9 files, all routes bundled together | Large bundle, animations on slow networks feel broken |
| **Routes** | All loaded upfront | Wasted bandwidth for pages user may never visit |

---

## Proposed Architecture

### 1. Progressive Image Loading

**Skeleton-first approach:**
- Show elegant skeleton placeholders immediately
- Load images in the background
- Fade in when ready (no layout shift)

**Implementation:**
- Create a `ProgressiveImage` component with blur-up placeholder
- Use native `loading="lazy"` for below-fold images
- Consider very small base64 preview images (~1KB) inline for critical images

### 2. Font Optimization

**Self-host critical font weights:**
- Host only the weights we actually use (Inter: 400, 500; Cormorant: 400, 500)
- Use `font-display: swap` to show text immediately
- Preload the most critical font file

**Subset fonts:**
- Only include Latin characters (reduces file size by ~60%)

### 3. Route-Based Code Splitting

**Lazy load consultation pages:**
- Homepage loads instantly
- Each gate's consultation form loads only when clicked
- Show a lightweight loading state during navigation

```text
Bundle structure:
├── Main chunk (React, router, homepage)
├── Heritage chunk (loaded on demand)
├── Professional chunk (loaded on demand)
├── Creative chunk (loaded on demand)
└── Experiential chunk (loaded on demand)
```

### 4. Animation Strategy for Slow Networks

**Connection-aware animations:**
- Detect slow connections using `navigator.connection`
- Reduce/disable framer-motion animations on slow networks
- Use CSS transitions as lightweight fallback

**Reduced motion preference:**
- Respect `prefers-reduced-motion` media query

### 5. Critical CSS Inlining

**Inline above-the-fold styles:**
- Extract critical CSS for the homepage hero
- Inline in `<head>` for instant styled content
- Load remaining styles asynchronously

### 6. Service Worker for Offline Support

**Cache-first strategy:**
- Cache static assets after first load
- Return cached content instantly on repeat visits
- Update in background when connected

### 7. Image Optimization

**Compress and serve modern formats:**
- Convert gate images to WebP (50-70% smaller)
- Create multiple sizes for responsive `srcset`
- Use small placeholder for slow loads

**Suggested dimensions:**
- Mobile: 400px wide
- Tablet: 800px wide  
- Desktop: 1200px wide

---

## Implementation Priority

| Priority | Task | Impact | Effort |
|----------|------|--------|--------|
| 1 | Route-based code splitting | High | Low |
| 2 | Progressive image loading component | High | Medium |
| 3 | Image optimization (WebP, sizes) | High | Medium |
| 4 | Font self-hosting and subsetting | Medium | Low |
| 5 | Connection-aware animations | Medium | Medium |
| 6 | Service worker caching | Medium | Medium |
| 7 | Critical CSS inlining | Low | High |

---

## Technical Details

### Route Splitting (App.tsx changes)

```text
Before: All routes imported at top level
After: React.lazy() with Suspense wrapper for each consultation route
```

### ProgressiveImage Component

A new component that:
1. Renders a skeleton/blur placeholder immediately
2. Loads the full image in the background
3. Fades in when loaded
4. Handles load failures gracefully

### Network Detection Hook

```text
useNetworkStatus() hook that returns:
- effectiveType: '4g' | '3g' | '2g' | 'slow-2g'
- isOnline: boolean
- saveData: boolean (user preference)
```

### Animation Context

A provider that:
- Checks network speed on mount
- Provides `shouldAnimate` boolean to children
- Components can conditionally apply framer-motion

---

## Files to Create/Modify

**New files:**
- `src/components/ProgressiveImage.tsx` - Lazy loading images with skeleton
- `src/hooks/useNetworkStatus.ts` - Connection detection
- `src/contexts/AnimationContext.tsx` - Animation toggle based on network
- `src/components/PageLoader.tsx` - Lightweight loading state for routes

**Modified files:**
- `src/App.tsx` - Add lazy loading for routes
- `src/components/consultation/GateCard.tsx` - Use ProgressiveImage
- `src/components/consultation/GateSelection.tsx` - Connection-aware behavior
- `src/index.css` - Add font-display: swap, optimize font loading
- `index.html` - Preload critical font, add meta tags for mobile
- `vite.config.ts` - Configure build splitting

---

## Expected Outcomes

| Metric | Before | After |
|--------|--------|-------|
| First Contentful Paint | ~2-3s on slow 3G | <1s |
| Largest Contentful Paint | ~5-6s on slow 3G | ~2-3s |
| JavaScript bundle | Single large chunk | Main + lazy chunks |
| Image loading | All at once | Progressive |
| Repeat visit speed | Same as first | Instant (cached) |

---

## Shall I proceed with this architecture?

The implementation order would be:
1. Route splitting (immediate win, low effort)
2. ProgressiveImage component
3. Image optimization
4. Network-aware animations
5. Service worker (optional, for offline support)
