import { ApiPromise, WsProvider } from '@polkadot/api'
import { ContractPromise } from '@polkadot/api-contract'
import abi from '../../smart_contracts/target/ink/smart_contracts.json'

let api: ApiPromise | null = null
let contract: ContractPromise | null = null

export async function getApi(endpoint: string) {
  if (api) return api
  const provider = new WsProvider(endpoint)
  api = await ApiPromise.create({ provider })
  return api
}

export async function getContract(endpoint: string, address: string) {
  const apiInst = await getApi(endpoint)
  if (!contract) {
    contract = new ContractPromise(apiInst, abi as any, address)
  }
  return contract
}

export async function donateWithExtension(params: {
  endpoint: string
  contractAddress: string
  fromAddress: string
  toAddress: string
  amountDot: number
  signer: any
  message?: string
}) {
  const { endpoint, contractAddress, fromAddress, toAddress, amountDot, signer, message } = params
  const api = await getApi(endpoint)
  const contract = await getContract(endpoint, contractAddress)

  const decimals = api.registry.chainDecimals?.[0] ?? 12
  const [i, f = ''] = String(amountDot).split('.')
  const frac = (f + '0'.repeat(decimals)).slice(0, decimals)
  const value = BigInt(`${i}${frac}`)

  // Option<String>: Some(message) ou None
  const optMessage = message && message.length > 0 ? message : null

  // Primeiro: simular para pegar gas
  const sim = await contract.query.donate(fromAddress, { value, gasLimit: -1 }, toAddress, optMessage)
  const { gasRequired, result } = sim
  if (result.isErr) {
    const err = result.asErr
    throw new Error(`Simulação donate falhou: ${err.toString?.()}`)
  }

  const gasLimit: any = (gasRequired as any).muln ? (gasRequired as any).muln(2) : gasRequired

  return new Promise<string>(async (resolve, reject) => {
    try {
      const tx = contract.tx.donate({ value, gasLimit }, toAddress, optMessage)
      const unsub = await tx.signAndSend(fromAddress, { signer }, (status: any) => {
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
