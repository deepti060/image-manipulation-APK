import type { EditorTab } from '@/types/editor'

export type AiToolCategory = 'face' | 'art' | 'enhance' | 'background' | 'utility'

export type AiToolItem = {
  id: string
  title: string
  description: string
  category: AiToolCategory
  categoryLabel: string
  editorTab: EditorTab
  presetHint?: string
  badge?: string
  previewKind:
    | 'multi-face-swap'
    | 'single-face-swap'
    | 'gif-face-swap'
    | 'pencil-sketch'
    | 'cartoon'
    | 'bg-blur'
    | 'face-blur'
    | 'face-unblur'
    | 'remove-bg'
    | 'change-bg'
    | 'bw-to-color'
    | 'text-remover'
}

export const AI_TOOLS: AiToolItem[] = [
  {
    id: 'multi-face-swap',
    title: 'Multi-Face Swap',
    description: 'Swap multiple faces in one click',
    category: 'face',
    categoryLabel: 'AI Face & Photo',
    editorTab: 'filters',
    badge: 'Popular',
    previewKind: 'multi-face-swap',
  },
  {
    id: 'single-face-swap',
    title: 'Single Face Swap',
    description: 'Replace a single face with ease',
    category: 'face',
    categoryLabel: 'AI Face & Photo',
    editorTab: 'filters',
    previewKind: 'single-face-swap',
  },
  {
    id: 'gif-face-swap',
    title: 'GIF Face Swap',
    description: 'Create fun GIFs with face swap',
    category: 'face',
    categoryLabel: 'AI Face & Photo',
    editorTab: 'filters',
    badge: 'GIF',
    previewKind: 'gif-face-swap',
  },
  {
    id: 'image-to-pencil-sketch',
    title: 'Image to Pencil Sketch',
    description: 'Turn photos into pencil art',
    category: 'art',
    categoryLabel: 'Art & Style',
    editorTab: 'filters',
    presetHint: 'inkwell',
    previewKind: 'pencil-sketch',
  },
  {
    id: 'image-to-cartoon',
    title: 'Image to Cartoon',
    description: 'Make cartoon versions',
    category: 'art',
    categoryLabel: 'Art & Style',
    editorTab: 'filters',
    presetHint: 'toy',
    previewKind: 'cartoon',
  },
  {
    id: 'image-background-blur',
    title: 'Image Background Blur',
    description: 'Blur background instantly',
    category: 'enhance',
    categoryLabel: 'Enhancement',
    editorTab: 'adjust',
    previewKind: 'bg-blur',
  },
  {
    id: 'face-blur',
    title: 'Face Blur',
    description: 'Blur faces (single or multiple)',
    category: 'enhance',
    categoryLabel: 'Enhancement',
    editorTab: 'adjust',
    previewKind: 'face-blur',
  },
  {
    id: 'face-unblur',
    title: 'Face Unblur',
    description: 'Restore blurred faces',
    category: 'enhance',
    categoryLabel: 'Enhancement',
    editorTab: 'adjust',
    previewKind: 'face-unblur',
  },
  {
    id: 'remove-background',
    title: 'Remove Background',
    description: 'Remove image background',
    category: 'background',
    categoryLabel: 'Background',
    editorTab: 'crop',
    badge: 'Free',
    previewKind: 'remove-bg',
  },
  {
    id: 'change-background',
    title: 'Change Background',
    description: 'Replace background with ease',
    category: 'background',
    categoryLabel: 'Background',
    editorTab: 'frames',
    previewKind: 'change-bg',
  },
  {
    id: 'bw-to-color',
    title: 'Black & White to Color',
    description: 'Colorize old photos',
    category: 'utility',
    categoryLabel: 'Utility Tools',
    editorTab: 'adjust',
    previewKind: 'bw-to-color',
  },
  {
    id: 'photo-text-remover',
    title: 'Photo Text Remover',
    description: 'Remove text from photos',
    category: 'utility',
    categoryLabel: 'Utility Tools',
    editorTab: 'adjust',
    previewKind: 'text-remover',
  },
]

export const EDITOR_TOOL_LINKS: Array<{
  id: EditorTab
  title: string
  description: string
}> = [
  { id: 'crop', title: 'Crop & Resize', description: 'Shapes, ratios & straighten' },
  { id: 'adjust', title: 'Adjust & Structure', description: 'Light, Structure, Vignette, Film Grain' },
  { id: 'filters', title: 'Effects & Filters', description: '100+ studio color presets' },
  { id: 'frames', title: 'Frames & Borders', description: 'Polaroid, film & modern frames' },
  { id: 'text', title: 'Text Studio', description: 'Typography, shadows & alignment' },
  { id: 'shapes', title: 'Shapes & Stickers', description: '30+ customizable vector shapes' },
]
