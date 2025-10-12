"use client"

import { useState } from "react"
import { useWallet } from "@/lib/contexts/wallet-context"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Wallet, Check, AlertCircle, Loader2 } from "lucide-react"

export function WalletConnect() {
  const { accounts, selectedAccount, isConnected, isConnecting, isAutoConnecting, error, connectWallet, disconnectWallet, selectAccount } =
    useWallet()
  const [isOpen, setIsOpen] = useState(false)

  const handleConnect = async () => {
    await connectWallet()
    if (accounts.length > 0) {
      setIsOpen(true)
    }
  }

  const handleSelectAccount = (account: any) => {
    selectAccount(account)
    setIsOpen(false)
  }

  if (isConnected && selectedAccount) {
    return (
      <>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2">
              <Wallet className="w-4 h-4" />
              <span className="hidden sm:inline">
                {selectedAccount.meta.name || selectedAccount.address.slice(0, 6) + "..." + selectedAccount.address.slice(-4)}
              </span>
              <span className="sm:hidden">{selectedAccount.address.slice(0, 4)}...{selectedAccount.address.slice(-4)}</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Suas Contas</DialogTitle>
              <DialogDescription>Selecione uma conta para usar ou desconecte a carteira</DialogDescription>
            </DialogHeader>

            <div className="space-y-2 mt-4">
              {accounts.map((account) => (
                <div
                  key={account.address}
                  onClick={() => handleSelectAccount(account)}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                    selectedAccount?.address === account.address
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{account.meta.name || "Conta sem nome"}</p>
                      <p className="text-xs text-muted-foreground font-mono">
                        {account.address.slice(0, 10)}...{account.address.slice(-10)}
                      </p>
                    </div>
                    {selectedAccount?.address === account.address && <Check className="w-5 h-5 text-primary" />}
                  </div>
                </div>
              ))}
            </div>

            <Button variant="destructive" onClick={disconnectWallet} className="w-full mt-4">
              Desconectar Carteira
            </Button>
          </DialogContent>
        </Dialog>
      </>
    )
  }

  // Show loading state during auto-connect
  if (isAutoConnecting) {
    return (
      <Button disabled className="gap-2">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span className="hidden sm:inline">Verificando...</span>
      </Button>
    )
  }

  return (
    <>
      <Button onClick={handleConnect} disabled={isConnecting} className="gap-2">
        {isConnecting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Conectando...
          </>
        ) : (
          <>
            <Wallet className="w-4 h-4" />
            Conectar Carteira
          </>
        )}
      </Button>

      {error && (
        <Dialog open={!!error} onOpenChange={() => {}}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-destructive" />
                Erro ao Conectar
              </DialogTitle>
            </DialogHeader>
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            <div className="mt-4">
              <p className="text-sm text-muted-foreground mb-4">
                Para usar o DonateChain, você precisa de uma extensão de carteira Polkadot:
              </p>
              <div className="space-y-2">
                <a
                  href="https://polkadot.js.org/extension/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-3 border rounded-lg hover:border-primary transition-colors"
                >
                  <p className="font-semibold">Polkadot.js Extension</p>
                  <p className="text-xs text-muted-foreground">Extensão oficial da Polkadot</p>
                </a>
                <a
                  href="https://www.talisman.xyz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-3 border rounded-lg hover:border-primary transition-colors"
                >
                  <p className="font-semibold">Talisman</p>
                  <p className="text-xs text-muted-foreground">Carteira multi-chain moderna</p>
                </a>
                <a
                  href="https://subwallet.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-3 border rounded-lg hover:border-primary transition-colors"
                >
                  <p className="font-semibold">SubWallet</p>
                  <p className="text-xs text-muted-foreground">Carteira completa para Polkadot</p>
                </a>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}
