"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Globe, Search, MapPin, Heart, TrendingUp, Users } from "lucide-react"

// Mock data for organizations
const mockOrganizations = [
  {
    id: "1",
    name: "Instituto Esperança",
    description:
      "Trabalhamos para levar educação de qualidade para crianças em comunidades carentes, oferecendo aulas de reforço, atividades culturais e apoio psicológico.",
    country: "Brasil",
    category: "Educação",
    currency: "BRLA",
    totalReceived: "R$ 45.230",
    supporters: 127,
    verified: true,
  },
  {
    id: "2",
    name: "Green Earth Foundation",
    description:
      "Dedicated to environmental conservation and reforestation projects across Latin America. We plant trees and educate communities about sustainability.",
    country: "Colômbia",
    category: "Meio Ambiente",
    currency: "USDC",
    totalReceived: "$12,450",
    supporters: 89,
    verified: true,
  },
  {
    id: "3",
    name: "Saúde Para Todos",
    description:
      "Fornecemos atendimento médico gratuito e medicamentos para famílias de baixa renda, além de campanhas de prevenção e educação em saúde.",
    country: "Brasil",
    category: "Saúde",
    currency: "BRLA",
    totalReceived: "R$ 78.900",
    supporters: 234,
    verified: true,
  },
  {
    id: "4",
    name: "Animal Rescue Mexico",
    description:
      "We rescue, rehabilitate, and rehome abandoned animals. Our mission is to reduce animal suffering and promote responsible pet ownership.",
    country: "México",
    category: "Proteção Animal",
    currency: "USDT",
    totalReceived: "$8,320",
    supporters: 56,
    verified: false,
  },
  {
    id: "5",
    name: "Arte e Cultura Viva",
    description:
      "Promovemos acesso à arte e cultura em periferias através de oficinas gratuitas de música, teatro, dança e artes visuais para jovens.",
    country: "Brasil",
    category: "Cultura",
    currency: "BRLA",
    totalReceived: "R$ 23.450",
    supporters: 67,
    verified: true,
  },
  {
    id: "6",
    name: "Food for All",
    description:
      "Fighting hunger by distributing meals to homeless people and low-income families. We also run community kitchens and food education programs.",
    country: "Argentina",
    category: "Combate à Pobreza",
    currency: "USDC",
    totalReceived: "$15,670",
    supporters: 143,
    verified: true,
  },
]

export default function OrganizationsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [countryFilter, setCountryFilter] = useState("all")

  const filteredOrganizations = mockOrganizations.filter((org) => {
    const matchesSearch =
      org.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      org.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === "all" || org.category === categoryFilter
    const matchesCountry = countryFilter === "all" || org.country === countryFilter

    return matchesSearch && matchesCategory && matchesCountry
  })

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Globe className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-xl">DonateChain</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/organizations" className="text-sm font-medium text-foreground">
              Organizações
            </Link>
            <Link href="/auth/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Entrar
            </Link>
            <Button asChild size="sm">
              <Link href="/auth/register?type=investor">Começar a Doar</Link>
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-muted/30 py-12 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Organizações que precisam de você</h1>
          <p className="text-lg text-muted-foreground mb-8">
            Descubra projetos sociais transparentes e faça sua doação via blockchain
          </p>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4 max-w-3xl mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar organizações..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas Categorias</SelectItem>
                <SelectItem value="Educação">Educação</SelectItem>
                <SelectItem value="Saúde">Saúde</SelectItem>
                <SelectItem value="Meio Ambiente">Meio Ambiente</SelectItem>
                <SelectItem value="Combate à Pobreza">Combate à Pobreza</SelectItem>
                <SelectItem value="Proteção Animal">Proteção Animal</SelectItem>
                <SelectItem value="Cultura">Cultura</SelectItem>
              </SelectContent>
            </Select>
            <Select value={countryFilter} onValueChange={setCountryFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="País" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos Países</SelectItem>
                <SelectItem value="Brasil">Brasil</SelectItem>
                <SelectItem value="Argentina">Argentina</SelectItem>
                <SelectItem value="México">México</SelectItem>
                <SelectItem value="Colômbia">Colômbia</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* Organizations Grid */}
      <section className="flex-1 py-12 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-muted-foreground">
              {filteredOrganizations.length}{" "}
              {filteredOrganizations.length === 1 ? "organização encontrada" : "organizações encontradas"}
            </p>
          </div>

          {filteredOrganizations.length === 0 ? (
            <Card className="p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Nenhuma organização encontrada</h3>
              <p className="text-muted-foreground">Tente ajustar seus filtros de busca</p>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOrganizations.map((org) => (
                <Card key={org.id} className="flex flex-col hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <Badge variant={org.verified ? "default" : "secondary"} className="mb-2">
                        {org.category}
                      </Badge>
                      {org.verified && (
                        <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                          <span className="text-primary-foreground text-xs">✓</span>
                        </div>
                      )}
                    </div>
                    <CardTitle className="text-xl">{org.name}</CardTitle>
                    <CardDescription className="flex items-center gap-1 text-sm">
                      <MapPin className="w-3 h-3" />
                      {org.country}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="text-sm text-muted-foreground line-clamp-3">{org.description}</p>

                    <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-border">
                      <div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                          <TrendingUp className="w-3 h-3" />
                          <span>Total Recebido</span>
                        </div>
                        <p className="font-semibold text-sm">{org.totalReceived}</p>
                      </div>
                      <div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                          <Users className="w-3 h-3" />
                          <span>Apoiadores</span>
                        </div>
                        <p className="font-semibold text-sm">{org.supporters}</p>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex gap-2">
                    <Button asChild variant="outline" className="flex-1 bg-transparent">
                      <Link href={`/organizations/${org.id}`}>Ver Detalhes</Link>
                    </Button>
                    <Button asChild className="flex-1">
                      <Link href={`/donate/${org.id}`}>
                        <Heart className="w-4 h-4 mr-2" />
                        Doar
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4 bg-card">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>© 2025 DonateChain. Transformando doações com blockchain.</p>
        </div>
      </footer>
    </div>
  )
}
