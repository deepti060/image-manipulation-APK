'use client'

import { useEffect } from 'react'
import { LandingPage } from '@/components/landing/LandingPage'
import { useAuthStore } from '@/store/authStore'

export default function HomePage() {
  const hydrate = useAuthStore((s) => s.hydrate)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  return <LandingPage />
}
