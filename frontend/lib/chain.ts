import { ApiPromise, WsProvider } from "@polkadot/api"
import { ContractPromise } from "@polkadot/api-contract"
import abi from "@/contracts/ABI/smart_contracts.json"
import { web3Enable, web3FromAddress } from "@polkadot/extension-dapp"

let _api: ApiPromise | null = null
let _contract: ContractPromise | null = null

export async function getApi() {
  if (_api) return _api
  const ws = process.env.NEXT_PUBLIC_PASEO_WS_ENDPOINT as string
  if (!ws) throw new Error("NEXT_PUBLIC_PASEO_WS_ENDPOINT não configurado")
  const provider = new WsProvider(ws)
  _api = await ApiPromise.create({ provider })
  return _api
}

export async function getContract() {
  if (_contract) return _contract
  const api = await getApi()
  const address = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as string
  if (!address) throw new Error("NEXT_PUBLIC_CONTRACT_ADDRESS não configurado")
  _contract = new ContractPromise(api, abi as any, address)
  return _contract
}

// Helpers de unidade/saldo
export function formatUnits(value: bigint, decimals: number): string {
  const s = value.toString()
  if (decimals === 0) return s
  const pad = decimals - (s.length - Math.max(s.length - decimals, 0))
  const intPart = s.length > decimals ? s.slice(0, s.length - decimals) : "0"
  const fracPart = s.length > decimals ? s.slice(s.length - decimals) : s.padStart(decimals, "0")
  const fracTrimmed = fracPart.replace(/0+$/, "")
  return fracTrimmed.length ? `${intPart}.${fracTrimmed}` : intPart
}

export async function getTokenInfo() {
  const api = await getApi()
  const decimals = api.registry.chainDecimals?.[0] ?? 12
  const symbol = api.registry.chainTokens?.[0] ?? "DOT"
  return { decimals, symbol }
}

export function toPlanck(amountDot: number, decimals: number): bigint {
  const [i, f = ""] = String(amountDot).split(".")
  const frac = (f + "0".repeat(decimals)).slice(0, decimals)
  return BigInt(`${i}${frac}`)
}

export async function getExistentialDeposit(): Promise<bigint> {
  const api = await getApi()
  // pallet-balances ExistentialDeposit
  const edConst = (api.consts as any)?.balances?.existentialDeposit
  // fallback: 1/10^decimals
  if (!edConst) {
    const { decimals } = await getTokenInfo()
    const d = Math.max(0, decimals - 1)
    const pow10 = (n: number) => {
      let r = BigInt(1)
      const ten = BigInt(10)
      for (let i = 0; i < n; i++) r *= ten
      return r
    }
    return pow10(d)
  }
  return BigInt((edConst as any).toString())
}

export async function getAccountBalance(
  address: string
): Promise<{ free: bigint; reserved: bigint; miscFrozen: bigint; feeFrozen: bigint }> {
  const api = await getApi()
  const acc: any = await api.query.system.account(address)
  const data: any = acc?.data || {}
  const free = BigInt(data?.free?.toString?.() ?? "0")
  const reserved = BigInt(data?.reserved?.toString?.() ?? "0")
  // Algumas redes usam miscFrozen/feeFrozen; outras usam apenas 'frozen'
  const miscFrozen = BigInt(
    data?.miscFrozen?.toString?.() ?? data?.frozen?.toString?.() ?? "0"
  )
  const feeFrozen = BigInt(data?.feeFrozen?.toString?.() ?? "0")
  return { free, reserved, miscFrozen, feeFrozen }
}

export async function ensureSufficientBalance(params: {
  address: string
  amountPlanck: bigint
  extraBufferPlanck?: bigint
}): Promise<{ ok: true } | { ok: false; reason: string; details?: any }> {
  const { address, amountPlanck, extraBufferPlanck = BigInt(0) } = params
  const [{ free, miscFrozen }, ed] = await Promise.all([
    getAccountBalance(address),
    getExistentialDeposit(),
  ])

  const spendable = free - miscFrozen
  const needed = amountPlanck + extraBufferPlanck

  if (spendable <= BigInt(0)) {
    return { ok: false, reason: "Sem saldo livre para gastar" }
  }

  if (spendable < needed) {
    return { ok: false, reason: "Saldo insuficiente para cobrir valor e taxas", details: { spendable: spendable.toString(), needed: needed.toString(), ed: ed.toString() } }
  }

  // Também garantir que após a transferência, o saldo remanescente não fique abaixo do ED
  const remaining = spendable - needed
  if (remaining < ed) {
    return { ok: false, reason: "Saldo ficaria abaixo do Existential Deposit (ED) após a transação" }
  }

  return { ok: true }
}

