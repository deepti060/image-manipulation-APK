import type { FrameCategoryId, FrameSettings, FrameStyleId } from '@/types/editor'

export type FrameGroupSection = 'Classic' | 'Stylish'

export type SvgFrameConfig = {
  mode: 'cutout' | 'overlay'
  windowInset: number
  sliceInset?: number
  sliceMode?: 'tile' | 'stretch'
  photoInsetRatio?: number
  rx?: number
  stripHex?: string
  patchScallopEyelet?: boolean
  tintMode?: 'solid' | 'hsl'
}

export type FrameOption = {
  id: FrameStyleId
  label: string
  category: FrameCategoryId
  defaultColor?: string
  accentColor?: string
  svgPath?: string
  svgConfig?: SvgFrameConfig
  previewKind:
    | 'solid'
    | 'rounded'
    | 'oval'
    | 'dashed'
    | 'double'
    | 'corners'
    | 'ornate'
    | 'shadow'
    | 'polaroid'
    | 'film'
    | 'wood'
    | 'bevel'
    | 'scallop'
    | 'dots'
    | 'hearts'
    | 'checker'
    | 'gradient'
    | 'stripe'
}

export type FrameCategoryGroup = {
  id: FrameCategoryId
  label: string
  section: FrameGroupSection
  options: FrameOption[]
}

