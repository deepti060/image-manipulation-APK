'use client'

import { useRouter } from 'next/navigation'
import { AuthScreen } from '@/components/auth/AuthScreen'

export default function SignupPage() {
  const router = useRouter()
  return <AuthScreen initialMode="signup" onAuthenticated={() => router.push('/')} />
}
