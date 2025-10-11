"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { OrganizationQuickView } from "@/components/organization-quick-view"
import { Globe, Heart, TrendingUp, Calendar, ExternalLink, ArrowUpRight, Wallet, Settings, LogOut } from "lucide-react"

// Mock data
const mockDonations = [
  {
    id: "1",
    organization: "Instituto Esperança",
    organizationId: "1",
    amount: "50",
    currency: "USDC",
    date: "2025-01-15",
    status: "completed",
    txHash: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  },
  {
    id: "2",
    organization: "Green Earth Foundation",
    organizationId: "2",
    amount: "25",
    currency: "USDT",
    date: "2025-01-10",
    status: "completed",
    txHash: "0x8f3d2a1b9c4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a",
  },
  {
    id: "3",
    organization: "Saúde Para Todos",
    organizationId: "3",
    amount: "100",
    currency: "USDC",
    date: "2025-01-05",
    status: "completed",
    txHash: "0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b",
  },
  {
    id: "4",
    organization: "Arte e Cultura Viva",
    organizationId: "5",
    amount: "30",
    currency: "BRLA",
    date: "2024-12-28",
    status: "completed",
    txHash: "0x9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e",
  },
]

const organizationsData: Record<string, any> = {
  "1": {
    id: "1",
    name: "Instituto Esperança",
    description:
      "Trabalhamos para levar educação de qualidade para crianças em comunidades carentes, oferecendo aulas de reforço, atividades culturais e apoio psicológico.",
    country: "Brasil",
    city: "São Paulo",
    category: "Educação",
    totalReceived: "R$ 45.230",
    totalSent: "R$ 2.150",
    supporters: 127,
    verified: true,
    profileImage: "/education-logo-with-books.jpg",
  },
  "2": {
    id: "2",
    name: "Green Earth Foundation",
    description:
      "Dedicated to environmental conservation and reforestation projects across Latin America. We plant trees and educate communities about sustainability.",
    country: "Colômbia",
    city: "Bogotá",
    category: "Meio Ambiente",
    totalReceived: "$12,450",
    supporters: 89,
    verified: true,
    profileImage: "/green-earth-environment-logo.jpg",
  },
  "3": {
    id: "3",
    name: "Saúde Para Todos",
    description:
      "Fornecemos atendimento médico gratuito e medicamentos para famílias de baixa renda, além de campanhas de prevenção e educação em saúde.",
    country: "Brasil",
    city: "Rio de Janeiro",
    category: "Saúde",
    totalReceived: "R$ 78.900",
    supporters: 234,
    verified: true,
    profileImage: "/health-medical-logo.jpg",
  },
  "5": {
    id: "5",
    name: "Arte e Cultura Viva",
    description:
      "Promovemos acesso à arte e cultura em periferias através de oficinas gratuitas de música, teatro, dança e artes visuais para jovens.",
    country: "Brasil",
    city: "Salvador",
    category: "Cultura",
    totalReceived: "R$ 23.450",
    supporters: 67,
    verified: true,
    profileImage: "/art-culture-logo.jpg",
  },
}

const stats = {
  totalDonated: "$205",
  organizationsSupported: 4,
  lastDonation: "15 Jan 2025",
}

export default function InvestorDashboard() {
  const [activeTab, setActiveTab] = useState("overview")
  const [selectedOrg, setSelectedOrg] = useState<string | null>(null)
  const [quickViewOpen, setQuickViewOpen] = useState(false)

  const handleOrgClick = (orgId: string) => {
    setSelectedOrg(orgId)
    setQuickViewOpen(true)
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
            <h1 className="text-3xl font-bold mb-2">Bem-vindo de volta!</h1>
            <p className="text-muted-foreground">Acompanhe suas doações e o impacto que você está gerando</p>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Doado</CardTitle>
                <TrendingUp className="w-4 h-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.totalDonated}</div>
                <p className="text-xs text-muted-foreground mt-1">Em todas as moedas</p>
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
                  <CardDescription>Suas últimas transações na blockchain</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockDonations.slice(0, 3).map((donation) => (
                      <div
                        key={donation.id}
                        className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Heart className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <button
                              onClick={() => handleOrgClick(donation.organizationId)}
                              className="font-semibold hover:text-primary transition-colors text-left"
                            >
                              {donation.organization}
                            </button>
                            <p className="text-sm text-muted-foreground">
                              {new Date(donation.date).toLocaleDateString("pt-BR")}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">
                            {donation.amount} {donation.currency}
                          </p>
                          <Badge variant="default" className="mt-1">
                            Concluída
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Button variant="outline" className="w-full mt-4 bg-transparent" asChild>
                    <Link href="/organizations">
                      <Heart className="w-4 h-4 mr-2" />
                      Fazer Nova Doação
                    </Link>
                  </Button>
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
                  <CardDescription>Todas as suas transações registradas na blockchain</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {mockDonations.map((donation) => (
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
                              <button
                                onClick={() => handleOrgClick(donation.organizationId)}
                                className="font-semibold hover:text-primary transition-colors text-left"
                              >
                                {donation.organization}
                              </button>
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

      {selectedOrg && organizationsData[selectedOrg] && (
        <OrganizationQuickView
          open={quickViewOpen}
          onOpenChange={setQuickViewOpen}
          organization={organizationsData[selectedOrg]}
        />
      )}
    </div>
  )
}
