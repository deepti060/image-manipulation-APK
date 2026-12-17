import type { FilterCategoryId, FilterPresetId } from '@/types/editor'

export type FilterRecipe = {
  sat?: number
  contrast?: number
  brightness?: number
  gain?: [number, number, number]
  offset?: [number, number, number]
  sepia?: number
  shadowTint?: [number, number, number]
  highlightTint?: [number, number, number]
  toneStrength?: number
  bwWeights?: [number, number, number]
  duotone?: [[number, number, number], [number, number, number]]
  fadeFloor?: number
  vignette?: number
  channelSwap?: 'infrared' | 'cross'
}

export type FilterPresetOption = {
  id: FilterPresetId
  label: string
  category?: FilterCategoryId
  recipe?: FilterRecipe
}

export type FilterCategoryGroup = {
  id: FilterCategoryId
  label: string
  presets: FilterPresetOption[]
}

const RAW_CATEGORIES: Array<{
  id: FilterCategoryId
  label: string
  presets: Array<{ id: string; label: string; recipe: FilterRecipe }>
}> = [
  {
    id: 'scenes',
    label: 'Scenes',
    presets: [
      { id: 'scene-darken', label: 'Darken', recipe: { brightness: -24, contrast: 1.18, sat: 0.92 } },
      { id: 'scene-flash', label: 'Flash', recipe: { brightness: 22, contrast: 1.12, sat: 1.08 } },
      { id: 'scene-portrait', label: 'Portrait', recipe: { sat: 1.06, brightness: 6, gain: [1.04, 1.01, 0.97], contrast: 1.06 } },
      { id: 'scene-sunset', label: 'Sunset', recipe: { sat: 1.24, gain: [1.14, 1.0, 0.84], shadowTint: [20, 4, 24], highlightTint: [40, 18, -14], toneStrength: 0.45 } },
      { id: 'scene-theatre', label: 'Theatre', recipe: { contrast: 1.32, brightness: -12, sat: 0.85, vignette: 0.45 } },
      { id: 'scene-food', label: 'Food', recipe: { sat: 1.28, contrast: 1.15, gain: [1.08, 1.04, 0.94], brightness: 6 } },
      { id: 'scene-sand', label: 'Sand', recipe: { sat: 0.88, gain: [1.1, 1.05, 0.9], offset: [12, 8, 2] } },
      { id: 'scene-backlit', label: 'Backlit', recipe: { brightness: 14, fadeFloor: 14, contrast: 0.92, gain: [1.05, 1.02, 0.96] } },
      { id: 'scene-night', label: 'Night', recipe: { brightness: -18, contrast: 1.25, gain: [0.88, 0.96, 1.16], sat: 0.88 } },
      { id: 'scene-shade', label: 'Shade', recipe: { brightness: 10, gain: [1.06, 1.02, 0.94], contrast: 1.04 } },
      { id: 'scene-cloudy', label: 'Cloudy', recipe: { contrast: 1.12, gain: [0.94, 0.98, 1.08], sat: 0.95 } },
      { id: 'scene-landscape', label: 'Landscape', recipe: { sat: 1.22, contrast: 1.16, gain: [0.96, 1.05, 1.04] } },
      { id: 'scene-fluorescent', label: 'Fluorescent', recipe: { gain: [1.06, 0.96, 1.08], sat: 1.05, contrast: 1.08 } },
    ],
  },
  {
    id: 'classic',
    label: 'Classic',
    presets: [
      { id: 'inkwell', label: 'Inkwell', recipe: { bwWeights: [0.3, 0.59, 0.11], contrast: 1.35 } },
      { id: 'pale-ochre', label: 'Pale Ochre', recipe: { sat: 0.72, gain: [1.06, 1.0, 0.84], offset: [14, 8, -4] } },
      { id: 'walden', label: 'Walden', recipe: { gain: [1.04, 1.06, 0.94], offset: [10, 12, 22] } },
      { id: 'toy', label: 'Toy', recipe: { sat: 1.25, contrast: 1.25, offset: [6, 0, -6] } },
      { id: 'red-wash', label: 'Red Wash', recipe: { sat: 0.55, gain: [1.22, 0.86, 0.84], offset: [22, -6, -8] } },
      { id: 'moonbeam', label: 'Moonbeam', recipe: { sat: 0.8, gain: [0.94, 1.0, 1.12], offset: [10, 12, 24] } },
      { id: 'mini-oven', label: 'Mini-Oven', recipe: { sat: 0.9, gain: [1.08, 1.02, 0.88], fadeFloor: 10, contrast: 1.12 } },
      { id: 'dallas', label: 'Dallas', recipe: { sat: 1.12, contrast: 1.15, gain: [1.05, 1.02, 0.92] } },
      { id: 'cantaloupe', label: 'Cantaloupe', recipe: { gain: [1.12, 1.04, 0.88], offset: [16, 8, -2] } },
    ],
  },
  {
    id: 'retro',
    label: 'Retro',
    presets: [
      { id: 'sepia', label: 'Sepia', recipe: { sepia: 1 } },
      { id: 'kodachrome', label: 'Kodachrome', recipe: { sat: 1.22, contrast: 1.28, offset: [8, 2, -8] } },
      { id: '70s-film', label: '70s Film', recipe: { sat: 0.78, gain: [0.96, 0.94, 0.82], offset: [22, 16, 24] } },
      { id: 'amber-fade', label: 'Amber Fade', recipe: { gain: [0.96, 0.9, 0.76], offset: [26, 16, 18] } },
      { id: 'faded-tape', label: 'Faded Tape', recipe: { sat: 0.7, fadeFloor: 24, gain: [0.94, 0.96, 1.0] } },
      { id: 'retro-gold', label: 'Retro Gold', recipe: { shadowTint: [12, 18, 28], highlightTint: [46, 30, -16], toneStrength: 0.5, contrast: 1.14 } },
    ],
  },
  {
    id: 'warm-winter',
    label: 'Warm Winter',
    presets: [
      { id: 'half-light', label: 'Half-Light', recipe: { brightness: -6, gain: [1.06, 1.01, 0.9], sat: 0.9, contrast: 1.1 } },
      { id: 'greenhouse', label: 'Greenhouse', recipe: { gain: [0.98, 1.08, 0.92], offset: [8, 12, 4], sat: 1.05 } },
      { id: 'incubator', label: 'Incubator', recipe: { gain: [1.12, 1.04, 0.86], offset: [14, 6, -4], contrast: 1.12 } },
      { id: 'illuminated', label: 'Illuminated', recipe: { brightness: 16, gain: [1.08, 1.04, 0.92], fadeFloor: 12 } },
      { id: 'filled', label: 'Filled', recipe: { sat: 1.15, gain: [1.1, 1.03, 0.86], contrast: 1.14 } },
      { id: 'semi-filled', label: 'Semi-Filled', recipe: { sat: 0.94, gain: [1.06, 1.01, 0.92], offset: [10, 6, 4] } },
      { id: 'half-phase', label: 'Half-Phase', recipe: { shadowTint: [18, 10, 4], highlightTint: [28, 18, -8], toneStrength: 0.45, fadeFloor: 10 } },
    ],
  },
  {
    id: 'greyscale',
    label: 'Greyscale',
    presets: [
      { id: 'grayscale', label: 'Grayscale', recipe: { bwWeights: [0.299, 0.587, 0.114] } },
      { id: 'bw', label: 'Black & White', recipe: { bwWeights: [0.299, 0.587, 0.114], contrast: 1.45 } },
      { id: 'noir', label: 'Noir', recipe: { bwWeights: [0.25, 0.62, 0.13], brightness: -8, contrast: 1.8 } },
      { id: 'silver', label: 'Silver', recipe: { bwWeights: [0.299, 0.587, 0.114], contrast: 1.15, offset: [-2, 0, 4], brightness: 10 } },
      { id: 'charcoal', label: 'Charcoal', recipe: { bwWeights: [0.34, 0.56, 0.1], fadeFloor: 12, contrast: 1.08, offset: [3, 1, -2] } },
      { id: 'soft-mono', label: 'Soft Mono', recipe: { bwWeights: [0.299, 0.587, 0.114], fadeFloor: 26 } },
    ],
  },
  {
    id: 'vintage',
    label: 'Vintage',
    presets: [
      { id: 'vintage', label: 'Vintage', recipe: { sepia: 0.55, sat: 0.88, fadeFloor: 18, offset: [8, 4, 10] } },
      { id: 'antique', label: 'Antique', recipe: { sepia: 0.68, gain: [1.06, 1.0, 0.84], offset: [16, 10, -4] } },
      { id: 'aged-film', label: 'Aged Film', recipe: { sat: 0.68, fadeFloor: 18, gain: [0.96, 0.98, 0.88] } },
      { id: 'fade', label: 'Fade', recipe: { sat: 0.82, fadeFloor: 28 } },
      { id: 'rustic', label: 'Rustic', recipe: { sat: 0.78, contrast: 1.22, offset: [12, 4, -8] } },
      { id: 'matte-retro', label: 'Matte Retro', recipe: { sat: 0.85, fadeFloor: 24, offset: [2, 0, 6] } },
    ],
  },
  {
    id: 'filmatic',
    label: 'Filmatic',
    presets: [
      { id: 'f1', label: 'F1', recipe: { shadowTint: [8, 18, 26], highlightTint: [28, 22, 6], toneStrength: 0.45, contrast: 1.14, fadeFloor: 8 } },
      { id: 'f2', label: 'F2', recipe: { sat: 0.9, gain: [0.96, 1.0, 0.86], offset: [18, 16, 10] } },
      { id: 'f3', label: 'F3', recipe: { sat: 0.88, contrast: 1.22, offset: [0, 4, 12] } },
      { id: 'f4', label: 'F4', recipe: { sat: 1.08, gain: [0.92, 0.96, 1.04], offset: [12, 16, 22] } },
      { id: 'f5', label: 'F5', recipe: { sat: 0.76, contrast: 1.28, offset: [6, 4, -2] } },
      { id: 'f6', label: 'F6', recipe: { shadowTint: [18, 12, 24], highlightTint: [32, 24, 18], toneStrength: 0.5, fadeFloor: 12 } },
    ],
  },
  {
    id: 'cinematic',
    label: 'Cinematic',
    presets: [
      { id: 'dramatic', label: 'Dramatic', recipe: { sat: 0.72, contrast: 1.55 } },
      { id: 'cool', label: 'Cool', recipe: { gain: [0.9, 1.0, 1.12], offset: [-6, 4, 16] } },
      { id: 'teal-orange', label: 'Teal & Orange', recipe: { shadowTint: [-18, 22, 34], highlightTint: [38, 16, -24], toneStrength: 0.65, contrast: 1.2 } },
      { id: 'blockbuster', label: 'Blockbuster', recipe: { sat: 0.92, shadowTint: [-14, 16, 30], highlightTint: [30, 18, -14], toneStrength: 0.55, contrast: 1.35 } },
      { id: 'moody-blue', label: 'Moody Blue', recipe: { sat: 0.74, contrast: 1.25, gain: [0.88, 0.95, 1.08], offset: [0, 4, 16] } },
      { id: 'midnight', label: 'Midnight', recipe: { sat: 0.65, contrast: 1.4, gain: [0.8, 0.86, 1.06], offset: [-4, 0, 14] } },
    ],
  },
  {
    id: 'spring',
    label: 'Spring',
    presets: [
      { id: 'fresh', label: 'Fresh', recipe: { sat: 1.18, gain: [1.02, 1.06, 1.04], brightness: 8 } },
      { id: 'bloom', label: 'Bloom', recipe: { sat: 1.15, offset: [16, 12, 18], brightness: 6 } },
      { id: 'crisp', label: 'Crisp', recipe: { sat: 1.14, contrast: 1.25 } },
      { id: 'emerald', label: 'Emerald', recipe: { sat: 1.16, gain: [0.92, 1.1, 0.98], offset: [0, 8, 4] } },
      { id: 'vivid-sky', label: 'Vivid Sky', recipe: { sat: 1.3, contrast: 1.14, offset: [0, 2, 10] } },
      { id: 'sunrise', label: 'Sunrise', recipe: { sat: 1.22, gain: [1.1, 1.05, 0.96], offset: [12, 6, 2] } },
    ],
  },
  {
    id: 'landscape',
    label: 'Landscape',
    presets: [
      { id: 'land-horizon', label: 'Horizon', recipe: { sat: 1.2, contrast: 1.18, gain: [0.96, 1.04, 1.1] } },
      { id: 'land-meadow', label: 'Meadow', recipe: { sat: 1.22, gain: [0.96, 1.1, 0.94], brightness: 6 } },
      { id: 'land-alpine', label: 'Alpine', recipe: { sat: 1.08, contrast: 1.24, gain: [0.94, 1.0, 1.12] } },
      { id: 'land-canyon', label: 'Canyon', recipe: { sat: 1.2, contrast: 1.2, gain: [1.12, 1.0, 0.86] } },
      { id: 'land-oceanic', label: 'Oceanic', recipe: { sat: 1.18, gain: [0.88, 1.06, 1.14], contrast: 1.12 } },
      { id: 'land-golden', label: 'Golden Field', recipe: { sat: 1.16, gain: [1.1, 1.06, 0.84], offset: [10, 6, -4] } },
    ],
  },
  {
    id: 'artistic',
    label: 'Artistic',
    presets: [
      { id: 'art-crisp', label: 'Crisp', recipe: { sat: 1.16, contrast: 1.32 } },
      { id: 'art-oil', label: 'Oil', recipe: { sat: 1.26, contrast: 1.22, shadowTint: [10, 6, 14], highlightTint: [18, 12, -4], toneStrength: 0.35 } },
      { id: 'art-deeper', label: 'Deeper', recipe: { brightness: -14, contrast: 1.4, sat: 1.12, vignette: 0.3 } },
      { id: 'art-watercolor', label: 'Watercolor', recipe: { fadeFloor: 24, sat: 1.18, contrast: 0.9, offset: [12, 12, 16] } },
      { id: 'art-graphik', label: 'Graphik', recipe: { bwWeights: [0.3, 0.59, 0.11], contrast: 1.95 } },
      { id: 'art-flura', label: 'Flura', recipe: { channelSwap: 'cross', sat: 1.1, contrast: 1.18 } },
      { id: 'art-naturalistic', label: 'Naturalistic', recipe: { sat: 1.08, contrast: 1.08, gain: [1.03, 1.02, 0.98] } },
    ],
  },
  {
    id: 'vignette-party',
    label: 'Vignette Party',
    presets: [
      { id: 'vig-soft', label: 'Soft Vignette', recipe: { vignette: 0.45, contrast: 1.06 } },
      { id: 'vig-deep', label: 'Deep Vignette', recipe: { vignette: 0.78, contrast: 1.16 } },
      { id: 'vig-warm', label: 'Warm Edge', recipe: { vignette: 0.55, gain: [1.08, 1.02, 0.9], sat: 1.08 } },
      { id: 'vig-cool', label: 'Cool Edge', recipe: { vignette: 0.55, gain: [0.92, 0.98, 1.1], sat: 0.95 } },
      { id: 'vig-spotlight', label: 'Spotlight', recipe: { vignette: 0.85, brightness: 10, contrast: 1.24 } },
      { id: 'vig-retro', label: 'Retro Ring', recipe: { vignette: 0.65, sepia: 0.35, fadeFloor: 14 } },
    ],
  },
  {
    id: 'portrait',
    label: 'Portrait',
    presets: [
      { id: 'vivid-1', label: 'Vivid1', recipe: { sat: 1.12, brightness: 8, contrast: 1.08, gain: [1.04, 1.01, 0.98] } },
      { id: 'vivid-2', label: 'Vivid2', recipe: { sat: 1.18, brightness: 10, gain: [1.06, 1.02, 0.94], contrast: 1.12 } },
      { id: 'vivid-3', label: 'Vivid3', recipe: { sat: 1.14, brightness: 6, fadeFloor: 10, gain: [1.03, 1.02, 1.04] } },
      { id: 'vivid-4', label: 'Vivid4', recipe: { sat: 1.22, contrast: 1.18, gain: [1.06, 1.0, 0.96] } },
      { id: 'vivid-5', label: 'Vivid5', recipe: { sat: 1.08, brightness: 14, offset: [12, 8, 6], contrast: 1.04 } },
      { id: 'vivid-6', label: 'Vivid6', recipe: { sat: 1.2, contrast: 1.16, shadowTint: [10, 4, 14], highlightTint: [22, 16, 4], toneStrength: 0.35 } },
    ],
  },
  {
    id: 'still-life',
    label: 'Still Life',
    presets: [
      { id: 'still-gallery', label: 'Gallery', recipe: { sat: 0.94, contrast: 1.18, vignette: 0.25 } },
      { id: 'still-porcelain', label: 'Porcelain', recipe: { sat: 0.85, brightness: 12, fadeFloor: 14, gain: [1.0, 1.02, 1.06] } },
      { id: 'still-botanical', label: 'Botanical', recipe: { sat: 1.16, gain: [0.94, 1.08, 0.94], contrast: 1.12 } },
      { id: 'still-tabletop', label: 'Tabletop', recipe: { sat: 1.08, gain: [1.08, 1.02, 0.92], contrast: 1.14 } },
      { id: 'still-velvet', label: 'Velvet', recipe: { sat: 0.88, brightness: -8, contrast: 1.28, fadeFloor: 8 } },
      { id: 'still-stone', label: 'Stone', recipe: { sat: 0.62, contrast: 1.22, gain: [0.96, 0.98, 1.02] } },
    ],
  },
  {
    id: 'oil-painted',
    label: 'Oil Painted',
    presets: [
      { id: 'oil-dimmed', label: 'Dimmed', recipe: { brightness: -18, sat: 0.88, contrast: 1.16, vignette: 0.3 } },
      { id: 'oil-heightened', label: 'Heightened', recipe: { contrast: 1.35, sat: 1.24, brightness: 6 } },
      { id: 'oil-sheened', label: 'Sheened', recipe: { brightness: 12, sat: 1.14, highlightTint: [24, 22, 14], toneStrength: 0.4 } },
      { id: 'oil-well-lit', label: 'Well-Lit', recipe: { brightness: 20, contrast: 1.12, sat: 1.08 } },
      { id: 'oil-clouded', label: 'Clouded', recipe: { fadeFloor: 24, sat: 0.84, gain: [0.96, 0.98, 1.06] } },
      { id: 'oil-sooted', label: 'Sooted', recipe: { brightness: -14, contrast: 1.32, sepia: 0.25, vignette: 0.4 } },
    ],
  },
  {
    id: 'analog',
    label: 'Analog',
    presets: [
      { id: 'analog-35mm', label: '35mm', recipe: { sat: 0.92, fadeFloor: 14, contrast: 1.14, gain: [1.04, 1.02, 0.94] } },
      { id: 'analog-portra', label: 'Portra', recipe: { sat: 0.96, brightness: 8, gain: [1.05, 1.02, 0.96], fadeFloor: 10 } },
      { id: 'analog-cinestill', label: 'CineStill', recipe: { shadowTint: [-12, 16, 28], highlightTint: [34, 12, -10], toneStrength: 0.5, contrast: 1.18 } },
      { id: 'analog-ektar', label: 'Ektar', recipe: { sat: 1.26, contrast: 1.22, gain: [1.06, 1.0, 0.94] } },
      { id: 'analog-agfa', label: 'Agfa', recipe: { sat: 0.84, gain: [1.02, 1.04, 0.92], fadeFloor: 16 } },
      { id: 'analog-fuji', label: 'Fuji', recipe: { sat: 1.08, gain: [0.96, 1.06, 1.02], contrast: 1.12 } },
    ],
  },
  {
    id: 'bw-cat',
    label: 'B&W',
    presets: [
      { id: 'bw-classic', label: 'Classic', recipe: { bwWeights: [0.3, 0.59, 0.11], contrast: 1.18 } },
      { id: 'bw-high', label: 'High Contrast', recipe: { bwWeights: [0.3, 0.59, 0.11], contrast: 1.65 } },
      { id: 'bw-street', label: 'Street', recipe: { bwWeights: [0.24, 0.64, 0.12], contrast: 1.48, vignette: 0.3 } },
      { id: 'bw-soft', label: 'Soft Film', recipe: { bwWeights: [0.33, 0.5, 0.17], fadeFloor: 20, contrast: 1.06 } },
      { id: 'bw-news', label: 'Newsprint', recipe: { bwWeights: [0.33, 0.34, 0.33], contrast: 1.75 } },
      { id: 'bw-dramatic', label: 'Dramatic B&W', recipe: { bwWeights: [0.22, 0.65, 0.13], brightness: -8, contrast: 1.85 } },
    ],
  },
  {
    id: 'refreshing',
    label: 'Refreshing',
    presets: [
      { id: 'ref-mint', label: 'Mint', recipe: { sat: 1.1, gain: [0.92, 1.1, 1.04], brightness: 8 } },
      { id: 'ref-aqua', label: 'Aqua', recipe: { sat: 1.14, gain: [0.88, 1.06, 1.14], brightness: 6 } },
      { id: 'ref-breeze', label: 'Breeze', recipe: { sat: 1.05, brightness: 12, gain: [0.96, 1.02, 1.08] } },
      { id: 'ref-glacier', label: 'Glacier', recipe: { sat: 0.92, contrast: 1.15, gain: [0.9, 1.02, 1.18] } },
      { id: 'ref-dew', label: 'Dew', recipe: { sat: 1.16, fadeFloor: 10, gain: [0.96, 1.06, 1.04] } },
      { id: 'ref-ice', label: 'Ice', recipe: { sat: 0.82, brightness: 14, gain: [0.92, 1.02, 1.16] } },
    ],
  },
  {
    id: 'sunned-up',
    label: 'Sunned Up',
    presets: [
      { id: 'sun-sunlit', label: 'Sunlit', recipe: { brightness: 14, sat: 1.16, gain: [1.1, 1.04, 0.88] } },
      { id: 'sun-kissed', label: 'Sunkissed', recipe: { sat: 1.2, gain: [1.12, 1.02, 0.86], offset: [12, 6, -4] } },
      { id: 'sun-amber', label: 'Amber Ray', recipe: { gain: [1.14, 1.04, 0.82], shadowTint: [16, 8, 0], highlightTint: [34, 20, -10], toneStrength: 0.45 } },
      { id: 'sun-solstice', label: 'Solstice', recipe: { sat: 1.24, contrast: 1.18, gain: [1.1, 1.02, 0.84] } },
      { id: 'sun-tropics', label: 'Tropics', recipe: { sat: 1.32, gain: [1.08, 1.06, 0.9], brightness: 6 } },
      { id: 'sun-dune', label: 'Dune', recipe: { sat: 0.94, gain: [1.12, 1.04, 0.86], fadeFloor: 12 } },
    ],
  },
  {
    id: 'returned',
    label: 'Returned',
    presets: [
      { id: 'ret-nostalgia', label: 'Nostalgia', recipe: { sepia: 0.42, fadeFloor: 18, sat: 0.88 } },
      { id: 'ret-memory', label: 'Memory', recipe: { sat: 0.76, fadeFloor: 24, gain: [1.04, 1.0, 0.94] } },
      { id: 'ret-rewind', label: 'Rewind', recipe: { shadowTint: [14, 18, 28], highlightTint: [26, 20, 8], toneStrength: 0.45, fadeFloor: 14 } },
      { id: 'ret-polar', label: 'Polar', recipe: { sat: 0.84, gain: [0.96, 1.02, 1.06], fadeFloor: 16 } },
      { id: 'ret-archive', label: 'Archive', recipe: { sepia: 0.58, contrast: 1.14, fadeFloor: 14 } },
      { id: 'ret-postcard', label: 'Postcard', recipe: { sat: 1.1, gain: [1.08, 1.04, 0.9], fadeFloor: 12 } },
    ],
  },
  {
    id: 'christmas',
    label: 'Christmas',
    presets: [
      { id: 'xmas-evergreen', label: 'Evergreen', recipe: { sat: 1.14, gain: [0.92, 1.1, 0.94], contrast: 1.15 } },
      { id: 'xmas-holly', label: 'Holly', recipe: { sat: 1.22, gain: [1.1, 1.02, 0.9], contrast: 1.18 } },
      { id: 'xmas-candy', label: 'Candy', recipe: { sat: 1.24, brightness: 10, gain: [1.1, 0.98, 1.02] } },
      { id: 'xmas-fireplace', label: 'Fireplace', recipe: { gain: [1.14, 1.02, 0.82], contrast: 1.16, vignette: 0.35 } },
      { id: 'xmas-snowfall', label: 'Snowfall', recipe: { brightness: 16, sat: 0.88, gain: [0.96, 1.0, 1.12] } },
      { id: 'xmas-starlight', label: 'Starlight', recipe: { contrast: 1.24, sat: 1.12, shadowTint: [10, 14, 28], highlightTint: [34, 28, 8], toneStrength: 0.45 } },
    ],
  },
  {
    id: 'lomo-cat',
    label: 'Lomo',
    presets: [
      { id: 'lomo', label: 'Lomo Classic', recipe: { sat: 1.32, contrast: 1.42, vignette: 0.55 } },
      { id: 'lomo-cross', label: 'Cross Lomo', recipe: { channelSwap: 'cross', sat: 1.24, contrast: 1.32, vignette: 0.5 } },
      { id: 'lomo-redscale', label: 'Redscale', recipe: { gain: [1.3, 0.82, 0.58], contrast: 1.28, vignette: 0.5 } },
      { id: 'lomo-tunnel', label: 'Tunnel', recipe: { sat: 1.18, contrast: 1.35, vignette: 0.82 } },
      { id: 'lomo-diana', label: 'Diana', recipe: { sat: 1.12, gain: [0.94, 1.04, 1.1], fadeFloor: 14, vignette: 0.6 } },
      { id: 'lomo-holga', label: 'Holga', recipe: { bwWeights: [0.3, 0.59, 0.11], contrast: 1.5, vignette: 0.7 } },
    ],
  },
  {
    id: 'mono',
    label: 'Mono',
    presets: [
      { id: 'mono-warm', label: 'Warm Mono', recipe: { duotone: [[34, 24, 18], [248, 240, 228]] } },
      { id: 'mono-cool', label: 'Cool Mono', recipe: { duotone: [[20, 28, 42], [234, 242, 252]] } },
      { id: 'mono-selenium', label: 'Selenium', recipe: { duotone: [[32, 22, 36], [244, 240, 244]] } },
      { id: 'mono-platinum', label: 'Platinum', recipe: { duotone: [[36, 36, 34], [246, 245, 240]] } },
      { id: 'mono-graphite', label: 'Graphite', recipe: { duotone: [[28, 30, 34], [228, 232, 236]] } },
      { id: 'duotone-indigo', label: 'Indigo Mono', recipe: { duotone: [[30, 27, 75], [238, 224, 255]] } },
    ],
  },
  {
    id: 'serenity',
    label: 'Serenity',
    presets: [
      { id: 'ser-calm', label: 'Calm', recipe: { sat: 0.84, brightness: 8, fadeFloor: 16, gain: [0.96, 1.0, 1.06] } },
      { id: 'ser-mist', label: 'Mist', recipe: { sat: 0.78, fadeFloor: 28, gain: [0.95, 1.0, 1.08] } },
      { id: 'ser-dawn', label: 'Dawn', recipe: { sat: 0.94, offset: [14, 10, 18], brightness: 6 } },
      { id: 'ser-quiet', label: 'Quiet', recipe: { sat: 0.76, contrast: 0.94, fadeFloor: 18 } },
      { id: 'ser-pastel', label: 'Pastel', recipe: { sat: 0.88, brightness: 14, fadeFloor: 22, offset: [10, 8, 14] } },
      { id: 'ser-zen', label: 'Zen', recipe: { sat: 0.82, gain: [0.94, 1.04, 1.02], fadeFloor: 14 } },
    ],
  },
]

