"use client"

import Link from "next/link"
import { Globe } from "lucide-react"
import { WalletConnect } from "@/components/wallet/wallet-connect"
import { StartDonateButton } from "@/components/start-donate-button"

type Props = {
  centerNav?: React.ReactNode
  showStartDonate?: boolean
}

export function SiteHeader({ centerNav, showStartDonate = false }: Props) {
  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Globe className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-semibold text-xl">DonateChain</span>
        </Link>

        {centerNav && <nav className="hidden md:flex items-center gap-6">{centerNav}</nav>}

        <div className="flex items-center gap-3">
          {showStartDonate && <StartDonateButton variant="outline" size="sm">Doar</StartDonateButton>}
          <WalletConnect />
        </div>
      </div>
    </header>
  )
}
