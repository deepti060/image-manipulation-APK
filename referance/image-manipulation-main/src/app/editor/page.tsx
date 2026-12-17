import type { Metadata } from 'next'
import { ImageEditor } from '@/components/ImageEditor'

export const metadata: Metadata = {
  title: 'PIXORA Studio',
}

export default function EditorPage() {
  return <ImageEditor />
}
