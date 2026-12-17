import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Dashboard — PIXORA AI Photo Studio',
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return children
}
