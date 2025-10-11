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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Globe, ArrowLeft, User, CheckCircle2, Wallet, Heart } from "lucide-react"

export default function InvestorRegisterPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    country: "",
    preferredCurrency: "",
    interests: [] as string[],
    walletOption: "create", // 'create' or 'connect'
    walletAddress: "",
  })

  const interestOptions = [
    { id: "education", label: "Educação" },
    { id: "health", label: "Saúde" },
    { id: "environment", label: "Meio Ambiente" },
    { id: "poverty", label: "Combate à Pobreza" },
    { id: "animals", label: "Proteção Animal" },
    { id: "culture", label: "Cultura e Arte" },
  ]

  const handleInputChange = (field: string, value: string | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError("")
  }

  const toggleInterest = (interestId: string) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interestId)
        ? prev.interests.filter((id) => id !== interestId)
        : [...prev.interests, interestId],
    }))
  }

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!formData.name || !formData.email || !formData.password) {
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

    if (!formData.country || !formData.preferredCurrency) {
      setError("Por favor, preencha todos os campos obrigatórios")
      return
    }

    setStep(3)
  }

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    if (formData.walletOption === "connect" && !formData.walletAddress) {
      setError("Por favor, insira o endereço da carteira")
      setLoading(false)
      return
    }

    // Simulate API call
    setTimeout(() => {
      setSuccess(true)
      setLoading(false)

      // Redirect after success
      setTimeout(() => {
        router.push("/dashboard/investor")
      }, 2000)
    }, 1500)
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
              {step === 2 && "Preferências de doação"}
              {step === 3 && "Configuração da carteira"}
            </CardTitle>
            <CardDescription>
              {step === 1 && "Crie sua conta para começar a fazer doações"}
              {step === 2 && "Personalize sua experiência de doação"}
              {step === 3 && "Configure sua carteira digital para enviar doações"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-6">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Step 1: Basic Information */}
            {step === 1 && (
              <form onSubmit={handleStep1Submit} className="space-y-4">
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
                  <Label htmlFor="email">
                    Email <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="joao@email.com"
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

            {/* Step 2: Donation Preferences */}
            {step === 2 && (
              <form onSubmit={handleStep2Submit} className="space-y-6">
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
                  <Label htmlFor="preferredCurrency">
                    Moeda Preferida (Stablecoin) <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.preferredCurrency}
                    onValueChange={(value) => handleInputChange("preferredCurrency", value)}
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
                  <p className="text-xs text-muted-foreground">Você fará doações usando esta stablecoin</p>
                </div>

                <div className="space-y-3">
                  <Label>Áreas de Interesse (opcional)</Label>
                  <p className="text-sm text-muted-foreground">
                    Selecione as causas que você gostaria de apoiar. Isso nos ajuda a recomendar organizações.
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {interestOptions.map((interest) => (
                      <div key={interest.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={interest.id}
                          checked={formData.interests.includes(interest.id)}
                          onCheckedChange={() => toggleInterest(interest.id)}
                        />
                        <label
                          htmlFor={interest.id}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                        >
                          {interest.label}
                        </label>
                      </div>
                    ))}
                  </div>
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
                  <Label>Configuração da Carteira Digital</Label>

                  <div className="grid gap-4">
                    <div
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                        formData.walletOption === "create"
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                      onClick={() => handleInputChange("walletOption", "create")}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
                          <Wallet className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold mb-1">Criar nova carteira</h3>
                          <p className="text-sm text-muted-foreground">
                            Criaremos automaticamente uma carteira segura para você. Recomendado para iniciantes.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                        formData.walletOption === "connect"
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                      onClick={() => handleInputChange("walletOption", "connect")}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0 mt-1">
                          <Globe className="w-5 h-5 text-accent" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold mb-1">Conectar carteira existente</h3>
                          <p className="text-sm text-muted-foreground">
                            Use uma carteira que você já possui (MetaMask, Trust Wallet, etc.)
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {formData.walletOption === "connect" && (
                    <div className="space-y-2 mt-4">
                      <Label htmlFor="walletAddress">
                        Endereço da Carteira <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="walletAddress"
                        placeholder="0x..."
                        value={formData.walletAddress}
                        onChange={(e) => handleInputChange("walletAddress", e.target.value)}
                        required={formData.walletOption === "connect"}
                      />
                      <p className="text-xs text-muted-foreground">Cole o endereço da sua carteira Ethereum/Polygon</p>
                    </div>
                  )}
                </div>

                <Alert className="border-primary/20 bg-primary/5">
                  <Heart className="h-4 w-4 text-primary" />
                  <AlertDescription className="text-sm ml-2">
                    Sua carteira será usada para enviar doações em stablecoins. Você terá controle total sobre suas
                    transações.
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