// Preserve legacy aliases so any saved state resolves cleanly
const LEGACY_RECIPES: Record<string, FilterRecipe> = {
  'high-key': { sat: 0.72, fadeFloor: 38 },
  'low-key': { sat: 0.78, brightness: -18, contrast: 1.5 },
  'cross-process': { channelSwap: 'cross', sat: 1.15, contrast: 1.25 },
  infrared: { channelSwap: 'infrared', contrast: 1.28 },
  'golden-hour': { sat: 1.18, gain: [1.12, 1.03, 0.82], offset: [18, 8, -8] },
  honey: { gain: [1.1, 1.05, 0.82], offset: [14, 10, -4] },
  sunset: { shadowTint: [24, 6, 22], highlightTint: [44, 18, -14], toneStrength: 0.55 },
  toasted: { sat: 0.88, contrast: 1.2, offset: [12, 4, -10] },
  'soft-peach': { sat: 0.9, gain: [1.04, 0.98, 0.92], offset: [22, 14, 12] },
  warm: { gain: [1.08, 1.02, 0.88], offset: [14, 4, -8] },
}

export const FILTER_CATEGORIES: FilterCategoryGroup[] = RAW_CATEGORIES.map((cat) => ({
  id: cat.id,
  label: cat.label,
  presets: cat.presets.map((p) => ({
    id: p.id,
    label: p.label,
    category: cat.id,
    recipe: p.recipe,
  })),
}))

