'use client'

import { useEffect } from 'react'
import { DashboardPage } from '@/components/dashboard/DashboardPage'
import { useAuthStore } from '@/store/authStore'

export default function DashboardRoute() {
  const hydrate = useAuthStore((s) => s.hydrate)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  return <DashboardPage />
}
