"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useWallet } from "@/lib/contexts/wallet-context"
import { donorsService } from "@/lib/services/donors.service"
import { Loader2, Heart } from "lucide-react"

type Props = {
  className?: string
  size?: "default" | "sm" | "lg" | "icon"
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
  children?: React.ReactNode
}

export function StartDonateButton({ className, size = "default", variant = "default", children }: Props) {
  const router = useRouter()
  const { isConnected, selectedAccount, connectWallet } = useWallet()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleClick = async () => {
    if (loading) return
    setError(null)
    setLoading(true)

    try {
      // 1) Garante que a carteira esteja conectada
      if (!isConnected || !selectedAccount) {
        await connectWallet()
      }

      // 2) Após conectar, checa novamente
      const addr = selectedAccount?.address
      if (!addr) {
        // Falha em obter conta mesmo após conectar → vai para login
        router.push("/auth/login")
        return
      }

      // 3) Verifica se já existe doador cadastrado para este endereço
      const donor = await donorsService.getByWallet(addr)

      if (donor) {
        // Já tem doador → leva para listar organizações para doar
        router.push("/organizations")
      } else {
        // Não tem doador → fluxo de cadastro de investidor
        router.push("/auth/register/investor")
      }
    } catch (e: any) {
      // Qualquer erro: direciona ao login para o usuário resolver permissão/extensão
      setError(e?.message || "Erro ao conectar carteira")
      router.push("/auth/login")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button onClick={handleClick} className={className} size={size} variant={variant} disabled={loading}>
      {loading ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Verificando...
        </>
      ) : (
        <>
          <Heart className="mr-2 h-5 w-5" />
          {children ?? "Começar a Doar"}
        </>
      )}
    </Button>
  )
}