export const FRAME_CATEGORIES: FrameCategoryGroup[] = [
  // Classic
  {
    id: 'simple',
    label: 'Simple',
    section: 'Classic',
    options: [
      { id: 'simple-thin', label: 'Thin Mat', category: 'simple', defaultColor: '#ffffff', previewKind: 'solid' },
      { id: 'solid', label: 'Classic Mat', category: 'simple', defaultColor: '#ffffff', previewKind: 'solid' },
      { id: 'simple-wide', label: 'Wide Gallery', category: 'simple', defaultColor: '#f8fafc', previewKind: 'solid' },
      { id: 'rounded-mat', label: 'Rounded', category: 'simple', defaultColor: '#ffffff', previewKind: 'rounded' },
      { id: 'simple-inset', label: 'Inset Line', category: 'simple', defaultColor: '#f1f5f9', previewKind: 'double' },
      { id: 'simple-oval', label: 'Oval Mat', category: 'simple', defaultColor: '#ffffff', previewKind: 'oval' },
    ],
  },
  {
    id: 'borders',
    label: 'Borders',
    section: 'Classic',
    options: [
      {
        id: 'svg-borders-art-deco',
        label: 'Art Deco',
        category: 'borders',
        defaultColor: '#ffffff',
        svgPath: '/borders/art-deco-corner.svg',
        svgConfig: {
          mode: 'overlay',
          windowInset: 0.1,
          sliceInset: 0.33,
          sliceMode: 'stretch',
          photoInsetRatio: 0,
          stripHex: '#323438',
          tintMode: 'solid',
        },
        previewKind: 'ornate',
      },
      {
        id: 'svg-borders-crop-mark',
        label: 'Crop Mark',
        category: 'borders',
        defaultColor: '#ebecef',
        svgPath: '/borders/crop-mark-frame.svg',
        svgConfig: {
          mode: 'overlay',
          windowInset: 0.1,
          sliceInset: 0.12,
          sliceMode: 'stretch',
          photoInsetRatio: 0,
          stripHex: '#323438',
          tintMode: 'solid',
        },
        previewKind: 'corners',
      },
      { id: 'corners', label: 'Corners', category: 'borders', defaultColor: '#ffffff', previewKind: 'corners' },
      { id: 'borders-solid', label: 'Clean Border', category: 'borders', defaultColor: '#0f172a', previewKind: 'solid' },
      { id: 'dashed', label: 'Dashed', category: 'borders', defaultColor: '#0f172a', previewKind: 'dashed' },
      { id: 'double', label: 'Double', category: 'borders', defaultColor: '#1e293b', previewKind: 'double' },
      { id: 'ornate', label: 'Classic', category: 'borders', defaultColor: '#1e293b', previewKind: 'ornate' },
      { id: 'borders-stitched', label: 'Stitched', category: 'borders', defaultColor: '#f8fafc', previewKind: 'dashed' },
    ],
  },
  {
    id: 'shadow',
    label: 'Shadow',
    section: 'Classic',
    options: [
      { id: 'shadow', label: 'Soft Drop', category: 'shadow', defaultColor: '#ffffff', accentColor: '#000000', previewKind: 'shadow' },
      { id: 'shadow-deep', label: 'Deep Float', category: 'shadow', defaultColor: '#e2e8f0', previewKind: 'shadow' },
      { id: 'shadow-dark', label: 'Dark Mat', category: 'shadow', defaultColor: '#1e293b', previewKind: 'shadow' },
      { id: 'shadow-offset', label: 'Offset Card', category: 'shadow', defaultColor: '#ffffff', previewKind: 'shadow' },
      { id: 'shadow-rounded', label: 'Rounded Float', category: 'shadow', defaultColor: '#f1f5f9', previewKind: 'rounded' },
      { id: 'shadow-warm', label: 'Warm Glow', category: 'shadow', defaultColor: '#fef3c7', previewKind: 'shadow' },
    ],
  },
  {
    id: 'polaroid',
    label: 'Polaroid',
    section: 'Classic',
    options: [
      { id: 'polaroid', label: 'Classic', category: 'polaroid', defaultColor: '#ffffff', accentColor: '#d1d5db', previewKind: 'polaroid' },
      { id: 'polaroid-cream', label: 'Vintage Cream', category: 'polaroid', defaultColor: '#fef3c7', accentColor: '#e5d3a7', previewKind: 'polaroid' },
      { id: 'polaroid-dark', label: 'Black Instant', category: 'polaroid', defaultColor: '#18181b', accentColor: '#3f3f46', previewKind: 'polaroid' },
      { id: 'polaroid-wide', label: 'Wide Film', category: 'polaroid', defaultColor: '#f8fafc', accentColor: '#cbd5e1', previewKind: 'polaroid' },
      { id: 'polaroid-blush', label: 'Blush', category: 'polaroid', defaultColor: '#fce7f3', accentColor: '#fbcfe8', previewKind: 'polaroid' },
      { id: 'polaroid-mint', label: 'Mint', category: 'polaroid', defaultColor: '#22c55e', accentColor: '#d1d5db', previewKind: 'polaroid' },
    ],
  },
  {
    id: 'film-edge',
    label: 'Film Edge',
    section: 'Classic',
    options: [
      {
        id: 'svg-film-120',
        label: '120 Film Strip',
        category: 'film-edge',
        defaultColor: '#0a0a0c',
        svgPath: '/film-edge/film-strip-120.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.102, sliceMode: 'tile' },
        previewKind: 'film',
      },
      { id: 'film', label: '35mm Strip', category: 'film-edge', defaultColor: '#f8fafc', previewKind: 'film' },
      { id: 'film-vertical', label: 'Vertical Reel', category: 'film-edge', defaultColor: '#e2e8f0', previewKind: 'film' },
      { id: 'film-vintage', label: 'Amber Negative', category: 'film-edge', defaultColor: '#fde68a', previewKind: 'film' },
      { id: 'film-cinema', label: 'Cinema Matte', category: 'film-edge', defaultColor: '#94a3b8', previewKind: 'film' },
      { id: 'film-contact', label: 'Contact Sheet', category: 'film-edge', defaultColor: '#cbd5e1', previewKind: 'film' },
      { id: 'film-darkroom', label: 'Darkroom', category: 'film-edge', defaultColor: '#475569', previewKind: 'film' },
    ],
  },
  {
    id: 'wooden',
    label: 'Wooden',
    section: 'Classic',
    options: [
      {
        id: 'svg-wood-natural-oak',
        label: 'Natural Oak',
        category: 'wooden',
        defaultColor: '#ba845a',
        svgPath: '/wooden/natural-oak.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.058, sliceMode: 'stretch' },
        previewKind: 'wood',
      },
      {
        id: 'svg-wood-rustic-walnut',
        label: 'Rustic Walnut',
        category: 'wooden',
        defaultColor: '#7d5836',
        svgPath: '/wooden/rustic-walnut.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.086, sliceMode: 'stretch' },
        previewKind: 'wood',
      },
      {
        id: 'svg-wood-cherry',
        label: 'Cherry Wood',
        category: 'wooden',
        defaultColor: '#b84b27',
        svgPath: '/wooden/cherry-wood.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.13, sliceMode: 'stretch' },
        previewKind: 'wood',
      },
      {
        id: 'svg-wood-champagne',
        label: 'Champagne Gold',
        category: 'wooden',
        defaultColor: '#d98b45',
        svgPath: '/wooden/champagne-gold.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.116, sliceMode: 'tile' },
        previewKind: 'wood',
      },
      {
        id: 'svg-wood-gilded',
        label: 'Gilded Rope',
        category: 'wooden',
        defaultColor: '#9e7324',
        svgPath: '/wooden/gilded-rope.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.096, sliceMode: 'tile' },
        previewKind: 'wood',
      },
      {
        id: 'svg-wood-ornate',
        label: 'Ornate Bronze',
        category: 'wooden',
        defaultColor: '#8c4822',
        svgPath: '/wooden/ornate-bronze.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.13, sliceInset: 0.2, sliceMode: 'tile' },
        previewKind: 'wood',
      },
      { id: 'wood-oak', label: 'Oak Grain', category: 'wooden', defaultColor: '#b47d49', accentColor: '#7c4d24', previewKind: 'wood' },
      { id: 'wood-walnut', label: 'Dark Walnut', category: 'wooden', defaultColor: '#5c3a21', accentColor: '#362011', previewKind: 'wood' },
      { id: 'wood-cedar', label: 'Warm Cedar', category: 'wooden', defaultColor: '#a14f2b', accentColor: '#692d14', previewKind: 'wood' },
      { id: 'wood-whitewash', label: 'Whitewash', category: 'wooden', defaultColor: '#d6cbb8', accentColor: '#a69882', previewKind: 'wood' },
      { id: 'wood-mahogany', label: 'Mahogany', category: 'wooden', defaultColor: '#722f24', accentColor: '#431610', previewKind: 'wood' },
      { id: 'wood-bamboo', label: 'Bamboo', category: 'wooden', defaultColor: '#c9a65b', accentColor: '#967633', previewKind: 'wood' },
    ],
  },

  // Stylish
  {
    id: 'scenes',
    label: 'Scenes',
    section: 'Stylish',
    options: [
      { id: 'scene-museum', label: 'Museum Wall', category: 'scenes', defaultColor: '#e2e8f0', previewKind: 'bevel' },
      { id: 'scene-sunlit', label: 'Sunlit Mat', category: 'scenes', defaultColor: '#fef3c7', previewKind: 'shadow' },
      { id: 'scene-studio', label: 'Dark Studio', category: 'scenes', defaultColor: '#0f172a', previewKind: 'shadow' },
      { id: 'scene-linen', label: 'Warm Linen', category: 'scenes', defaultColor: '#f5f0e6', previewKind: 'double' },
      { id: 'scene-gallery', label: 'Gallery Crisp', category: 'scenes', defaultColor: '#ffffff', previewKind: 'bevel' },
      { id: 'scene-twilight', label: 'Twilight', category: 'scenes', defaultColor: '#1e1b4b', previewKind: 'bevel' },
    ],
  },
  {
    id: 'classy',
    label: 'Classy',
    section: 'Stylish',
    options: [
      {
        id: 'svg-classy-beveled-gallery',
        label: 'Beveled Gallery',
        category: 'classy',
        defaultColor: '#e6ecf0',
        svgPath: '/classy/beveled-gallery.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.195, sliceMode: 'stretch' },
        previewKind: 'bevel',
      },
      {
        id: 'svg-classy-classic-wood',
        label: 'Classic Wood',
        category: 'classy',
        defaultColor: '#7b431e',
        svgPath: '/classy/classic-wood-frame.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.115, sliceMode: 'tile' },
        previewKind: 'wood',
      },
      {
        id: 'svg-classy-glass-overlay',
        label: 'Glass Overlay',
        category: 'classy',
        defaultColor: '#e4effa',
        svgPath: '/classy/glass-overlay.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.1475, sliceMode: 'stretch' },
        previewKind: 'bevel',
      },
      {
        id: 'svg-classy-polaroid-parchment',
        label: 'Parchment Mat',
        category: 'classy',
        defaultColor: '#e2ccb0',
        svgPath: '/classy/polaroid-parchment.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.195, sliceMode: 'stretch' },
        previewKind: 'polaroid',
      },
      {
        id: 'svg-classy-vintage-corner',
        label: 'Vintage Corner',
        category: 'classy',
        defaultColor: '#e5d1b8',
        svgPath: '/classy/vintage-corner-mount.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.23, sliceInset: 0.435, sliceMode: 'stretch' },
        previewKind: 'corners',
      },
      { id: 'classy-gold', label: 'Gold Foil', category: 'classy', defaultColor: '#1c1917', accentColor: '#d4af37', previewKind: 'bevel' },
      { id: 'classy-champagne', label: 'Champagne', category: 'classy', defaultColor: '#f5ebd6', accentColor: '#b08d57', previewKind: 'double' },
      { id: 'classy-deco', label: 'Art Deco', category: 'classy', defaultColor: '#0f172a', accentColor: '#eab308', previewKind: 'ornate' },
      { id: 'classy-silver', label: 'Silver Bevel', category: 'classy', defaultColor: '#334155', accentColor: '#cbd5e1', previewKind: 'bevel' },
      { id: 'classy-bronze', label: 'Bronze', category: 'classy', defaultColor: '#292524', accentColor: '#cd7f32', previewKind: 'double' },
      { id: 'classy-ivory', label: 'Ivory Luxe', category: 'classy', defaultColor: '#fffbeb', accentColor: '#b45309', previewKind: 'ornate' },
    ],
  },
  {
    id: 'cute',
    label: 'Cute',
    section: 'Stylish',
    options: [
      {
        id: 'svg-cute-pink-polka',
        label: 'Pink Polka',
        category: 'cute',
        defaultColor: '#e3324d',
        svgPath: '/cute/pink-polka.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.23, sliceInset: 0.27, rx: 0.04, sliceMode: 'tile' },
        previewKind: 'dots',
      },
      {
        id: 'svg-cute-crimson-heart',
        label: 'Crimson Heart',
        category: 'cute',
        defaultColor: '#d51326',
        svgPath: '/cute/crimson-heart.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.224, sliceInset: 0.24, sliceMode: 'tile' },
        previewKind: 'hearts',
      },
      {
        id: 'svg-cute-rose-petal',
        label: 'Rose Petal',
        category: 'cute',
        defaultColor: '#e08fa8',
        svgPath: '/cute/rose-petal.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.154, sliceInset: 0.19, rx: 0.036, sliceMode: 'tile' },
        previewKind: 'scallop',
      },
      {
        id: 'svg-cute-lace-doily',
        label: 'Lace Doily',
        category: 'cute',
        defaultColor: '#593e2b',
        svgPath: '/cute/lace-doily.svg',
        svgConfig: { mode: 'cutout', windowInset: 55 / 400, sliceMode: 'tile' },
        previewKind: 'scallop',
      },
      {
        id: 'svg-cute-coral-lace',
        label: 'Coral Lace',
        category: 'cute',
        defaultColor: '#e37c7c',
        svgPath: '/cute/coral-lace.svg',
        svgConfig: {
          mode: 'overlay',
          windowInset: 0.134,
          sliceInset: 0.145,
          photoInsetRatio: 0.09 / 0.134,
          sliceMode: 'tile',
          stripHex: '#323438',
        },
        previewKind: 'scallop',
      },
      {
        id: 'svg-cute-berry-blossom',
        label: 'Berry Blossom',
        category: 'cute',
        defaultColor: '#c96494',
        svgPath: '/cute/berry-blossom.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.244, sliceInset: 0.3, rx: 0.054, sliceMode: 'tile' },
        previewKind: 'scallop',
      },
      {
        id: 'svg-cute-scallop-eyelet',
        label: 'Scallop Eyelet',
        category: 'cute',
        defaultColor: '#f2ece6',
        svgPath: '/cute/scallop-eyelet.svg',
        svgConfig: {
          mode: 'overlay',
          windowInset: 0.18,
          sliceInset: 0.375,
          photoInsetRatio: 0.12 / 0.18,
          sliceMode: 'tile',
          patchScallopEyelet: true,
        },
        previewKind: 'scallop',
      },
      {
        id: 'svg-cute-folk-stitch',
        label: 'Folk Stitch',
        category: 'cute',
        defaultColor: '#df2e28',
        svgPath: '/cute/folk-cross-stitch.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.16, sliceMode: 'tile' },
        previewKind: 'dashed',
      },
      { id: 'cute-lace', label: 'Lace Edge', category: 'cute', defaultColor: '#ffffff', accentColor: '#fda4af', previewKind: 'scallop' },
      { id: 'cute-polka-pink', label: 'Polka Pink', category: 'cute', defaultColor: '#ec4899', accentColor: '#ffffff', previewKind: 'dots' },
      { id: 'cute-dots-rose', label: 'Rose Dots', category: 'cute', defaultColor: '#f43f5e', accentColor: '#ffe4e6', previewKind: 'dots' },
      { id: 'cute-cloud', label: 'Wavy Cloud', category: 'cute', defaultColor: '#ffffff', accentColor: '#f43f5e', previewKind: 'scallop' },
      { id: 'cute-pastel', label: 'Pastel Candy', category: 'cute', defaultColor: '#fbcfe8', accentColor: '#ffffff', previewKind: 'dots' },
      { id: 'cute-lavender', label: 'Lavender Lace', category: 'cute', defaultColor: '#ddd6fe', accentColor: '#7c3aed', previewKind: 'scallop' },
      { id: 'cute-hearts', label: 'Sweet Hearts', category: 'cute', defaultColor: '#fb7185', accentColor: '#ffffff', previewKind: 'hearts' },
      { id: 'cute-scallop-mint', label: 'Mint Scallop', category: 'cute', defaultColor: '#a7f3d0', accentColor: '#059669', previewKind: 'scallop' },
    ],
  },
  {
    id: 'funky',
    label: 'Funky',
    section: 'Stylish',
    options: [
      {
        id: 'svg-funky-mocha-mint',
        label: 'Mocha Mint',
        category: 'funky',
        defaultColor: '#81634e',
        svgPath: '/funky/mocha-mint.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.102, sliceMode: 'tile' },
        previewKind: 'stripe',
      },
      {
        id: 'svg-funky-geometric-tile',
        label: 'Geometric Tile',
        category: 'funky',
        defaultColor: '#a34b2d',
        svgPath: '/funky/geometric_til.svg',
        svgConfig: { mode: 'cutout', windowInset: 30 / 196, sliceMode: 'tile' },
        previewKind: 'checker',
      },
      {
        id: 'svg-funky-chevron',
        label: 'Chevron',
        category: 'funky',
        defaultColor: '#91c4e5',
        svgPath: '/funky/chevron-decorative.svg',
        svgConfig: { mode: 'cutout', windowInset: 32 / 196, sliceMode: 'tile' },
        previewKind: 'stripe',
      },
      {
        id: 'svg-funky-retro-striped',
        label: 'Retro Striped',
        category: 'funky',
        defaultColor: '#c85a53',
        svgPath: '/funky/retro-striped.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.1, sliceMode: 'tile' },
        previewKind: 'stripe',
      },
      {
        id: 'svg-funky-red-race',
        label: 'Geometric Race',
        category: 'funky',
        defaultColor: '#c62b22',
        svgPath: '/funky/red-geometric-race.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.182, sliceMode: 'tile' },
        previewKind: 'checker',
      },
      {
        id: 'svg-funky-floral-scallop',
        label: 'Floral Scallop',
        category: 'funky',
        defaultColor: '#a9cedb',
        svgPath: '/funky/floral_scallop.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.138, sliceInset: 0.17, rx: 0.032, sliceMode: 'tile' },
        previewKind: 'scallop',
      },
      {
        id: 'svg-funky-lace',
        label: 'Blue Lace',
        category: 'funky',
        defaultColor: '#52636a',
        svgPath: '/funky/lace-frame.svg',
        svgConfig: {
          mode: 'cutout',
          windowInset: 46 / 196,
          sliceInset: 59 / 196,
          rx: 13 / 196,
          sliceMode: 'tile',
        },
        previewKind: 'scallop',
      },
      {
        id: 'svg-funky-dotted-lace',
        label: 'Dotted Lace',
        category: 'funky',
        defaultColor: '#000000',
        svgPath: '/funky/dotted-lace.svg',
        svgConfig: { mode: 'cutout', windowInset: 0.224, sliceMode: 'tile' },
        previewKind: 'dots',
      },
      { id: 'funky-neon', label: 'Neon Pop', category: 'funky', defaultColor: '#ec4899', accentColor: '#06b6d4', previewKind: 'gradient' },
      { id: 'funky-checker', label: 'Checkerboard', category: 'funky', defaultColor: '#0f172a', accentColor: '#ffffff', previewKind: 'checker' },
      { id: 'funky-stripe', label: 'Retro Stripe', category: 'funky', defaultColor: '#f97316', accentColor: '#fde047', previewKind: 'stripe' },
      { id: 'funky-pop-dots', label: 'Comic Dots', category: 'funky', defaultColor: '#eab308', accentColor: '#0f172a', previewKind: 'dots' },
      { id: 'funky-sunset', label: 'Sunset Grad', category: 'funky', defaultColor: '#f43f5e', accentColor: '#f59e0b', previewKind: 'gradient' },
      { id: 'funky-cyber', label: 'Cyber Grid', category: 'funky', defaultColor: '#312e81', accentColor: '#22d3ee', previewKind: 'checker' },
    ],
  },
]

export const FRAME_OPTIONS: FrameOption[] = FRAME_CATEGORIES.flatMap((c) => c.options)

export function getFrameOption(id: FrameStyleId): FrameOption | null {
  if (id === 'none') return null
  return FRAME_OPTIONS.find((o) => o.id === id) ?? null
}

export function hasActiveFrame(frame: FrameSettings): boolean {
  return frame.style !== 'none'
}



export function getFrameOptionById(id: FrameStyleId): FrameOption | undefined { return getFrameOption(id) ?? undefined; }
