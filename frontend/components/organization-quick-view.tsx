"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { MapPin, TrendingUp, Users, Heart, ExternalLink, CheckCircle2, Globe, Mail } from "lucide-react"
import Link from "next/link"

interface OrganizationQuickViewProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  organization: {
    id: string
    name: string
    description?: string
    email: string
    category: string
    website?: string
    total_received_brl: number
    total_received_dot: number
    status: "active" | "inactive"
    logo_url?: string
  }
}

export function OrganizationQuickView({ open, onOpenChange, organization }: OrganizationQuickViewProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start gap-4">
            {organization.logo_url ? (
              <img
                src={organization.logo_url}
                alt={organization.name}
                className="w-16 h-16 rounded-lg object-cover"
              />
            ) : (
              <div className="w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center">
                <Globe className="w-8 h-8 text-primary" />
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <DialogTitle className="text-2xl">{organization.name}</DialogTitle>
                {organization.status === "active" && (
                  <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <CheckCircle2 className="w-3 h-3 text-primary-foreground" />
                  </div>
                )}
              </div>
              <DialogDescription className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1">
                  <Mail className="w-3 h-3" />
                  <span>{organization.email}</span>
                </div>
                <Separator orientation="vertical" className="h-4" />
                <Badge variant="secondary" className="text-xs">
                  {organization.category}
                </Badge>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Description */}
          <div>
            <h4 className="font-semibold mb-2">Sobre a Organização</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {organization.description || "Esta organização ainda não forneceu uma descrição."}
            </p>
          </div>

          <Separator />

          {/* Statistics */}
          <div>
            <h4 className="font-semibold mb-3">Estatísticas</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>Total (BRL)</span>
                </div>
                <p className="font-semibold">R$ {organization.total_received_brl.toFixed(2)}</p>
              </div>
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>Total (DOT)</span>
                </div>
                <p className="font-semibold">{organization.total_received_dot.toFixed(4)} DOT</p>
              </div>
            </div>
          </div>

          {organization.website && (
            <>
              <Separator />
              <div>
                <h4 className="font-semibold mb-2">Website</h4>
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
            </>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button asChild variant="outline" className="flex-1 bg-transparent">
              <Link href={`/organizations/${organization.id}`}>
                <ExternalLink className="w-4 h-4 mr-2" />
                Ver Perfil Completo
              </Link>
            </Button>
            <Button asChild className="flex-1">
              <Link href={`/donate/${organization.id}`}>
                <Heart className="w-4 h-4 mr-2" />
                Fazer Doação
              </Link>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
