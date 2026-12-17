'use client'

import { useRouter } from 'next/navigation'
import { AuthScreen } from '@/components/auth/AuthScreen'

export default function LoginPage() {
  const router = useRouter()
  return <AuthScreen initialMode="signin" onAuthenticated={() => router.push('/')} />
}
