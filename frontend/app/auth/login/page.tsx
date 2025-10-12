"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Globe, ArrowLeft, Wallet } from "lucide-react"
import { useWallet } from "@/lib/contexts/wallet-context"
import { WalletConnect } from "@/components/wallet/wallet-connect"
import { Button } from "@/components/ui/button"

export default function LoginPage() {
  const router = useRouter()
  const { isConnected, selectedAccount } = useWallet()

  // If wallet is already connected, redirect to home (user can choose their dashboard from there)
  useEffect(() => {
    if (isConnected && selectedAccount) {
      router.push("/")
    }
  }, [isConnected, selectedAccount, router])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-muted/30">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para home
        </Link>

        <Card>
          <CardHeader className="space-y-1">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Globe className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-semibold text-xl">DonateChain</span>
            </div>
            <CardTitle className="text-2xl">Conecte sua Carteira</CardTitle>
            <CardDescription>Use sua carteira Polkadot para acessar a plataforma</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col items-center gap-4 py-6">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Wallet className="w-8 h-8 text-primary" />
              </div>
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                  DonateChain usa autenticação baseada em blockchain. Conecte sua carteira Polkadot para começar.
                </p>
              </div>
            </div>

            <WalletConnect />

            <div className="space-y-3 pt-4 border-t">
              <p className="text-sm text-muted-foreground text-center">Não tem uma conta ainda?</p>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" asChild>
                  <Link href="/auth/register/investor">Sou Doador</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/auth/register/organization">Sou ONG</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
