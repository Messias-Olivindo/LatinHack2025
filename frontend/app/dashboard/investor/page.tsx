"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { OrganizationQuickView } from "@/components/organization-quick-view"
import {
  Globe,
  Heart,
  TrendingUp,
  Calendar,
  ExternalLink,
  ArrowUpRight,
  Wallet,
  Settings,
  LogOut,
  Loader2,
  AlertCircle,
} from "lucide-react"
import { useWallet } from "@/lib/contexts/wallet-context"
import { donorsService, type Donor } from "@/lib/services/donors.service"
import { organizationsService } from "@/lib/services/organizations.service"
import { WalletConnect } from "@/components/wallet/wallet-connect"

export default function InvestorDashboard() {
  const router = useRouter()
  const { selectedAccount, isConnected } = useWallet()
  const [activeTab, setActiveTab] = useState("overview")
  const [selectedOrg, setSelectedOrg] = useState<string | null>(null)
  const [quickViewOpen, setQuickViewOpen] = useState(false)

  // Real data states
  const [donor, setDonor] = useState<Donor | null>(null)
  const [donations, setDonations] = useState<any[]>([])
  const [organizations, setOrganizations] = useState<Record<string, any>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch donor and donations data
  useEffect(() => {
    async function fetchDonorData() {
      if (!selectedAccount) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)

        // Try to find donor by wallet address
        const donorData = await donorsService.getByWallet(selectedAccount.address)

        if (!donorData) {
          setError("Doador não encontrado para esta carteira")
          setLoading(false)
          return
        }

        setDonor(donorData)

        // Fetch donations for this donor
        const donationsData = await donorsService.getDonations(donorData.id, 1, 100)
        setDonations(donationsData.donations || [])

        // Fetch organizations data for the donations
        const orgIds = [...new Set((donationsData.donations || []).map((d: any) => d.organization_id))]
        const orgsMap: Record<string, any> = {}

        await Promise.all(
          orgIds.map(async (orgId: string) => {
            try {
              const org = await organizationsService.getById(orgId)
              orgsMap[orgId] = org
            } catch (err) {
              console.error(`Failed to fetch organization ${orgId}:`, err)
            }
          })
        )

        setOrganizations(orgsMap)
      } catch (err: any) {
        setError(err.message || "Erro ao carregar dados do doador")
      } finally {
        setLoading(false)
      }
    }

    fetchDonorData()
  }, [selectedAccount])

  const handleOrgClick = (orgId: string) => {
    setSelectedOrg(orgId)
    setQuickViewOpen(true)
  }

  // Calculate stats from real data
  const stats = {
    totalDonatedBRL: donor?.total_donated_brl || 0,
    totalDonatedDOT: donor?.total_donated_dot || 0,
    organizationsSupported: new Set(donations.map((d) => d.organization_id)).size,
    lastDonation: donations.length > 0 ? new Date(donations[0].created_at) : null,
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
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
            <p className="text-muted-foreground mb-6">Para acessar o dashboard de doador, conecte sua carteira Polkadot.</p>
            <WalletConnect />
          </CardContent>
        </Card>
      </div>
    )
  }

  // Show error or no donor found
  if (error || !donor) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-12 pb-12 text-center">
            <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Erro</h2>
            <p className="text-muted-foreground mb-6">{error || "Doador não encontrado para esta carteira"}</p>
            <div className="space-y-2">
              <Button onClick={() => router.push("/auth/register/investor")} className="w-full">
                Registrar como Doador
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
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Bem-vindo de volta, {donor.name}!</h1>
            <p className="text-muted-foreground">Acompanhe suas doações e o impacto que você está gerando</p>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Doado (BRL)</CardTitle>
                <TrendingUp className="w-4 h-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">R$ {stats.totalDonatedBRL.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground mt-1">{stats.totalDonatedDOT.toFixed(4)} DOT</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Organizações Apoiadas</CardTitle>
                <Heart className="w-4 h-4 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.organizationsSupported}</div>
                <p className="text-xs text-muted-foreground mt-1">Projetos diferentes</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Última Doação</CardTitle>
                <Calendar className="w-4 h-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {stats.lastDonation ? stats.lastDonation.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }) : "N/A"}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{donations.length} doações feitas</p>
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
                  <CardDescription>Suas últimas transações na blockchain</CardDescription>
                </CardHeader>
                <CardContent>
                  {donations.length === 0 ? (
                    <div className="text-center py-12">
                      <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground mb-2">Você ainda não fez nenhuma doação</p>
                      <p className="text-sm text-muted-foreground mb-4">
                        Encontre organizações e comece a fazer a diferença hoje!
                      </p>
                      <Button asChild>
                        <Link href="/organizations">
                          <Heart className="w-4 h-4 mr-2" />
                          Explorar Organizações
                        </Link>
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-4">
                        {donations.slice(0, 3).map((donation: any) => {
                          const org = organizations[donation.organization_id]
                          return (
                            <div
                              key={donation.id}
                              className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                            >
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                  <Heart className="w-5 h-5 text-primary" />
                                </div>
                                <div>
                                  {org ? (
                                    <button
                                      onClick={() => handleOrgClick(donation.organization_id)}
                                      className="font-semibold hover:text-primary transition-colors text-left"
                                    >
                                      {org.name}
                                    </button>
                                  ) : (
                                    <p className="font-semibold">Organização</p>
                                  )}
                                  <p className="text-sm text-muted-foreground">
                                    {new Date(donation.created_at).toLocaleDateString("pt-BR")}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold">
                                  {donation.amount} {donation.currency}
                                </p>
                                <Badge variant="default" className="mt-1">
                                  {donation.status === "confirmed" ? "Confirmada" : donation.status}
                                </Badge>
                              </div>
                            </div>
                          )
                        })}
                      </div>

                      <Button variant="outline" className="w-full mt-4 bg-transparent" asChild>
                        <Link href="/organizations">
                          <Heart className="w-4 h-4 mr-2" />
                          Fazer Nova Doação
                        </Link>
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Carteira Conectada</CardTitle>
                  <CardDescription>Informações da sua carteira digital</CardDescription>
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
                          {selectedAccount.address.slice(0, 10)}...{selectedAccount.address.slice(-8)}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(selectedAccount.address)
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
                  <CardDescription>Todas as suas transações registradas na blockchain</CardDescription>
                </CardHeader>
                <CardContent>
                  {donations.length === 0 ? (
                    <div className="text-center py-12">
                      <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Nenhuma doação registrada</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {donations.map((donation: any) => {
                        const org = organizations[donation.organization_id]
                        return (
                          <div
                            key={donation.id}
                            className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                  <ArrowUpRight className="w-4 h-4 text-primary" />
                                </div>
                                <div>
                                  {org ? (
                                    <button
                                      onClick={() => handleOrgClick(donation.organization_id)}
                                      className="font-semibold hover:text-primary transition-colors text-left"
                                    >
                                      {org.name}
                                    </button>
                                  ) : (
                                    <p className="font-semibold">Organização</p>
                                  )}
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
                              <Badge variant="outline" className="mt-1">
                                {donation.status === "confirmed" ? "Confirmada" : donation.status}
                              </Badge>
                              <div className="mt-2">
                                <Link className="text-sm text-primary hover:underline" href={`/donations/${donation.id}`}>
                                  Ver detalhes
                                </Link>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {selectedOrg && organizations[selectedOrg] && (
        <OrganizationQuickView
          open={quickViewOpen}
          onOpenChange={setQuickViewOpen}
          organization={organizations[selectedOrg]}
        />
      )}
    </div>
  )
}
