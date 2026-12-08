import type { Metadata } from 'next'
import { Suspense } from 'react'
import { StartCheckout } from './start-checkout'

export const metadata: Metadata = {
  title: 'Opening secure checkout',
  robots: { index: false, follow: false },
}

export default function CheckoutStartPage() {
  return (
    <Suspense fallback={null}>
      <StartCheckout />
    </Suspense>
  )
}
