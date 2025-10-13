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

  const optMessage = message && message.length > 0 ? message : null

  const sim = await (contract.query as any).donate(
    fromAddress,
    { value, gasLimit: -1 },
    toAddress,
    optMessage
  )
  const { gasRequired, result } = sim
  if ((result as any).isErr) {
    const err = (result as any).asErr
    throw new Error(`Simulação donate falhou: ${err.toString?.()}`)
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

  const { gasRequired, storageDeposit, result } =
    (await (contract.query as any).registerOrganization?.(fromAddress, { value: 0, gasLimit: -1 }, name)) ||
    (await (contract.query as any).register_organization(fromAddress, { value: 0, gasLimit: -1 }, name))

  if (!(result as any)?.isOk) {
    const err = (result as any)?.asErr?.toString?.() || JSON.stringify((result as any)?.toHuman?.())
    throw new Error(`Falha na simulação: ${err}`)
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
        if (status.isInBlock || status.isFinalized) {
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
