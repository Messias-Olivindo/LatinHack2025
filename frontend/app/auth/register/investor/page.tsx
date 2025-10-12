"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Checkbox } from "@/components/ui/checkbox"
import { Globe, ArrowLeft, User, CheckCircle2, Wallet, Loader2 } from "lucide-react"
import { useWallet } from "@/lib/contexts/wallet-context"
import { WalletConnect } from "@/components/wallet/wallet-connect"
import { donorsService } from "@/lib/services/donors.service"

export default function InvestorRegisterPage() {
  const router = useRouter()
  const { selectedAccount, isConnected } = useWallet()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    anonymous_by_default: false,
  })

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!selectedAccount) {
      setError("Por favor, conecte sua carteira primeiro")
      return
    }

    if (!formData.name) {
      setError("Por favor, preencha seu nome")
      return
    }

    setLoading(true)

    try {
      // Create donor via API
      await donorsService.create({
        wallet_address: selectedAccount.address,
        name: formData.name,
        email: formData.email || undefined,
        phone: formData.phone || undefined,
        anonymous_by_default: formData.anonymous_by_default,
      })

      setSuccess(true)

      // Redirect after success
      setTimeout(() => {
        router.push("/dashboard/investor")
      }, 2000)
    } catch (err: any) {
      setError(err.message || "Erro ao criar conta. Tente novamente.")
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-muted/30">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-12 pb-12">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Bem-vindo à DonateChain!</h2>
            <p className="text-muted-foreground mb-6">Sua conta foi criada com sucesso. Redirecionando...</p>
            <div className="flex items-center justify-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
              <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-muted/30 py-12">
      <div className="w-full max-w-2xl">
        <Link
          href="/auth/register"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </Link>

        <div className="flex items-center gap-2 mb-6">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <User className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Cadastro de Doador</h1>
            <p className="text-sm text-muted-foreground">Conecte sua carteira e preencha seus dados</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informações do Doador</CardTitle>
            <CardDescription>Conecte sua carteira Polkadot e complete seu cadastro</CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-6">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {!isConnected || !selectedAccount ? (
              <div className="space-y-6">
                <div className="flex flex-col items-center gap-4 py-6">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <Wallet className="w-8 h-8 text-primary" />
                  </div>
                  <div className="text-center space-y-2">
                    <p className="text-sm text-muted-foreground">
                      Primeiro, conecte sua carteira Polkadot para autenticação
                    </p>
                  </div>
                </div>
                <WalletConnect />
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <Alert className="border-primary/20 bg-primary/5">
                  <Wallet className="h-4 w-4 text-primary" />
                  <AlertDescription className="text-sm ml-2">
                    Carteira conectada: {selectedAccount.address.slice(0, 10)}...{selectedAccount.address.slice(-8)}
                  </AlertDescription>
                </Alert>

                <div className="space-y-2">
                  <Label htmlFor="name">
                    Nome Completo <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    placeholder="João Silva"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email (opcional)</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="joao@email.com"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone (opcional)</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+55 11 98765-4321"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="anonymous"
                    checked={formData.anonymous_by_default}
                    onCheckedChange={(checked) => handleInputChange("anonymous_by_default", checked as boolean)}
                  />
                  <label
                    htmlFor="anonymous"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    Tornar minhas doações anônimas por padrão
                  </label>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Criando conta...
                    </>
                  ) : (
                    "Criar Conta"
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <div className="text-center mt-6 text-sm text-muted-foreground">
          Já tem uma conta?{" "}
          <Link href="/auth/login" className="text-primary hover:underline font-medium">
            Faça login
          </Link>
        </div>
      </div>
    </div>
  )
}
