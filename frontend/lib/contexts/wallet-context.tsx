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
  connectWallet: (skipAutoSelect?: boolean) => Promise<void>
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
  const [isInitialized, setIsInitialized] = useState(false)

  // Check if wallet is already connected on mount (initial load)
  useEffect(() => {
    const initializeWallet = async () => {
      const savedAccount = localStorage.getItem("selectedAccount")
      if (savedAccount) {
        try {
          // Try to connect without auto-selecting first account
          await connectWallet(true)
        } catch (err) {
          console.error("Failed to restore connection:", err)
          // Clean up localStorage if connection fails
          localStorage.removeItem("selectedAccount")
        }
      }
      setIsInitialized(true)
    }
    initializeWallet()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Restore selected account when accounts are loaded
  useEffect(() => {
    if (!isInitialized || accounts.length === 0) return

    const savedAccount = localStorage.getItem("selectedAccount")
    if (savedAccount) {
      try {
        const parsed = JSON.parse(savedAccount)
        const account = accounts.find((acc) => acc.address === parsed.address)

        if (account) {
          // Restore the saved account
          setSelectedAccount(account)
        } else {
          // Account no longer exists, clean up and select first available
          console.warn("Saved account not found, selecting first account")
          localStorage.removeItem("selectedAccount")
          if (accounts.length > 0) {
            setSelectedAccount(accounts[0])
            localStorage.setItem("selectedAccount", JSON.stringify(accounts[0]))
          }
        }
      } catch (err) {
        console.error("Failed to parse saved account:", err)
        localStorage.removeItem("selectedAccount")
      }
    }
  }, [accounts, isInitialized])

  const connectWallet = useCallback(async (skipAutoSelect: boolean = false) => {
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

      // Auto-select first account only if not skipped and no account is selected
      if (!skipAutoSelect && !selectedAccount && allAccounts.length > 0) {
        setSelectedAccount(allAccounts[0])
        localStorage.setItem("selectedAccount", JSON.stringify(allAccounts[0]))
      }
    } catch (err: any) {
      setError(err.message || "Erro ao conectar carteira")
      setIsConnected(false)
      // Clean up on error
      setAccounts([])
      setExtension(null)
      throw err // Re-throw to be handled by caller
    } finally {
      setIsConnecting(false)
    }
  }, [])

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
