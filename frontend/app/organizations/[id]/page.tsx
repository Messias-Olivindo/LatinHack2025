"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Globe,
  MapPin,
  Heart,
  TrendingUp,
  Users,
  Calendar,
  ExternalLink,
  ArrowLeft,
  CheckCircle2,
  Target,
  Award,
  Loader2,
  AlertCircle,
  Mail,
  Phone,
} from "lucide-react"
import { organizationsService, type Organization } from "@/lib/services/organizations.service"

export default function OrganizationDetailPage({ params }: { params: { id: string } }) {
  const [activeTab, setActiveTab] = useState("about")
  const [organization, setOrganization] = useState<Organization | null>(null)
  const [donations, setDonations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchOrganizationData() {
      try {
        setLoading(true)
        setError(null)

        // Fetch organization details
        const orgData = await organizationsService.getById(params.id)
        setOrganization(orgData)

        // Fetch recent donations
        const donationsData = await organizationsService.getDonations(params.id, 1, 5)
        setDonations(donationsData.donations || [])
      } catch (err: any) {
        setError(err.message || "Erro ao carregar organização")
      } finally {
        setLoading(false)
      }
    }

    fetchOrganizationData()
  }, [params.id])

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Carregando organização...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error || !organization) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Organização não encontrada</h2>
          <p className="text-muted-foreground mb-4">
            {error || "A organização que você procura não existe ou foi removida."}
          </p>
          <Button asChild>
            <Link href="/organizations">Voltar para Organizações</Link>
          </Button>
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
          <Button asChild variant="ghost" size="sm">
            <Link href="/organizations">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Link>
          </Button>
        </div>
      </header>

      {/* Banner Image */}
      <div className="relative h-64 md:h-80 overflow-hidden bg-gradient-to-br from-primary/20 to-accent/20">
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
      </div>

      {/* Main Content */}
      <div className="flex-1 -mt-20 relative z-10">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Profile Card */}
          <Card className="mb-8">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-6">
                {/* Profile Image */}
                <div className="flex-shrink-0">
                  <div className="w-32 h-32 rounded-lg bg-primary/10 flex items-center justify-center border-4 border-background shadow-lg">
                    <Globe className="w-16 h-16 text-primary" />
                  </div>
                </div>

                {/* Organization Info */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h1 className="text-3xl font-bold">{organization.name}</h1>
                        {organization.status === "active" && (
                          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                            <CheckCircle2 className="w-4 h-4 text-primary-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Mail className="w-4 h-4" />
                          <span>{organization.email}</span>
                        </div>
                        <Separator orientation="vertical" className="h-4" />
                        <Badge variant="secondary">{organization.category}</Badge>
                        <Separator orientation="vertical" className="h-4" />
                        <span>Criada em {new Date(organization.created_at).getFullYear()}</span>
                      </div>
                    </div>
                    <Button asChild size="lg" className="hidden md:flex">
                      <Link href={`/donate/${organization.id}`}>
                        <Heart className="w-4 h-4 mr-2" />
                        Fazer Doação
                      </Link>
                    </Button>
                  </div>

                  <p className="text-muted-foreground mb-4">{organization.description || "Sem descrição disponível"}</p>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                        <TrendingUp className="w-3 h-3" />
                        <span>Total Recebido (BRL)</span>
                      </div>
                      <p className="font-semibold text-lg">R$ {organization.total_received_brl?.toFixed(2) || "0.00"}</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                        <TrendingUp className="w-3 h-3" />
                        <span>Total Recebido (DOT)</span>
                      </div>
                      <p className="font-semibold text-lg">{organization.total_received_dot?.toFixed(4) || "0.0000"}</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                        <Users className="w-3 h-3" />
                        <span>Doações</span>
                      </div>
                      <p className="font-semibold text-lg">{donations.length}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobile Donate Button */}
              <Button asChild size="lg" className="w-full mt-6 md:hidden">
                <Link href={`/donate/${organization.id}`}>
                  <Heart className="w-4 h-4 mr-2" />
                  Fazer Doação
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Tabs Content */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="about">Sobre</TabsTrigger>
              <TabsTrigger value="impact">Impacto</TabsTrigger>
              <TabsTrigger value="contact">Contato</TabsTrigger>
            </TabsList>

            <TabsContent value="about" className="space-y-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Sobre a Organização</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">
                    {organization.description || "Esta organização ainda não forneceu uma descrição detalhada."}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Estatísticas</CardTitle>
                  <CardDescription>Dados sobre a atuação desta organização</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="text-center">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                        <TrendingUp className="w-6 h-6 text-primary" />
                      </div>
                      <p className="text-2xl font-bold mb-1">R$ {organization.total_received_brl?.toFixed(2) || "0.00"}</p>
                      <p className="text-sm text-muted-foreground">Total Recebido (BRL)</p>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                        <TrendingUp className="w-6 h-6 text-primary" />
                      </div>
                      <p className="text-2xl font-bold mb-1">{organization.total_received_dot?.toFixed(4) || "0.0000"}</p>
                      <p className="text-sm text-muted-foreground">Total Recebido (DOT)</p>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                        <Users className="w-6 h-6 text-primary" />
                      </div>
                      <p className="text-2xl font-bold mb-1">{donations.length}</p>
                      <p className="text-sm text-muted-foreground">Doações Recebidas</p>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                        <CheckCircle2 className="w-6 h-6 text-primary" />
                      </div>
                      <p className="text-2xl font-bold mb-1">
                        {new Date().getFullYear() - new Date(organization.created_at).getFullYear()} anos
                      </p>
                      <p className="text-sm text-muted-foreground">De atuação</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Doações Recentes</CardTitle>
                  <CardDescription>Últimos apoiadores da nossa causa</CardDescription>
                </CardHeader>
                <CardContent>
                  {donations.length === 0 ? (
                    <div className="text-center py-8">
                      <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                      <p className="text-muted-foreground">Nenhuma doação recebida ainda</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {donations.map((donation: any) => (
                        <div key={donation.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <Heart className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-semibold text-sm">
                                {donation.anonymous ? "Doador Anônimo" : donation.donor?.name || "Doador"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(donation.created_at).toLocaleDateString("pt-BR")}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">
                              {donation.amount} {donation.currency}
                            </p>
                            <Badge variant="outline" className="text-xs">
                              {donation.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="impact" className="space-y-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Impacto da Organização</CardTitle>
                  <CardDescription>Transparência completa através da blockchain</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="p-6 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-2xl font-bold">R$ {organization.total_received_brl?.toFixed(2) || "0.00"}</p>
                            <p className="text-sm text-muted-foreground">Total arrecadado em BRL</p>
                          </div>
                        </div>
                      </div>
                      <div className="p-6 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-2xl font-bold">{organization.total_received_dot?.toFixed(4) || "0.0000"} DOT</p>
                            <p className="text-sm text-muted-foreground">Total arrecadado em DOT</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="p-6 rounded-lg bg-muted/50">
                      <p className="text-sm text-muted-foreground mb-2">
                        Todas as doações são registradas na blockchain Polkadot, garantindo transparência total e
                        rastreabilidade de cada centavo doado.
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Os fundos ficam seguros no smart contract até que a organização solicite o saque.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="contact" className="space-y-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Entre em Contato</CardTitle>
                  <CardDescription>Informações para contato com a organização</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-primary mt-0.5" />
                    <div className="flex-1">
                      <p className="font-semibold mb-1">Email</p>
                      <a href={`mailto:${organization.email}`} className="text-sm text-primary hover:underline">
                        {organization.email}
                      </a>
                    </div>
                  </div>

                  {organization.phone && (
                    <>
                      <Separator />
                      <div className="flex items-start gap-3">
                        <Phone className="w-5 h-5 text-primary mt-0.5" />
                        <div className="flex-1">
                          <p className="font-semibold mb-1">Telefone</p>
                          <a href={`tel:${organization.phone}`} className="text-sm text-primary hover:underline">
                            {organization.phone}
                          </a>
                        </div>
                      </div>
                    </>
                  )}

                  {organization.website && (
                    <>
                      <Separator />
                      <div className="flex items-start gap-3">
                        <Globe className="w-5 h-5 text-primary mt-0.5" />
                        <div className="flex-1">
                          <p className="font-semibold mb-1">Website</p>
                          <a
                            href={organization.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary hover:underline flex items-center gap-1"
                          >
                            {organization.website}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    </>
                  )}

                  <Separator />

                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-primary mt-0.5" />
                    <div className="flex-1">
                      <p className="font-semibold mb-1">Carteira Blockchain</p>
                      <p className="text-sm text-muted-foreground font-mono break-all">{organization.wallet_address}</p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-2"
                        onClick={() => {
                          navigator.clipboard.writeText(organization.wallet_address)
                        }}
                      >
                        Copiar Endereço
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
