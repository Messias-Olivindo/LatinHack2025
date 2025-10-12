"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Globe, Search, MapPin, Heart, TrendingUp, Users, Loader2 } from "lucide-react"
import { organizationsService, type Organization } from "@/lib/services/organizations.service"

export default function OrganizationsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch organizations from API
  useEffect(() => {
    async function fetchOrganizations() {
      try {
        setLoading(true)
        const params: any = { limit: 100, status: "active" }
        if (categoryFilter !== "all") params.category = categoryFilter
        if (searchQuery) params.search = searchQuery

        const result = await organizationsService.getAll(params)
        setOrganizations(result.organizations || [])
      } catch (err: any) {
        setError(err.message || "Erro ao carregar organizações")
      } finally {
        setLoading(false)
      }
    }

    fetchOrganizations()
  }, [categoryFilter, searchQuery])

  const filteredOrganizations = organizations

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

          {loading ? (
            <div className="text-center py-12">
              <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
              <p className="text-muted-foreground">Carregando organizações...</p>
            </div>
          ) : error ? (
            <Card className="p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-destructive" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Erro ao carregar organizações</h3>
              <p className="text-muted-foreground mb-4">{error}</p>
              <Button onClick={() => window.location.reload()}>Tentar Novamente</Button>
            </Card>
          ) : filteredOrganizations.length === 0 ? (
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
                      <Badge variant={org.status === "active" ? "default" : "secondary"} className="mb-2">
                        {org.category}
                      </Badge>
                      {org.status === "active" && (
                        <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                          <span className="text-primary-foreground text-xs">✓</span>
                        </div>
                      )}
                    </div>
                    <CardTitle className="text-xl">{org.name}</CardTitle>
                    <CardDescription className="flex items-center gap-1 text-sm">
                      <MapPin className="w-3 h-3" />
                      {org.email}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="text-sm text-muted-foreground line-clamp-3">{org.description || "Sem descrição disponível"}</p>

                    <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-border">
                      <div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                          <TrendingUp className="w-3 h-3" />
                          <span>Total (BRL)</span>
                        </div>
                        <p className="font-semibold text-sm">R$ {org.total_received_brl?.toFixed(2) || "0.00"}</p>
                      </div>
                      <div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                          <TrendingUp className="w-3 h-3" />
                          <span>Total (DOT)</span>
                        </div>
                        <p className="font-semibold text-sm">{org.total_received_dot?.toFixed(4) || "0.0000"}</p>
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