export async function donateWithExtension(params: {
  fromAddress: string
  toAddress: string
  amountDot: number
  message?: string
}) {
  const { fromAddress, toAddress, amountDot, message } = params
  await web3Enable("DonateChain")
  const injector = await web3FromAddress(fromAddress)
  const api = await getApi()
  const contract = await getContract()

  const decimals = api.registry.chainDecimals?.[0] ?? 12
  const [i, f = ""] = String(amountDot).split(".")
  const frac = (f + "0".repeat(decimals)).slice(0, decimals)
  const value = BigInt(`${i}${frac}`)

  // Checagem de saldo antes de simular
  const balanceCheck = await ensureSufficientBalance({ address: fromAddress, amountPlanck: value, extraBufferPlanck: BigInt(10_000_000_000) })
  if (!balanceCheck.ok) {
    throw new Error(`Saldo insuficiente: ${balanceCheck.reason}`)
  }

  const optMessage = message && message.length > 0 ? message : null

  // Gas alto para simulação
  const makeMaxGas = () => {
    try {
      const refTime = "1000000000000"
      const proofSize = "1048576"
      return (api.registry as any).createType("WeightV2", { refTime, proofSize })
    } catch {
      return -1 as any
    }
  }
  const simGas = makeMaxGas()

  const sim = await (contract.query as any).donate(
    fromAddress,
    { value, gasLimit: simGas },
    toAddress,
    optMessage
  )
  const { gasRequired, result } = sim
  if ((result as any).isErr) {
    const err = (result as any).asErr
    let msg = err.toString?.()
    try {
      if ((err as any).isModule) {
        const api = await getApi()
        const decoded: any = (api.registry as any).findMetaError((err as any).asModule)
        msg = `${decoded.section}.${decoded.name}: ${decoded.docs?.join(" ")}`
      }
    } catch {}
    throw new Error(`Simulação donate falhou: ${msg}`)
  }

  const gasLimit: any = (gasRequired as any).muln ? (gasRequired as any).muln(2) : gasRequired

  return new Promise<string>(async (resolve, reject) => {
    try {
      const tx = (contract.tx as any).donate({ value, gasLimit }, toAddress, optMessage)
      const unsub = await tx.signAndSend(fromAddress, { signer: injector.signer }, (status: any) => {
        if (status.dispatchError) {
          unsub && unsub()
          return reject(new Error(status.dispatchError.toString()))
        }
        if (status.status?.isInBlock || status.status?.isFinalized) {
          const hash = tx.hash.toHex()
          unsub && unsub()
          return resolve(hash)
        }
      })
    } catch (e: any) {
      reject(e)
    }
  })
}

export async function registerOrganizationWithExtension(fromAddress: string, name: string): Promise<string> {
  await web3Enable("DonateChain")
  const injector = await web3FromAddress(fromAddress)
  const api = await getApi()
  const contract = await getContract()

  // Pré-checagem: evitar tentativa se já estiver registrada
  try {
    const already = await isOrganizationRegistered(fromAddress, fromAddress)
    if (already) {
      throw new Error("Esta conta já está registrada como organização no contrato.")
    }
  } catch (_) {
    // ignore erros de checagem, prossegue para simular
  }

  // Prepara um gasLimit generoso para a simulação (WeightV2). Fallback para -1 se necessário.
  const makeMaxGas = () => {
    try {
      const refTime = "1000000000000" // 1e12
      const proofSize = "1048576" // 1 MiB
      return (api.registry as any).createType("WeightV2", { refTime, proofSize })
    } catch {
      return -1 as any
    }
  }
  const simGas = makeMaxGas()

  const { gasRequired, storageDeposit, result } =
    (await (contract.query as any).registerOrganization?.(fromAddress, { value: 0, gasLimit: simGas }, name)) ||
    (await (contract.query as any).register_organization(fromAddress, { value: 0, gasLimit: simGas }, name))

  if (!(result as any)?.isOk) {
    const errAny: any = (result as any)?.asErr
    let msg = errAny?.toString?.() || JSON.stringify((result as any)?.toHuman?.())
    try {
      if (errAny?.isModule) {
        const decoded: any = (api.registry as any).findMetaError(errAny.asModule)
        msg = `${decoded.section}.${decoded.name}: ${decoded.docs?.join(" ")}`
      }
    } catch {}
    throw new Error(`Falha na simulação: ${msg}`)
  }

  const gasLimit = (gasRequired as any).muln ? (gasRequired as any).muln(2) : gasRequired
  const storageDepositLimit = (storageDeposit as any)?.isCharge ? (storageDeposit as any).asCharge : null

  const tx = ((contract.tx as any).registerOrganization || (contract.tx as any).register_organization)(
    { value: 0, gasLimit, storageDepositLimit },
    name
  )

  return new Promise(async (resolve, reject) => {
    try {
      const unsub = await tx.signAndSend(fromAddress, { signer: injector.signer }, ({ status, dispatchError }: any) => {
        if (dispatchError) {
          let message = dispatchError.toString()
          if ((dispatchError as any).isModule) {
            const decoded: any = (api.registry as any).findMetaError((dispatchError as any).asModule)
            message = `${decoded.section}.${decoded.name}: ${decoded.docs?.join(" ")}`
          }
          unsub && unsub()
          return reject(new Error(message))
        }
        if (status.isFinalized) {
          const hash = tx.hash.toHex()
          unsub && unsub()
          resolve(hash)
        }
      })
    } catch (e) {
      reject(e)
    }
  })
}

export async function isOrganizationRegistered(fromAddress: string, organizationAddress: string): Promise<boolean> {
  const contract = await getContract()
  const { result, output } =
    (await (contract.query as any).isOrganizationRegistered?.(fromAddress, { value: 0, gasLimit: -1 }, organizationAddress)) ||
    (await (contract.query as any).is_organization_registered(fromAddress, { value: 0, gasLimit: -1 }, organizationAddress))

  if ((result as any).isErr) {
    return false
  }

  const outJson: any = (output as any)?.toJSON?.()
  if (outJson && typeof outJson === "object" && "ok" in outJson) {
    return Boolean(outJson.ok)
  }
  const outHuman: any = (output as any)?.toHuman?.()
  if (typeof outHuman === "boolean") return outHuman
  return Boolean(outHuman)
}
