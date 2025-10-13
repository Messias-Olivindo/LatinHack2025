"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Globe, ArrowLeft, Heart, CheckCircle2, AlertCircle, Loader2, MapPin, TrendingUp, Shield, Zap } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { useWallet } from "@/lib/contexts/wallet-context"
import { organizationsService, type Organization } from "@/lib/services/organizations.service"
import { donateWithExtension, ensureSufficientBalance, getTokenInfo, toPlanck, isOrganizationRegistered } from "@/lib/chain"
import { donationsService } from "@/lib/services/donations.service"

type DonationStatus = "idle" | "processing" | "success" | "error"

export default function DonatePage() {
  const params = useParams()
  const router = useRouter()
  const { selectedAccount, isConnected, connectWallet } = useWallet()
  const [amount, setAmount] = useState("")
  const [currency, setCurrency] = useState("DOT")
  const [message, setMessage] = useState("")
  const [anonymous, setAnonymous] = useState(false)
  const [status, setStatus] = useState<DonationStatus>("idle")
  const [error, setError] = useState("")
  const [txHash, setTxHash] = useState("")
  const [organization, setOrganization] = useState<Organization | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchOrganization() {
      try {
        setLoading(true)
        const data = await organizationsService.getById(params.id as string)
        setOrganization(data)
      } catch (err: any) {
        setError("Organização não encontrada")
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchOrganization()
    }
  }, [params.id])

  const quickAmounts = [10, 25, 50, 100]

  const handleQuickAmount = (value: number) => {
    setAmount(value.toString())
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!amount || Number.parseFloat(amount) <= 0) {
      setError("Por favor, insira um valor válido")
      return
    }

    if (!isConnected || !selectedAccount) {
      setError("Por favor, conecte sua carteira primeiro")
      await connectWallet()
      return
    }

    if (!organization) {
      setError("Organização não encontrada")
      return
    }

    setStatus("processing")

    try {
      // 1) Converte valor para DOT se necessário
      let amountDot = Number.parseFloat(amount)
      if (currency === "BRL") {
        try {
          const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"
          const res = await fetch(
            `${baseUrl}/currency/convert?amount=${encodeURIComponent(amount)}&from=BRL&to=DOT`
          )
          if (!res.ok) throw new Error("Falha ao converter BRL para DOT")
          const data = await res.json()
          amountDot = data?.conversion?.to?.amount ?? amountDot
        } catch (convErr) {
          console.error("Erro na conversão BRL->DOT:", convErr)
          throw new Error("Não foi possível converter BRL para DOT no momento")
        }
      }

      // 1.2) Verifica se a organização está registrada on-chain (o contrato pode rejeitar caso não esteja)
      try {
        const registered = await isOrganizationRegistered(selectedAccount.address, organization.wallet_address)
        if (!registered) {
          throw new Error("A organização ainda não está registrada no contrato. Aguarde a confirmação on-chain.")
        }
      } catch (regErr: any) {
        throw regErr
      }

      // 1.5) Checagem de saldo: amount + pequeno buffer para taxas e ED
      try {
        const { decimals } = await getTokenInfo()
        const amountPlanck = toPlanck(amountDot, decimals)
        const bufferPlanck = toPlanck(0.02, decimals) // ~0.02 token para taxas
        const balanceOk = await ensureSufficientBalance({
          address: selectedAccount.address,
          amountPlanck,
          extraBufferPlanck: bufferPlanck,
        })
        if (!balanceOk.ok) {
          throw new Error(
            `Saldo insuficiente para doar e pagar taxas: ${balanceOk.reason}. Adicione tokens de teste à sua carteira.`
          )
        }
      } catch (balErr: any) {
        throw balErr
      }

      // 2) Assinar e enviar donate no contrato via extensão (usando helper)
      const txHash = await donateWithExtension({
        fromAddress: selectedAccount.address,
        toAddress: organization.wallet_address,
        amountDot,
        message: message || undefined,
      })

      // 3) Registrar no backend com o hash da transação
      const response = await donationsService.create({
        donor_wallet_address: selectedAccount.address,
        organization_wallet_address: organization.wallet_address,
        amount: Number.parseFloat(amount),
        currency: currency as "BRL" | "DOT",
        message: message || undefined,
        anonymous,
        transaction_hash: txHash,
      })

      setTxHash(response.donation.transaction_hash)
      setStatus("success")
    } catch (err: any) {
      setError(err.message || "Erro ao processar doação")
      setStatus("error")
    }
  }

  const handleNewDonation = () => {
    setAmount("")
    setStatus("idle")
    setError("")
    setTxHash("")
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Carregando dados da organização...</p>
        </div>
      </div>
    )
  }

  if (!organization) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-12 pb-12 text-center">
            <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Organização não encontrada</h2>
            <p className="text-muted-foreground mb-6">A organização que você está procurando não existe.</p>
            <Button onClick={() => router.push("/organizations")}>Ver todas as organizações</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (status === "success") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-muted/30">
        <Card className="w-full max-w-lg">
          <CardContent className="pt-12 pb-12 text-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-3xl font-bold mb-3">Doação realizada com sucesso!</h2>
            <p className="text-muted-foreground mb-8">
              Sua doação de{" "}
              <span className="font-semibold text-foreground">
                {amount} {currency}
              </span>{" "}
              foi enviada para <span className="font-semibold text-foreground">{organization.name}</span>
            </p>

            <div className="bg-muted/50 rounded-lg p-4 mb-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Hash da Transação</span>
                <Button variant="ghost" size="sm" className="h-auto p-0 text-primary hover:bg-transparent">
                  Ver no Explorer
                </Button>
              </div>
              <p className="text-xs font-mono break-all text-muted-foreground">{txHash}</p>
            </div>

            <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-lg border border-primary/20 mb-8">
              <Shield className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div className="text-left text-sm">
                <p className="font-medium text-foreground mb-1">Transação verificada na blockchain</p>
                <p className="text-muted-foreground">
                  Sua doação é 100% transparente e pode ser auditada por qualquer pessoa.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button variant="outline" onClick={handleNewDonation} className="flex-1 bg-transparent">
                Fazer outra doação
              </Button>
              <Button onClick={() => router.push("/dashboard/investor")} className="flex-1">
                Ver meu histórico
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      {/* Header */}
      <SiteHeader />

      <div className="flex-1 py-8 px-4">
        <div className="container mx-auto max-w-5xl">
          <Link
            href="/organizations"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para organizações
          </Link>

          <div className="grid lg:grid-cols-5 gap-8">
            {/* Organization Info - Left Side */}
            <div className="lg:col-span-2">
              <Card className="sticky top-24">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <Badge variant="default">{organization.category}</Badge>
                    {organization.status === "active" && (
                      <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                        <span className="text-primary-foreground text-xs">✓</span>
                      </div>
                    )}
                  </div>
                  <CardTitle className="text-2xl">{organization.name}</CardTitle>
                  <CardDescription className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {organization.email}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{organization.description}</p>

                  <Separator />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <TrendingUp className="w-4 h-4" />
                        <span>Total Recebido (BRL)</span>
                      </div>
                      <span className="font-semibold">R$ {organization.total_received_brl.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <TrendingUp className="w-4 h-4" />
                        <span>Total Recebido (DOT)</span>
                      </div>
                      <span className="font-semibold">{organization.total_received_dot.toFixed(4)} DOT</span>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Endereço da Carteira</p>
                    <p className="text-xs font-mono break-all bg-muted p-2 rounded">{organization.wallet_address}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Donation Form - Right Side */}
            <div className="lg:col-span-3">
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">Fazer uma doação</CardTitle>
                  <CardDescription>
                    Sua doação será convertida automaticamente para a moeda local da organização
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}

                    {status === "processing" && (
                      <Alert className="border-primary/20 bg-primary/5">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        <AlertDescription className="ml-2">
                          Processando sua doação na blockchain... Isso pode levar alguns segundos.
                        </AlertDescription>
                      </Alert>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="currency">Moeda para Doação</Label>
                      <Select value={currency} onValueChange={setCurrency} disabled={status === "processing"}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="DOT">DOT (Polkadot)</SelectItem>
                          <SelectItem value="BRL">BRL (Real Brasileiro)</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        Sua doação será processada na blockchain Polkadot
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="amount">Valor da Doação</Label>
                      <div className="relative">
                        <Input
                          id="amount"
                          type="number"
                          placeholder="0.00"
                          value={amount}
                          onChange={(e) => {
                            setAmount(e.target.value)
                            setError("")
                          }}
                          min="0"
                          step="0.01"
                          disabled={status === "processing"}
                          className="text-lg h-12"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                          {currency}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="message">Mensagem (opcional)</Label>
                      <Input
                        id="message"
                        placeholder="Deixe uma mensagem de apoio..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        disabled={status === "processing"}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Valores Rápidos</Label>
                      <div className="grid grid-cols-4 gap-2">
                        {quickAmounts.map((value) => (
                          <Button
                            key={value}
                            type="button"
                            variant="outline"
                            onClick={() => handleQuickAmount(value)}
                            disabled={status === "processing"}
                            className="bg-transparent"
                          >
                            {value}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                      <h4 className="font-semibold text-sm">Resumo da Doação</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Você doa</span>
                          <span className="font-medium">
                            {amount || "0"} {currency}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Organização recebe</span>
                          <span className="font-medium">
                            {amount || "0"} {currency}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Taxa estimada</span>
                          <span className="font-medium text-primary">~0.01 DOT</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-lg border border-primary/20">
                      <Shield className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <div className="text-sm">
                        <p className="font-medium text-foreground mb-1">Doação segura e transparente</p>
                        <p className="text-muted-foreground">
                          Sua doação é processada diretamente na blockchain Polkadot e pode ser auditada por qualquer pessoa.
                        </p>
                      </div>
                    </div>

                    <Button type="submit" className="w-full h-12 text-base" disabled={status === "processing"}>
                      {status === "processing" ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Processando...
                        </>
                      ) : (
                        <>
                          <Heart className="mr-2 h-5 w-5" />
                          Confirmar Doação
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Badge({ variant, children }: { variant: string; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold border-transparent bg-primary text-primary-foreground">
      {children}
    </span>
  )
}
