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
  // Verifica rede esperada (opcional)
  try {
    const expected = process.env.NEXT_PUBLIC_EXPECTED_CHAIN
    if (expected) {
      const chain = await _api.rpc.system.chain()
      const chainName = chain.toString()
      if (!chainName.toLowerCase().includes(expected.toLowerCase())) {
        throw new Error(`Conectado à rede '${chainName}', mas era esperado '${expected}'. Verifique o endpoint WebSocket.`)
      }
    }
  } catch (e) {
    // se falhar leitura do chain, repassa o erro
    throw e
  }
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

export function getContractAddress(): string {
  const address = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as string
  if (!address) throw new Error("NEXT_PUBLIC_CONTRACT_ADDRESS não configurado")
  return address
}
function buildWeightV2(api: ApiPromise, refTime: string, proofSize: string): any {
  try {
    return (api.registry as any).createType("WeightV2", { refTime, proofSize })
  } catch {
    return -1 as any
  }
}

async function simulateRegister(
  api: ApiPromise,
  contract: ContractPromise,
  fromAddress: string,
  name: string
) {
  const attempts = [
    buildWeightV2(api, "1000000000000000", "16777216"), // 1e15 refTime, 16MiB
    buildWeightV2(api, "2000000000000000", "33554432"), // 2e15, 32MiB
    -1 as any,
  ]
  let lastErr: any = null
  for (const gas of attempts) {
    const res =
      (await (contract.query as any).registerOrganization?.(fromAddress, { value: 0, gasLimit: gas }, name)) ||
      (await (contract.query as any).register_organization(fromAddress, { value: 0, gasLimit: gas }, name))
    const { gasRequired, storageDeposit, result } = res
    if ((result as any)?.isOk) return { gasRequired, storageDeposit, result }
    lastErr = (result as any)?.asErr
    // se não for erro de gas, não adianta tentar mais
    if (!lastErr?.isModule) break
    try {
      const decoded: any = (api.registry as any).findMetaError(lastErr.asModule)
      const name = `${decoded.section}.${decoded.name}`
      if (!name.toLowerCase().includes("outofgas")) break
    } catch {}
  }
  return { gasRequired: null, storageDeposit: null, result: { isOk: false, asErr: lastErr } as any }
}

async function simulateDonate(
  api: ApiPromise,
  contract: ContractPromise,
  fromAddress: string,
  value: bigint,
  toAddress: string,
  optMessage: any
) {
  const attempts = [
    buildWeightV2(api, "1000000000000000", "16777216"),
    buildWeightV2(api, "2000000000000000", "33554432"),
    -1 as any,
  ]
  let lastErr: any = null
  for (const gas of attempts) {
    const sim = await (contract.query as any).donate(
      fromAddress,
      { value, gasLimit: gas },
      toAddress,
      optMessage
    )
    const { gasRequired, result, storageDeposit } = sim
    if ((result as any).isOk) return { gasRequired, storageDeposit, result }
    lastErr = (result as any).asErr
    if (!lastErr?.isModule) break
    try {
      const decoded: any = (api.registry as any).findMetaError(lastErr.asModule)
      const name = `${decoded.section}.${decoded.name}`
      if (!name.toLowerCase().includes("outofgas")) break
    } catch {}
  }
  return { gasRequired: null, storageDeposit: null, result: { isOk: false, asErr: lastErr } as any }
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

  const { gasRequired, result } = await simulateDonate(api, contract, fromAddress, value, toAddress, optMessage)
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

  const { gasRequired, storageDeposit, result } = await simulateRegister(api, contract, fromAddress, name)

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
  const api = await getApi()
  const candidates = [fromAddress, organizationAddress, getContractAddress()]

  const gasAttempts = [
    buildWeightV2(api, "1000000000000000", "16777216"),
    buildWeightV2(api, "2000000000000000", "33554432"),
    -1 as any,
  ]

  let result: any = null
  let output: any = null
  outer: for (const caller of candidates) {
    for (const gas of gasAttempts) {
      try {
        const res =
          (await (contract.query as any).isOrganizationRegistered?.(caller, { value: 0, gasLimit: gas }, organizationAddress)) ||
          (await (contract.query as any).is_organization_registered(caller, { value: 0, gasLimit: gas }, organizationAddress))
        result = res.result
        output = res.output
        if (!(result as any).isErr) break outer
      } catch {}
    }
  }

  if ((result as any).isErr) {
    return false
  }

  const outJson: any = (output as any)?.toJSON?.()
  const outHuman: any = (output as any)?.toHuman?.()

  const coerceBool = (val: any): boolean | null => {
    if (typeof val === 'boolean') return val
    if (typeof val === 'string') {
      const s = val.toLowerCase()
      if (s === 'true') return true
      if (s === 'false') return false
    }
    if (val && typeof val === 'object') {
      // tenta chaves comuns de Result
      if ('Ok' in val) return coerceBool((val as any).Ok)
      if ('ok' in val) return coerceBool((val as any).ok)
      // percorre níveis rasos
      for (const k of Object.keys(val)) {
        const b = coerceBool((val as any)[k])
        if (b !== null) return b
      }
    }
    return null
  }

  const b1 = coerceBool(outJson)
  if (b1 !== null) return b1
  const b2 = coerceBool(outHuman)
  if (b2 !== null) return b2
  // fallback: se houver representação textual "true" em algum lugar
  const text = String(outHuman ?? outJson ?? '').toLowerCase()
  if (text.includes('true')) return true
  if (text.includes('false')) return false
  return false
}
