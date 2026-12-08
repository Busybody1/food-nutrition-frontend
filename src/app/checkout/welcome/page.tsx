import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CheckoutWelcome } from './checkout-welcome'

export const metadata: Metadata = {
  title: 'Welcome',
  robots: { index: false, follow: false },
}

export default function CheckoutWelcomePage() {
  return (
    <Suspense fallback={null}>
      <CheckoutWelcome />
    </Suspense>
  )
}
