"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from "react"
import type { InjectedAccountWithMeta, InjectedExtension } from "@polkadot/extension-inject/types"
import { web3Accounts, web3Enable, web3FromAddress } from "@polkadot/extension-dapp"

interface WalletContextType {
  accounts: InjectedAccountWithMeta[]
  selectedAccount: InjectedAccountWithMeta | null
  isConnected: boolean
  isConnecting: boolean
  error: string | null
  extension: InjectedExtension | null
  connectWallet: () => Promise<void>
  disconnectWallet: () => void
  selectAccount: (account: InjectedAccountWithMeta) => void
  signAndSend: (address: string, transaction: any) => Promise<any>
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [accounts, setAccounts] = useState<InjectedAccountWithMeta[]>([])
  const [selectedAccount, setSelectedAccount] = useState<InjectedAccountWithMeta | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [extension, setExtension] = useState<InjectedExtension | null>(null)

  // Check if wallet is already connected on mount
  useEffect(() => {
    const checkConnection = async () => {
      const savedAccount = localStorage.getItem("selectedAccount")
      if (savedAccount) {
        try {
          await connectWallet()
          const parsed = JSON.parse(savedAccount)
          const account = accounts.find((acc) => acc.address === parsed.address)
          if (account) {
            setSelectedAccount(account)
          }
        } catch (err) {
          console.error("Failed to restore connection:", err)
        }
      }
    }
    checkConnection()
  }, [])

  const connectWallet = useCallback(async () => {
    setIsConnecting(true)
    setError(null)

    try {
      // Enable the extension
      const extensions = await web3Enable("DonateChain")

      if (extensions.length === 0) {
        throw new Error(
          "Nenhuma extensão de carteira Polkadot detectada. Instale Polkadot.js, Talisman ou SubWallet."
        )
      }

      setExtension(extensions[0])

      // Get all accounts
      const allAccounts = await web3Accounts()

      if (allAccounts.length === 0) {
        throw new Error("Nenhuma conta encontrada na carteira. Crie uma conta primeiro.")
      }

      setAccounts(allAccounts)
      setIsConnected(true)

      // Auto-select first account if none selected
      if (!selectedAccount && allAccounts.length > 0) {
        setSelectedAccount(allAccounts[0])
        localStorage.setItem("selectedAccount", JSON.stringify(allAccounts[0]))
      }
    } catch (err: any) {
      setError(err.message || "Erro ao conectar carteira")
      setIsConnected(false)
    } finally {
      setIsConnecting(false)
    }
  }, [selectedAccount])

  const disconnectWallet = useCallback(() => {
    setAccounts([])
    setSelectedAccount(null)
    setIsConnected(false)
    setExtension(null)
    setError(null)
    localStorage.removeItem("selectedAccount")
  }, [])

  const selectAccount = useCallback((account: InjectedAccountWithMeta) => {
    setSelectedAccount(account)
    localStorage.setItem("selectedAccount", JSON.stringify(account))
  }, [])

  const signAndSend = useCallback(
    async (address: string, transaction: any) => {
      if (!selectedAccount) {
        throw new Error("Nenhuma conta selecionada")
      }

      try {
        const injector = await web3FromAddress(address)
        const signedTransaction = await transaction.signAndSend(address, { signer: injector.signer })
        return signedTransaction
      } catch (err: any) {
        throw new Error(`Erro ao assinar transação: ${err.message}`)
      }
    },
    [selectedAccount]
  )

  const value: WalletContextType = {
    accounts,
    selectedAccount,
    isConnected,
    isConnecting,
    error,
    extension,
    connectWallet,
    disconnectWallet,
    selectAccount,
    signAndSend,
  }

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider")
  }
  return context
}