export const FILTER_PRESETS: FilterPresetOption[] = [
  { id: 'none', label: 'Original' },
  ...FILTER_CATEGORIES.flatMap((cat) => cat.presets),
]

const RECIPE_MAP: Record<string, FilterRecipe> = {
  ...LEGACY_RECIPES,
  ...Object.fromEntries(
    FILTER_CATEGORIES.flatMap((c) => c.presets.map((p) => [p.id, p.recipe ?? {}])),
  ),
}

export function getFilterRecipe(preset: FilterPresetId): FilterRecipe | null {
  if (preset === 'none') return null
  return RECIPE_MAP[preset] ?? null
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v
}

function sCurve(v: number, strength: number): number {
  if (strength === 1) return clampByte(v)
  const n = Math.max(0, Math.min(1, v / 255))
  const curved =
    n < 0.5 ? 0.5 * Math.pow(2 * n, strength) : 1 - 0.5 * Math.pow(2 * (1 - n), strength)
  return clampByte(curved * 255)
}

export function applyFilterToRgb(
  r: number,
  g: number,
  b: number,
  preset: FilterPresetId,
  intensity: number,
  vignetteFactor = 1,
): [number, number, number] {
  const recipe = getFilterRecipe(preset)
  if (!recipe || intensity <= 0) {
    return [r, g, b]
  }

  let fr = r
  let fg = g
  let fb = b

  if (recipe.channelSwap === 'cross') {
    fr = sCurve(r, 1.28) + 6
    fg = sCurve(g, 1.16) + 10
    fb = b * 0.84 + 26
  } else if (recipe.channelSwap === 'infrared') {
    const lum = 0.299 * r + 0.587 * g + 0.114 * b
    fr = g * 0.75 + lum * 0.45
    fg = r * 0.45 + b * 0.45
    fb = b * 0.65 + lum * 0.3
  }

  if (recipe.sepia && recipe.sepia > 0) {
    const sr = 0.393 * fr + 0.769 * fg + 0.189 * fb
    const sg = 0.349 * fr + 0.686 * fg + 0.168 * fb
    const sb = 0.272 * fr + 0.534 * fg + 0.131 * fb
    const s = recipe.sepia
    fr = fr + (sr - fr) * s
    fg = fg + (sg - fg) * s
    fb = fb + (sb - fb) * s
  }

  if (recipe.bwWeights) {
    const [wr, wg, wb] = recipe.bwWeights
    const lum = wr * fr + wg * fg + wb * fb
    fr = lum
    fg = lum
    fb = lum
  } else if (recipe.duotone) {
    const lum = (0.299 * fr + 0.587 * fg + 0.114 * fb) / 255
    const tDuo = sCurve(lum * 255, 1.22) / 255
    const [dark, light] = recipe.duotone
    fr = dark[0] + tDuo * (light[0] - dark[0])
    fg = dark[1] + tDuo * (light[1] - dark[1])
    fb = dark[2] + tDuo * (light[2] - dark[2])
  } else if (recipe.sat !== undefined && recipe.sat !== 1) {
    const lum = 0.299 * fr + 0.587 * fg + 0.114 * fb
    fr = lum + (fr - lum) * recipe.sat
    fg = lum + (fg - lum) * recipe.sat
    fb = lum + (fb - lum) * recipe.sat
  }

  if (recipe.brightness) {
    fr += recipe.brightness
    fg += recipe.brightness
    fb += recipe.brightness
  }

  if (recipe.gain) {
    fr *= recipe.gain[0]
    fg *= recipe.gain[1]
    fb *= recipe.gain[2]
  }

  if (recipe.offset) {
    fr += recipe.offset[0]
    fg += recipe.offset[1]
    fb += recipe.offset[2]
  }

  if (recipe.shadowTint || recipe.highlightTint) {
    const lum = Math.max(0, Math.min(1, (0.299 * fr + 0.587 * fg + 0.114 * fb) / 255))
    const str = recipe.toneStrength ?? 0.35
    const sW = (1 - lum) * str
    const hW = lum * str
    const st = recipe.shadowTint ?? [0, 0, 0]
    const ht = recipe.highlightTint ?? [0, 0, 0]
    fr += st[0] * sW + ht[0] * hW
    fg += st[1] * sW + ht[1] * hW
    fb += st[2] * sW + ht[2] * hW
  }

  if (recipe.contrast && recipe.contrast !== 1) {
    fr = sCurve(fr, recipe.contrast)
    fg = sCurve(fg, recipe.contrast)
    fb = sCurve(fb, recipe.contrast)
  }

  if (recipe.fadeFloor && recipe.fadeFloor > 0) {
    const scale = 1 - recipe.fadeFloor / 255
    fr = fr * scale + recipe.fadeFloor
    fg = fg * scale + recipe.fadeFloor
    fb = fb * scale + recipe.fadeFloor
  }

  if (recipe.vignette && vignetteFactor < 1) {
    fr *= vignetteFactor
    fg *= vignetteFactor
    fb *= vignetteFactor
  }

  const t = Math.max(0, Math.min(1, intensity / 100))
  return [
    clampByte(r + (clampByte(fr) - r) * t),
    clampByte(g + (clampByte(fg) - g) * t),
    clampByte(b + (clampByte(fb) - b) * t),
  ]
}

export function getVignetteMultiplier(
  x: number,
  y: number,
  width: number,
  height: number,
  strength: number,
): number {
  if (strength <= 0) return 1
  const nx = (x / Math.max(1, width - 1)) * 2 - 1
  const ny = (y / Math.max(1, height - 1)) * 2 - 1
  const distSq = nx * nx + ny * ny
  const falloff = Math.max(0, (distSq - 0.35) / 1.65)
  return Math.max(0.15, 1 - falloff * strength)
}
