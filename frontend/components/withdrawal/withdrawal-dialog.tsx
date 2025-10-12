"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Loader2, CheckCircle2, DollarSign } from "lucide-react"
import { useWallet } from "@/lib/contexts/wallet-context"
import { withdrawalsService } from "@/lib/services/withdrawals.service"
import type { Organization } from "@/lib/services/organizations.service"

interface WithdrawalDialogProps {
  organization: Organization
  onSuccess?: () => void
}

export function WithdrawalDialog({ organization, onSuccess }: WithdrawalDialogProps) {
  const { selectedAccount } = useWallet()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const [formData, setFormData] = useState({
    amount: "",
    currency: "BRL" as "BRL" | "DOT",
    bankName: "",
    accountType: "corrente" as "corrente" | "poupanca",
    agency: "",
    account: "",
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      // Validations
      const amount = Number.parseFloat(formData.amount)
      if (isNaN(amount) || amount <= 0) {
        throw new Error("Valor inválido")
      }

      const availableBalance = formData.currency === "BRL" ? organization.balance_brl : organization.balance_dot

      if (amount > availableBalance) {
        throw new Error(`Saldo insuficiente. Disponível: ${availableBalance.toFixed(formData.currency === "BRL" ? 2 : 4)} ${formData.currency}`)
      }

      if (!formData.bankName || !formData.agency || !formData.account) {
        throw new Error("Preencha todos os dados bancários")
      }

      if (!selectedAccount) {
        throw new Error("Carteira não conectada")
      }

      // Create withdrawal request
      await withdrawalsService.create({
        organization_wallet_address: selectedAccount.address,
        amount,
        currency: formData.currency,
        bank_account_info: {
          bank_name: formData.bankName,
          account_type: formData.accountType,
          agency: formData.agency,
          account: formData.account,
        },
      })

      setSuccess(true)

      // Reset form after 2 seconds and close dialog
      setTimeout(() => {
        setOpen(false)
        setSuccess(false)
        setFormData({
          amount: "",
          currency: "BRL",
          bankName: "",
          accountType: "corrente",
          agency: "",
          account: "",
        })
        if (onSuccess) {
          onSuccess()
        }
      }, 2000)
    } catch (err: any) {
      setError(err.message || "Erro ao solicitar saque")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <DollarSign className="w-4 h-4" />
          Solicitar Saque
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Solicitar Saque</DialogTitle>
          <DialogDescription>
            Transfira seus fundos recebidos para sua conta bancária
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="text-center py-6">
            <CheckCircle2 className="w-16 h-16 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Solicitação Enviada!</h3>
            <p className="text-sm text-muted-foreground">
              Seu saque será processado em até 2 dias úteis
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Amount and Currency */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">
                  Valor <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={(e) => handleInputChange("amount", e.target.value)}
                  step="0.01"
                  min="0"
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Moeda</Label>
                <Select
                  value={formData.currency}
                  onValueChange={(value) => handleInputChange("currency", value)}
                  disabled={loading}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BRL">BRL</SelectItem>
                    <SelectItem value="DOT">DOT</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Available Balance */}
            <div className="bg-muted p-3 rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">Saldo Disponível</p>
              <p className="font-semibold">
                {formData.currency === "BRL"
                  ? `R$ ${organization.balance_brl?.toFixed(2) || "0.00"}`
                  : `${organization.balance_dot?.toFixed(4) || "0.0000"} DOT`}
              </p>
            </div>

            {/* Bank Info */}
            <div className="space-y-2">
              <Label htmlFor="bankName">
                Banco <span className="text-destructive">*</span>
              </Label>
              <Input
                id="bankName"
                placeholder="Ex: Banco do Brasil, Nubank, Inter"
                value={formData.bankName}
                onChange={(e) => handleInputChange("bankName", e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="accountType">Tipo de Conta</Label>
              <Select
                value={formData.accountType}
                onValueChange={(value) => handleInputChange("accountType", value)}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="corrente">Conta Corrente</SelectItem>
                  <SelectItem value="poupanca">Conta Poupança</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="agency">
                  Agência <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="agency"
                  placeholder="0000"
                  value={formData.agency}
                  onChange={(e) => handleInputChange("agency", e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="account">
                  Conta <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="account"
                  placeholder="00000-0"
                  value={formData.account}
                  onChange={(e) => handleInputChange("account", e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processando...
                  </>
                ) : (
                  "Confirmar Saque"
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
