"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { OrganizationQuickView } from "@/components/organization-quick-view"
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
} from "lucide-react"

// Mock data
const mockReceivedDonations = [
  {
    id: "1",
    donor: "Doador Anônimo",
    donorId: null,
    amount: "50",
    currency: "BRLA",
    originalAmount: "50",
    originalCurrency: "USDC",
    date: "2025-01-15",
    status: "completed",
    txHash: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  },
  {
    id: "2",
    donor: "João Silva",
    donorId: "investor-1",
    amount: "100",
    currency: "BRLA",
    originalAmount: "100",
    originalCurrency: "USDT",
    date: "2025-01-12",
    status: "completed",
    txHash: "0x8f3d2a1b9c4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a",
  },
  {
    id: "3",
    donor: "Maria Santos",
    donorId: "investor-2",
    amount: "75",
    currency: "BRLA",
    originalAmount: "75",
    originalCurrency: "USDC",
    date: "2025-01-08",
    status: "completed",
    txHash: "0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b",
  },
  {
    id: "4",
    donor: "Pedro Costa",
    donorId: "investor-3",
    amount: "200",
    currency: "BRLA",
    originalAmount: "200",
    originalCurrency: "USDC",
    date: "2025-01-03",
    status: "completed",
    txHash: "0x9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e",
  },
]

const donorsData: Record<string, any> = {
  "investor-1": {
    id: "investor-1",
    name: "João Silva",
    description: "Investidor ativo em causas sociais, com foco em educação e desenvolvimento comunitário.",
    country: "Brasil",
    city: "São Paulo",
    category: "Doador Individual",
    totalReceived: "R$ 0",
    totalSent: "R$ 5.230",
    supporters: 0,
    verified: true,
    profileImage: "/male-avatar.png",
  },
  "investor-2": {
    id: "investor-2",
    name: "Maria Santos",
    description: "Apoiadora de projetos de saúde e bem-estar social em comunidades carentes.",
    country: "Brasil",
    city: "Rio de Janeiro",
    category: "Doadora Individual",
    totalReceived: "R$ 0",
    totalSent: "R$ 3.450",
    supporters: 0,
    verified: true,
    profileImage: "/female-avatar.png",
  },
  "investor-3": {
    id: "investor-3",
    name: "Pedro Costa",
    description: "Empresário filantropo dedicado a causas ambientais e educacionais.",
    country: "Brasil",
    city: "Brasília",
    category: "Doador Individual",
    totalReceived: "R$ 0",
    totalSent: "R$ 12.800",
    supporters: 0,
    verified: true,
    profileImage: "/person-avatar-businessman.jpg",
  },
}

const stats = {
  totalReceived: "R$ 45.230",
  supporters: 127,
  lastDonation: "15 Jan 2025",
  thisMonth: "R$ 8.450",
}

export default function OrganizationDashboard() {
  const [activeTab, setActiveTab] = useState("overview")
  const [selectedDonor, setSelectedDonor] = useState<string | null>(null)
  const [quickViewOpen, setQuickViewOpen] = useState(false)

  const handleDonorClick = (donorId: string | null) => {
    if (donorId && donorsData[donorId]) {
      setSelectedDonor(donorId)
      setQuickViewOpen(true)
    }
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
            <Button variant="ghost" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Configurações
            </Button>
            <Button variant="ghost" size="sm">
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
            <h1 className="text-3xl font-bold mb-2">Instituto Esperança</h1>
            <p className="text-muted-foreground">Painel de controle da sua organização</p>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Recebido</CardTitle>
                <TrendingUp className="w-4 h-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.totalReceived}</div>
                <p className="text-xs text-muted-foreground mt-1">Desde o início</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Este Mês</CardTitle>
                <DollarSign className="w-4 h-4 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.thisMonth}</div>
                <p className="text-xs text-muted-foreground mt-1">Janeiro 2025</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Apoiadores</CardTitle>
                <Users className="w-4 h-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.supporters}</div>
                <p className="text-xs text-muted-foreground mt-1">Doadores únicos</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Última Doação</CardTitle>
                <Calendar className="w-4 h-4 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.lastDonation}</div>
                <p className="text-xs text-muted-foreground mt-1">Há 5 dias</p>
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
                  <div className="space-y-4">
                    {mockReceivedDonations.slice(0, 3).map((donation) => (
                      <div
                        key={donation.id}
                        className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                            <ArrowDownRight className="w-5 h-5 text-accent" />
                          </div>
                          <div>
                            {donation.donorId ? (
                              <button
                                onClick={() => handleDonorClick(donation.donorId)}
                                className="font-semibold hover:text-primary transition-colors text-left"
                              >
                                {donation.donor}
                              </button>
                            ) : (
                              <p className="font-semibold">{donation.donor}</p>
                            )}
                            <p className="text-sm text-muted-foreground">
                              {new Date(donation.date).toLocaleDateString("pt-BR")} • Convertido de{" "}
                              {donation.originalAmount} {donation.originalCurrency}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-lg">
                            {donation.amount} {donation.currency}
                          </p>
                          <Badge variant="default" className="mt-1">
                            Recebida
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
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
                        <p className="text-sm text-muted-foreground font-mono">0x742d...f0bEb</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <ExternalLink className="w-4 h-4" />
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
                  <div className="space-y-3">
                    {mockReceivedDonations.map((donation) => (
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
                              {donation.donorId ? (
                                <button
                                  onClick={() => handleDonorClick(donation.donorId)}
                                  className="font-semibold hover:text-primary transition-colors text-left"
                                >
                                  {donation.donor}
                                </button>
                              ) : (
                                <p className="font-semibold">{donation.donor}</p>
                              )}
                              <p className="text-xs text-muted-foreground">
                                {new Date(donation.date).toLocaleDateString("pt-BR", {
                                  day: "2-digit",
                                  month: "long",
                                  year: "numeric",
                                })}
                              </p>
                            </div>
                          </div>
                          <div className="ml-11">
                            <p className="text-xs text-muted-foreground">
                              Convertido de {donation.originalAmount} {donation.originalCurrency}
                            </p>
                            <p className="text-xs text-muted-foreground font-mono">
                              TX: {donation.txHash.slice(0, 20)}...
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-lg">
                            {donation.amount} {donation.currency}
                          </p>
                          <Button variant="ghost" size="sm" className="h-auto p-0 text-primary hover:bg-transparent">
                            Ver na blockchain
                            <ExternalLink className="w-3 h-3 ml-1" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {selectedDonor && donorsData[selectedDonor] && (
        <OrganizationQuickView
          open={quickViewOpen}
          onOpenChange={setQuickViewOpen}
          organization={donorsData[selectedDonor]}
        />
      )}
    </div>
  )
}
