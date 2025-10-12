'use client'

import dynamic from 'next/dynamic'
import { ReactNode } from 'react'

// Import WalletProvider dynamically to avoid SSR issues with Polkadot extension
const WalletProvider = dynamic(
  () => import('@/lib/contexts/wallet-context').then((mod) => mod.WalletProvider),
  { ssr: false }
)

export function Providers({ children }: { children: ReactNode }) {
  return <WalletProvider>{children}</WalletProvider>
}
