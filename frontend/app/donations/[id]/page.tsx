"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Loader2, ArrowLeft, Heart, ExternalLink, Shield } from "lucide-react"
import { donationsService } from "@/lib/services/donations.service"

export default function DonationDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const [donation, setDonation] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchDonation() {
      try {
        if (!params?.id) return
        setLoading(true)
        setError(null)
        const data = await donationsService.getById(params.id as string)
        setDonation(data)
      } catch (e: any) {
        setError(e?.message || "Não foi possível carregar a doação")
      } finally {
        setLoading(false)
      }
    }
    fetchDonation()
  }, [params?.id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Carregando detalhes da doação...</p>
        </div>
      </div>
    )
  }

  if (error || !donation) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-12 pb-12 text-center">
            <Heart className="w-12 h-12 text-destructive mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Doação não encontrada</h2>
            <p className="text-muted-foreground mb-6">{error || "A doação que você procura não existe."}</p>
            <Button onClick={() => router.push("/dashboard/investor")}>Voltar ao histórico</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const org = donation.organization
  const donor = donation.donor

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <div className="py-6 px-4">
        <div className="container mx-auto max-w-3xl">
          <Link
            href="/dashboard/investor"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar ao histórico
          </Link>

          <Card>
            <CardHeader>
              <CardTitle>Detalhes da Doação</CardTitle>
              <CardDescription>Informações completas sobre esta transação</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Valor</p>
                  <p className="text-2xl font-bold">{donation.amount} {donation.currency}</p>
                </div>
                <Badge variant={donation.status === 'confirmed' ? 'default' : 'outline'}>
                  {donation.status === 'confirmed' ? 'Confirmada' : donation.status}
                </Badge>
              </div>

              <Separator />

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Organização</p>
                  {org ? (
                    <Link href={`/organizations/${org.id}`} className="font-semibold hover:underline">
                      {org.name}
                    </Link>
                  ) : (
                    <p className="font-semibold">Organização</p>
                  )}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Data</p>
                  <p className="font-semibold">
                    {new Date(donation.created_at).toLocaleString("pt-BR")}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Valor (BRL)</p>
                  <p className="font-semibold">R$ {Number(donation.amount_brl).toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Valor (DOT)</p>
                  <p className="font-semibold">{Number(donation.amount_dot).toFixed(4)} DOT</p>
                </div>
              </div>

              {donation.message && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Mensagem</p>
                  <p className="italic">"{donation.message}"</p>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-muted-foreground">Hash da Transação</p>
                  <Button variant="ghost" size="sm" className="h-auto p-0 text-primary hover:bg-transparent" onClick={() => {
                    if (donation.transaction_hash) {
                      navigator.clipboard.writeText(donation.transaction_hash)
                    }
                  }}>
                    Copiar
                  </Button>
                </div>
                <div className="p-3 rounded bg-muted text-xs font-mono break-all">
                  {donation.transaction_hash || "-"}
                </div>
                <div className="mt-2">
                  <Button variant="outline" size="sm" className="bg-transparent" disabled>
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Ver no Explorer (em breve)
                  </Button>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-lg border border-primary/20">
                <Shield className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div className="text-left text-sm">
                  <p className="font-medium text-foreground mb-1">Transação verificada na blockchain</p>
                  <p className="text-muted-foreground">Sua doação é transparente e auditável.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <Button asChild variant="outline" className="bg-transparent">
                  <Link href="/organizations">Doar novamente</Link>
                </Button>
                <Button onClick={() => router.push("/dashboard/investor")}>Ir ao meu histórico</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
