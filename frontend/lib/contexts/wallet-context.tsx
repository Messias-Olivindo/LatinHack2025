"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from "react"
import type { InjectedAccountWithMeta, InjectedExtension } from "@polkadot/extension-inject/types"
import { web3Accounts, web3Enable, web3FromAddress, web3AccountsSubscribe } from "@polkadot/extension-dapp"

interface WalletContextType {
  accounts: InjectedAccountWithMeta[]
  selectedAccount: InjectedAccountWithMeta | null
  isConnected: boolean
  isConnecting: boolean
  isAutoConnecting: boolean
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
  const [isAutoConnecting, setIsAutoConnecting] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [extension, setExtension] = useState<InjectedExtension | null>(null)

  // Auto-connect silently on mount if already authorized
  useEffect(() => {
    const tryAutoConnect = async () => {
      try {
        // Try to enable extension without user interaction
        const extensions = await web3Enable("DonateChain")

        if (extensions.length > 0) {
          // Site is already authorized!
          setExtension(extensions[0])

          // Get accounts
          const allAccounts = await web3Accounts()

          if (allAccounts.length > 0) {
            setAccounts(allAccounts)
            setIsConnected(true)

            // Try to restore last selected account from session
            const savedAddress = sessionStorage.getItem("selectedAccount")
            if (savedAddress) {
              const account = allAccounts.find((acc) => acc.address === savedAddress)
              if (account) {
                setSelectedAccount(account)
              } else if (allAccounts.length > 0) {
                // Saved account not found, select first one
                setSelectedAccount(allAccounts[0])
                sessionStorage.setItem("selectedAccount", allAccounts[0].address)
              }
            } else if (allAccounts.length > 0) {
              // No saved account, select first one
              setSelectedAccount(allAccounts[0])
              sessionStorage.setItem("selectedAccount", allAccounts[0].address)
            }
          }
        }
      } catch (err) {
        // Silent failure - user will need to click "Connect"
        console.debug("Auto-connect failed:", err)
      } finally {
        setIsAutoConnecting(false)
      }
    }

    tryAutoConnect()
  }, [])

  // Subscribe to account changes from extension
  useEffect(() => {
    if (!isConnected) return

    let unsubscribe: (() => void) | undefined

    const subscribeToAccounts = async () => {
      try {
        unsubscribe = await web3AccountsSubscribe((injectedAccounts) => {
          setAccounts(injectedAccounts)

          // If current selected account no longer exists, clear it
          if (selectedAccount && !injectedAccounts.find((acc) => acc.address === selectedAccount.address)) {
            setSelectedAccount(null)
            sessionStorage.removeItem("selectedAccount")
          }

          // If no accounts available, disconnect
          if (injectedAccounts.length === 0) {
            setIsConnected(false)
            setExtension(null)
            setSelectedAccount(null)
            sessionStorage.removeItem("selectedAccount")
          }
        })
      } catch (err) {
        console.error("Failed to subscribe to accounts:", err)
      }
    }

    subscribeToAccounts()

    return () => {
      if (unsubscribe) {
        unsubscribe()
      }
    }
  }, [isConnected, selectedAccount])

  const connectWallet = useCallback(async () => {
    setIsConnecting(true)
    setError(null)

    try {
      // Enable the extension (this will trigger authorization popup if needed)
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

      // Try to restore saved account or select first one
      const savedAddress = sessionStorage.getItem("selectedAccount")
      let accountToSelect: InjectedAccountWithMeta | null = null

      if (savedAddress) {
        accountToSelect = allAccounts.find((acc) => acc.address === savedAddress) || allAccounts[0]
      } else {
        accountToSelect = allAccounts[0]
      }

      if (accountToSelect) {
        setSelectedAccount(accountToSelect)
        sessionStorage.setItem("selectedAccount", accountToSelect.address)
      }
    } catch (err: any) {
      setError(err.message || "Erro ao conectar carteira")
      setIsConnected(false)
      setAccounts([])
      setExtension(null)
      throw err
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
    sessionStorage.removeItem("selectedAccount")
  }, [])

  const selectAccount = useCallback((account: InjectedAccountWithMeta) => {
    setSelectedAccount(account)
    sessionStorage.setItem("selectedAccount", account.address)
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
    isAutoConnecting,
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
