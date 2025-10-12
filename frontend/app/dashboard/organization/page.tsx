"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { OrganizationQuickView } from "@/components/organization-quick-view"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Globe,
  TrendingUp,
  Users,
  Wallet,
  ExternalLink,
  ArrowDownRight,
  Settings,
  LogOut,
  Calendar,
  DollarSign,
  Loader2,
  AlertCircle,
} from "lucide-react"
import { useWallet } from "@/lib/contexts/wallet-context"
import { organizationsService, type Organization } from "@/lib/services/organizations.service"
import { WalletConnect } from "@/components/wallet/wallet-connect"
import { WithdrawalDialog } from "@/components/withdrawal/withdrawal-dialog"

export default function OrganizationDashboard() {
  const router = useRouter()
  const { selectedAccount, isConnected } = useWallet()
  const [activeTab, setActiveTab] = useState("overview")
  const [selectedDonor, setSelectedDonor] = useState<string | null>(null)
  const [quickViewOpen, setQuickViewOpen] = useState(false)

  // Real data states
  const [organization, setOrganization] = useState<Organization | null>(null)
  const [donations, setDonations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch organization data
  useEffect(() => {
    async function fetchOrganizationData() {
      if (!selectedAccount) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)

        // Try to find organization by wallet address
        // Since we don't have a direct endpoint for this, we'll fetch all and filter
        // In production, you'd want an endpoint like /api/organizations/by-wallet/:address
        const allOrgs = await organizationsService.getAll({ limit: 100 })
        const myOrg = allOrgs.organizations?.find(
          (org) => org.wallet_address === selectedAccount.address
        )

        if (!myOrg) {
          setError("Organização não encontrada para esta carteira")
          setLoading(false)
          return
        }

        setOrganization(myOrg)

        // Fetch donations for this organization
        const donationsData = await organizationsService.getDonations(myOrg.id, 1, 20)
        setDonations(donationsData.donations || [])
      } catch (err: any) {
        setError(err.message || "Erro ao carregar dados da organização")
      } finally {
        setLoading(false)
      }
    }

    fetchOrganizationData()
  }, [selectedAccount])

  const handleDonorClick = (donorId: string | null) => {
    // TODO: Implement donor quick view
  }

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Carregando dashboard...</p>
        </div>
      </div>
    )
  }

  // Show wallet not connected
  if (!isConnected || !selectedAccount) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-12 pb-12 text-center">
            <Wallet className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Conecte sua Carteira</h2>
            <p className="text-muted-foreground mb-6">
              Para acessar o dashboard da organização, conecte sua carteira Polkadot.
            </p>
            <WalletConnect />
          </CardContent>
        </Card>
      </div>
    )
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-12 pb-12 text-center">
            <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Erro</h2>
            <p className="text-muted-foreground mb-6">{error}</p>
            <div className="space-y-2">
              <Button onClick={() => router.push("/auth/register/organization")} className="w-full">
                Registrar Organização
              </Button>
              <Button variant="outline" onClick={() => window.location.reload()} className="w-full">
                Tentar Novamente
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Show main dashboard
  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Globe className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-xl">DonateChain</span>
          </Link>
          <div className="flex items-center gap-4">
            <WalletConnect />
            <Button variant="ghost" size="sm" onClick={() => router.push("/")}>
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1 py-8 px-4">
        <div className="container mx-auto max-w-7xl">
          {/* Welcome Section */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">{organization?.name || "Minha Organização"}</h1>
              <p className="text-muted-foreground">Painel de controle da sua organização</p>
            </div>
            {organization && <WithdrawalDialog organization={organization} onSuccess={() => window.location.reload()} />}
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Recebido (BRL)</CardTitle>
                <TrendingUp className="w-4 h-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  R$ {organization?.total_received_brl?.toFixed(2) || "0.00"}
                </div>
                <p className="text-xs text-muted-foreground mt-1">Desde o início</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Recebido (DOT)</CardTitle>
                <DollarSign className="w-4 h-4 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {organization?.total_received_dot?.toFixed(4) || "0.0000"} DOT
                </div>
                <p className="text-xs text-muted-foreground mt-1">Desde o início</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Saldo Disponível</CardTitle>
                <Wallet className="w-4 h-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  R$ {organization?.balance_brl?.toFixed(2) || "0.00"}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {organization?.balance_dot?.toFixed(4) || "0.0000"} DOT
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total de Doações</CardTitle>
                <Calendar className="w-4 h-4 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{donations.length}</div>
                <p className="text-xs text-muted-foreground mt-1">Doações recebidas</p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList>
              <TabsTrigger value="overview">Visão Geral</TabsTrigger>
              <TabsTrigger value="history">Histórico Completo</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Doações Recentes</CardTitle>
                  <CardDescription>Últimas doações recebidas pela sua organização</CardDescription>
                </CardHeader>
                <CardContent>
                  {donations.length === 0 ? (
                    <div className="text-center py-12">
                      <ArrowDownRight className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Nenhuma doação recebida ainda</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        Compartilhe o link da sua organização para começar a receber doações
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {donations.slice(0, 3).map((donation: any) => (
                        <div
                          key={donation.id}
                          className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                              <ArrowDownRight className="w-5 h-5 text-accent" />
                            </div>
                            <div>
                              <p className="font-semibold">
                                {donation.anonymous ? "Doador Anônimo" : donation.donor?.name || "Doador"}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {new Date(donation.created_at).toLocaleDateString("pt-BR")} •{" "}
                                {donation.amount_brl.toFixed(2)} BRL / {donation.amount_dot.toFixed(4)} DOT
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-lg">
                              {donation.amount} {donation.currency}
                            </p>
                            <Badge variant="default" className="mt-1">
                              {donation.status === "confirmed" ? "Confirmada" : donation.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Carteira da Organização</CardTitle>
                  <CardDescription>Endereço para receber doações</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Wallet className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold">Carteira Principal</p>
                        <p className="text-sm text-muted-foreground font-mono">
                          {organization?.wallet_address.slice(0, 10)}...{organization?.wallet_address.slice(-8)}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(organization?.wallet_address || "")
                      }}
                    >
                      Copiar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="history" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Histórico Completo de Doações</CardTitle>
                  <CardDescription>Todas as doações recebidas registradas na blockchain</CardDescription>
                </CardHeader>
                <CardContent>
                  {donations.length === 0 ? (
                    <div className="text-center py-12">
                      <ArrowDownRight className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Nenhuma doação recebida ainda</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {donations.map((donation: any) => (
                        <div
                          key={donation.id}
                          className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                                <ArrowDownRight className="w-4 h-4 text-accent" />
                              </div>
                              <div>
                                <p className="font-semibold">
                                  {donation.anonymous ? "Doador Anônimo" : donation.donor?.name || "Doador"}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(donation.created_at).toLocaleDateString("pt-BR", {
                                    day: "2-digit",
                                    month: "long",
                                    year: "numeric",
                                  })}
                                </p>
                              </div>
                            </div>
                            <div className="ml-11">
                              <p className="text-xs text-muted-foreground">
                                {donation.amount_brl.toFixed(2)} BRL / {donation.amount_dot.toFixed(4)} DOT
                              </p>
                              {donation.transaction_hash && (
                                <p className="text-xs text-muted-foreground font-mono">
                                  TX: {donation.transaction_hash.slice(0, 20)}...
                                </p>
                              )}
                              {donation.message && (
                                <p className="text-xs text-muted-foreground italic mt-1">
                                  &quot;{donation.message}&quot;
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-lg">
                              {donation.amount} {donation.currency}
                            </p>
                            <Badge variant="default" className="mt-1">
                              {donation.status === "confirmed" ? "Confirmada" : donation.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

    </div>
  )
}
