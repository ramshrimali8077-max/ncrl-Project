
# Plan: Update Hero Section with Reference Lab Image

## Overview
Replace the current hero background image with the high-quality Unsplash lab image from your HTML reference file. The current logo will remain unchanged since no new logo file was provided.

## Changes Required

### 1. Update Hero Section Background Image
**File:** `src/components/HeroSection.tsx`

**Current:** Uses local asset `src/assets/lab-equipment.jpg`
**New:** Use Unsplash URL from reference: `https://images.unsplash.com/photo-1581093450021-4a7360e9a6b5`

Changes:
- Remove the import statement for `labEquipment`
- Replace the `backgroundImage` style with the Unsplash URL
- Add quality and sizing parameters to the URL for optimal loading (`?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80`)

### 2. Code Changes Summary

```text
Before:
  import labEquipment from '@/assets/lab-equipment.jpg';
  ...
  backgroundImage: `url(${labEquipment})`

After:
  const heroImageUrl = 'https://images.unsplash.com/photo-1581093450021-4a7360e9a6b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80';
  ...
  backgroundImage: `url(${heroImageUrl})`
```

## Technical Details

| Aspect | Details |
|--------|---------|
| **Image Source** | Unsplash (professional lab photography) |
| **Image URL** | https://images.unsplash.com/photo-1581093450021-4a7360e9a6b5 |
| **Parameters** | Auto-format, crop fit, 2070px width, 80% quality |
| **Files Modified** | 1 (`src/components/HeroSection.tsx`) |
| **Build Impact** | Reduced bundle size (no local image asset) |

## Visual Result
The hero section will display a professional laboratory research image showing scientific equipment and glassware, matching the aesthetic from your HTML reference. The existing parallax effect, gradient overlay, and all animations will continue to work seamlessly with the new image.

## Logo Status
The current NCRL logo (`src/assets/ncrl-logo.svg`) will remain unchanged. If you have a new logo file to use, you can upload it and I can replace it in a follow-up update.
