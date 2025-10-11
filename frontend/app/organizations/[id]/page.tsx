"use client"

import { useState } from "react"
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
} from "lucide-react"

// Mock data - in production this would come from API/database
const organizationDetails = {
  "1": {
    id: "1",
    name: "Instituto Esperança",
    description:
      "Trabalhamos para levar educação de qualidade para crianças em comunidades carentes, oferecendo aulas de reforço, atividades culturais e apoio psicológico.",
    fullDescription:
      "O Instituto Esperança foi fundado em 2018 com a missão de transformar vidas através da educação. Atuamos em 12 comunidades carentes oferecendo aulas de reforço escolar, oficinas de arte e cultura, apoio psicológico e atividades esportivas. Nosso objetivo é garantir que todas as crianças tenham acesso a uma educação de qualidade, independentemente de sua condição socioeconômica.",
    country: "Brasil",
    city: "São Paulo",
    state: "SP",
    address: "Rua das Flores, 123 - Jardim Esperança",
    category: "Educação",
    currency: "BRLA",
    totalReceived: "R$ 45.230",
    totalSent: "R$ 2.150",
    supporters: 127,
    verified: true,
    founded: "2018",
    website: "https://institutoeperanca.org.br",
    email: "contato@institutoesperanca.org.br",
    phone: "+55 11 98765-4321",
    bannerImage: "/children-studying-in-classroom.jpg",
    profileImage: "/education-logo-with-books.jpg",
    impactImages: [
      {
        url: "/children-reading-books-in-library.jpg",
        caption: "Biblioteca comunitária inaugurada com doações",
      },
      {
        url: "/kids-playing-sports-outdoor.jpg",
        caption: "Atividades esportivas para 200+ crianças",
      },
      {
        url: "/art-class-children-painting.jpg",
        caption: "Oficinas de arte e cultura semanais",
      },
      {
        url: "/graduation-ceremony-children.jpg",
        caption: "Formatura de 50 alunos em 2024",
      },
    ],
    achievements: [
      { icon: Users, label: "500+ crianças atendidas", value: "500+" },
      { icon: Award, label: "12 comunidades alcançadas", value: "12" },
      { icon: Target, label: "95% de aprovação escolar", value: "95%" },
      { icon: CheckCircle2, label: "6 anos de atuação", value: "6" },
    ],
    recentDonations: [
      { donor: "João Silva", amount: "R$ 500", date: "2025-01-15" },
      { donor: "Maria Santos", amount: "R$ 250", date: "2025-01-12" },
      { donor: "Doador Anônimo", amount: "R$ 1.000", date: "2025-01-10" },
    ],
  },
  // Add more organizations as needed
}

export default function OrganizationDetailPage({ params }: { params: { id: string } }) {
  const [activeTab, setActiveTab] = useState("about")
  const org = organizationDetails[params.id as keyof typeof organizationDetails]

  if (!org) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold mb-2">Organização não encontrada</h2>
          <p className="text-muted-foreground mb-4">A organização que você procura não existe ou foi removida.</p>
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
      <div className="relative h-64 md:h-80 overflow-hidden">
        <img src={org.bannerImage || "/placeholder.svg"} alt={org.name} className="w-full h-full object-cover" />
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
                  <img
                    src={org.profileImage || "/placeholder.svg"}
                    alt={org.name}
                    className="w-32 h-32 rounded-lg object-cover border-4 border-background shadow-lg"
                  />
                </div>

                {/* Organization Info */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h1 className="text-3xl font-bold">{org.name}</h1>
                        {org.verified && (
                          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                            <CheckCircle2 className="w-4 h-4 text-primary-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          <span>
                            {org.city}, {org.state} - {org.country}
                          </span>
                        </div>
                        <Separator orientation="vertical" className="h-4" />
                        <Badge variant="secondary">{org.category}</Badge>
                        <Separator orientation="vertical" className="h-4" />
                        <span>Fundado em {org.founded}</span>
                      </div>
                    </div>
                    <Button asChild size="lg" className="hidden md:flex">
                      <Link href={`/donate/${org.id}`}>
                        <Heart className="w-4 h-4 mr-2" />
                        Fazer Doação
                      </Link>
                    </Button>
                  </div>

                  <p className="text-muted-foreground mb-4">{org.description}</p>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                        <TrendingUp className="w-3 h-3" />
                        <span>Total Recebido</span>
                      </div>
                      <p className="font-semibold text-lg">{org.totalReceived}</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                        <Users className="w-3 h-3" />
                        <span>Apoiadores</span>
                      </div>
                      <p className="font-semibold text-lg">{org.supporters}</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                        <Heart className="w-3 h-3" />
                        <span>Doações Enviadas</span>
                      </div>
                      <p className="font-semibold text-lg">{org.totalSent}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobile Donate Button */}
              <Button asChild size="lg" className="w-full mt-6 md:hidden">
                <Link href={`/donate/${org.id}`}>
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
                  <CardTitle>Nossa História</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">{org.fullDescription}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Conquistas</CardTitle>
                  <CardDescription>Resultados alcançados com o apoio de nossos doadores</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {org.achievements.map((achievement, index) => {
                      const Icon = achievement.icon
                      return (
                        <div key={index} className="text-center">
                          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                            <Icon className="w-6 h-6 text-primary" />
                          </div>
                          <p className="text-2xl font-bold mb-1">{achievement.value}</p>
                          <p className="text-sm text-muted-foreground">{achievement.label}</p>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Doações Recentes</CardTitle>
                  <CardDescription>Últimos apoiadores da nossa causa</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {org.recentDonations.map((donation, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <Heart className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{donation.donor}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(donation.date).toLocaleDateString("pt-BR")}
                            </p>
                          </div>
                        </div>
                        <p className="font-semibold">{donation.amount}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="impact" className="space-y-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Como suas doações ajudam</CardTitle>
                  <CardDescription>Veja o impacto real das contribuições em nossa comunidade</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    {org.impactImages.map((image, index) => (
                      <div key={index} className="group relative overflow-hidden rounded-lg">
                        <img
                          src={image.url || "/placeholder.svg"}
                          alt={image.caption}
                          className="w-full h-64 object-cover transition-transform group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent flex items-end p-4">
                          <p className="text-sm font-medium text-foreground">{image.caption}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="contact" className="space-y-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Entre em Contato</CardTitle>
                  <CardDescription>Informações para contato e localização</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Endereço</p>
                      <p className="text-sm text-muted-foreground">{org.address}</p>
                      <p className="text-sm text-muted-foreground">
                        {org.city}, {org.state} - {org.country}
                      </p>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-start gap-3">
                    <Globe className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Website</p>
                      <a
                        href={org.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-primary hover:underline flex items-center gap-1"
                      >
                        {org.website}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Email</p>
                      <a href={`mailto:${org.email}`} className="text-sm text-primary hover:underline">
                        {org.email}
                      </a>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-start gap-3">
                    <Users className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Telefone</p>
                      <a href={`tel:${org.phone}`} className="text-sm text-primary hover:underline">
                        {org.phone}
                      </a>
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
