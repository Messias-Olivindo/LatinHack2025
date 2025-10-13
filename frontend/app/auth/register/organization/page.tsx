"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Globe, ArrowLeft, Building2, CheckCircle2, Wallet } from "lucide-react"
import { useWallet } from "@/lib/contexts/wallet-context"
import { organizationsService } from "@/lib/services/organizations.service"
import { registerOrganizationWithExtension, ensureSufficientBalance, getTokenInfo, toPlanck, isOrganizationRegistered } from "@/lib/chain"

export default function OrganizationRegisterPage() {
  const router = useRouter()
  const { selectedAccount, isConnected, connectWallet } = useWallet()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [progress, setProgress] = useState<string | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    organizationName: "",
    email: "",
    password: "",
    confirmPassword: "",
    description: "",
    category: "",
    country: "",
    localCurrency: "",
    website: "",
    phone: "",
    walletOption: "use_connected", // 'use_connected' or 'manual'
    walletAddress: "",
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError("")
  }

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!formData.organizationName || !formData.email || !formData.password) {
      setError("Por favor, preencha todos os campos obrigatórios")
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError("As senhas não coincidem")
      return
    }

    if (formData.password.length < 8) {
      setError("A senha deve ter pelo menos 8 caracteres")
      return
    }

    setStep(2)
  }

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!formData.description || !formData.category || !formData.country) {
      setError("Por favor, preencha todos os campos obrigatórios")
      return
    }

    setStep(3)
  }

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
  setLoading(true)
  setProgress(null)

    try {
      let walletAddress = ""

      // Obter endereço da carteira conforme opção
      if (formData.walletOption === "use_connected") {
        if (!isConnected || !selectedAccount) {
          await connectWallet()
        }
        if (!selectedAccount) {
          setError("Por favor, conecte sua carteira Polkadot para continuar")
          setLoading(false)
          return
        }
        walletAddress = selectedAccount.address
      } else {
        // manual: só podemos prosseguir se essa conta estiver conectada na extensão e selecionada
        // Para garantir registro on-chain, exigimos usar a carteira conectada
        setError(
          "Para registrar no contrato, conecte essa carteira na extensão Polkadot e selecione 'Usar carteira conectada'."
        )
        setLoading(false)
        return
      }

      // Checar saldo mínimo para taxas (pois irá assinar)
      if (walletAddress) {
        try {
          const { decimals } = await getTokenInfo()
          const zero = toPlanck(0, decimals)
          const bufferPlanck = toPlanck(0.02, decimals)
          const ok = await ensureSufficientBalance({ address: walletAddress, amountPlanck: zero, extraBufferPlanck: bufferPlanck })
          if (!ok.ok) {
            throw new Error(`Saldo insuficiente para pagar as taxas de registro: ${ok.reason}`)
          }
        } catch (balErr: any) {
          throw balErr
        }
      }

      // Assina e envia a transação no contrato pelo frontend (evita exigir seed no backend)
      let txHash: string | undefined
      try {
        txHash = await registerOrganizationWithExtension(walletAddress, formData.organizationName)
      } catch (chainErr: any) {
        // Se falhar a tx on-chain, ainda permitimos cadastro no banco com skip (opcional)
        console.error("Falha ao registrar no contrato:", chainErr)
        setError(chainErr?.message || "Falha ao registrar no contrato")
        setLoading(false)
        return
      }

      // Aguarda confirmação on-chain antes de chamar o backend
      setProgress("Aguardando confirmação on-chain do registro da organização...")
      const maxAttempts = 15 // ~30s com 2s
      const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))
      let confirmed = false
      for (let i = 0; i < maxAttempts; i++) {
        try {
          const reg = await isOrganizationRegistered(walletAddress, walletAddress)
          if (reg) { confirmed = true; break }
        } catch (_) {}
        await delay(2000)
      }

      if (!confirmed) {
        setError("Registro on-chain ainda não confirmado. Tente novamente em alguns segundos.")
        setLoading(false)
        setProgress(null)
        return
      }

      // Chama backend, incluindo transaction_hash (obrigatório). Re-tenta se 422 ONCHAIN_NOT_REGISTERED por pequena latência.
      setProgress("Confirmado on-chain. Salvando dados no servidor...")
      let response: any
      try {
        response = await organizationsService.create({
          wallet_address: walletAddress,
          name: formData.organizationName,
          description: formData.description,
          email: formData.email,
          phone: formData.phone,
          category: formData.category || "outros",
          website: formData.website,
          transaction_hash: txHash,
        } as any)
      } catch (e: any) {
        const msg = String(e?.message || "")
        if (msg.includes("ONCHAIN_NOT_REGISTERED") || msg.toLowerCase().includes("on-chain")) {
          // pequena espera e mais uma tentativa
          await delay(3000)
          response = await organizationsService.create({
            wallet_address: walletAddress,
            name: formData.organizationName,
            description: formData.description,
            email: formData.email,
            phone: formData.phone,
            category: formData.category || "outros",
            website: formData.website,
            transaction_hash: txHash,
          } as any)
        } else {
          throw e
        }
      }

      setSuccess(true)

      // Redirect after success
      setTimeout(() => {
        router.push("/dashboard/organization")
      }, 2000)
    } catch (err: any) {
      setError(err.message || "Erro ao cadastrar organização. Tente novamente.")
    } finally {
      setLoading(false)
      setProgress(null)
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
            <h2 className="text-2xl font-bold mb-2">Cadastro realizado com sucesso!</h2>
            <p className="text-muted-foreground mb-6">
              Sua organização foi cadastrada. Redirecionando para o painel...
            </p>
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
          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
            <Building2 className="w-6 h-6 text-accent" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Cadastro de Organização</h1>
            <p className="text-sm text-muted-foreground">Passo {step} de 3</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex gap-2">
            <div className={`h-2 flex-1 rounded-full ${step >= 1 ? "bg-primary" : "bg-muted"}`} />
            <div className={`h-2 flex-1 rounded-full ${step >= 2 ? "bg-primary" : "bg-muted"}`} />
            <div className={`h-2 flex-1 rounded-full ${step >= 3 ? "bg-primary" : "bg-muted"}`} />
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {step === 1 && "Informações básicas"}
              {step === 2 && "Sobre a organização"}
              {step === 3 && "Configuração da carteira Polkadot"}
            </CardTitle>
            <CardDescription>
              {step === 1 && "Crie sua conta para começar a receber doações"}
              {step === 2 && "Conte-nos mais sobre sua organização"}
              {step === 3 && "Configure sua carteira Polkadot para receber doações"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-6">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {progress && (
              <Alert className="mb-6">
                <AlertDescription>{progress}</AlertDescription>
              </Alert>
            )}

            {/* Step 1: Basic Information */}
            {step === 1 && (
              <form onSubmit={handleStep1Submit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="organizationName">
                    Nome da Organização <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="organizationName"
                    placeholder="Ex: Instituto Esperança"
                    value={formData.organizationName}
                    onChange={(e) => handleInputChange("organizationName", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">
                    Email <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="contato@organizacao.org"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">
                    Senha <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Mínimo 8 caracteres"
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">
                    Confirmar Senha <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Digite a senha novamente"
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                    required
                  />
                </div>

                <Button type="submit" className="w-full">
                  Continuar
                </Button>
              </form>
            )}

            {/* Step 2: Organization Details */}
            {step === 2 && (
              <form onSubmit={handleStep2Submit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="description">
                    Descrição da Organização <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Descreva brevemente a missão e atividades da sua organização..."
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    rows={4}
                    required
                  />
                  <p className="text-xs text-muted-foreground">Esta descrição será exibida para potenciais doadores</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">
                    Categoria <span className="text-destructive">*</span>
                  </Label>
                  <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="educacao">Educação</SelectItem>
                      <SelectItem value="saude">Saúde</SelectItem>
                      <SelectItem value="meio_ambiente">Meio Ambiente</SelectItem>
                      <SelectItem value="assistencia_social">Assistência Social</SelectItem>
                      <SelectItem value="cultura">Cultura</SelectItem>
                      <SelectItem value="esporte">Esporte</SelectItem>
                      <SelectItem value="animais">Proteção Animal</SelectItem>
                      <SelectItem value="direitos_humanos">Direitos Humanos</SelectItem>
                      <SelectItem value="outros">Outros</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    type="url"
                    placeholder="https://www.suaorganizacao.org"
                    value={formData.website}
                    onChange={(e) => handleInputChange("website", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="(11) 99999-9999"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="country">
                    País <span className="text-destructive">*</span>
                  </Label>
                  <Select value={formData.country} onValueChange={(value) => handleInputChange("country", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o país" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BR">Brasil</SelectItem>
                      <SelectItem value="US">Estados Unidos</SelectItem>
                      <SelectItem value="PT">Portugal</SelectItem>
                      <SelectItem value="AR">Argentina</SelectItem>
                      <SelectItem value="MX">México</SelectItem>
                      <SelectItem value="CO">Colômbia</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="localCurrency">
                    Moeda Local (Stablecoin) <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.localCurrency}
                    onValueChange={(value) => handleInputChange("localCurrency", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a stablecoin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USDC">USDC (Dólar Americano)</SelectItem>
                      <SelectItem value="USDT">USDT (Tether)</SelectItem>
                      <SelectItem value="BRLA">BRLA (Real Brasileiro)</SelectItem>
                      <SelectItem value="EURC">EURC (Euro)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Você receberá as doações convertidas para esta stablecoin
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">
                    Voltar
                  </Button>
                  <Button type="submit" className="flex-1">
                    Continuar
                  </Button>
                </div>
              </form>
            )}

            {/* Step 3: Wallet Configuration */}
            {step === 3 && (
              <form onSubmit={handleFinalSubmit} className="space-y-6">
                <div className="space-y-4">
                  <Label>Configuração da Carteira Polkadot</Label>

                  <div className="grid gap-4">
                    <div
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                        formData.walletOption === "use_connected"
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                      onClick={() => handleInputChange("walletOption", "use_connected")}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
                          <Wallet className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold mb-1">Usar carteira conectada (recomendado)</h3>
                          <p className="text-sm text-muted-foreground">Utilize a conta atualmente conectada na extensão Polkadot.</p>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                        formData.walletOption === "manual"
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                      onClick={() => handleInputChange("walletOption", "manual")}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0 mt-1">
                          <Globe className="w-5 h-5 text-accent" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold mb-1">Informar outro endereço (SS58)</h3>
                          <p className="text-sm text-muted-foreground">Cole manualmente o endereço da sua carteira Polkadot (formato SS58).</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {formData.walletOption === "manual" && (
                    <div className="space-y-2 mt-4">
                      <Label htmlFor="walletAddress">
                        Endereço da Carteira <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="walletAddress"
                        placeholder="Endereço SS58 (ex.: 15... ou 5...)"
                        value={formData.walletAddress}
                        onChange={(e) => handleInputChange("walletAddress", e.target.value)}
                        required={formData.walletOption === "manual"}
                      />
                      <p className="text-xs text-muted-foreground">O endereço deve ser um SS58 válido da rede Polkadot/Paseo.</p>
                    </div>
                  )}
                </div>

                <Alert>
                  <AlertDescription className="text-sm">
                    <strong>Importante:</strong> Sua carteira Polkadot será usada para receber doações on-chain. Mantenha suas credenciais seguras.
                  </AlertDescription>
                </Alert>

                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={() => setStep(2)} className="flex-1">
                    Voltar
                  </Button>
                  <Button type="submit" className="flex-1" disabled={loading}>
                    {loading ? "Criando conta..." : "Finalizar Cadastro"}
                  </Button>
                </div>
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
