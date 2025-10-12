import { apiClient } from '../api'

export interface Donation {
  id: string
  donor_id: string | null
  organization_id: string
  amount: number
  currency: 'BRL' | 'DOT'
  amount_brl: number
  amount_dot: number
  message: string
  anonymous: boolean
  status: 'pending' | 'confirmed' | 'failed'
  transaction_hash: string
  created_at: Date | string
  updated_at: Date | string
}

export interface DonationCreateInput {
  donor_wallet_address: string
  organization_wallet_address: string
  amount: number
  currency?: 'BRL' | 'DOT'
  message?: string
  anonymous?: boolean
  transaction_hash?: string
}

export interface DonationListParams {
  organization_id?: string
  donor_id?: string
  status?: string
  currency?: string
  page?: number
  limit?: number
  orderBy?: 'amount' | 'created_at'
}

export interface DonationSimulation {
  simulation: {
    input: {
      amount: number
      currency: string
    }
    conversion: {
      amount_brl: number
      amount_dot: number
      exchange_rate: number
    }
    fees: {
      gas_fee_dot: number
      gas_fee_brl: number
      platform_fee_brl: number
      platform_fee_dot: number
    }
    net_amount: {
      brl: number
      dot: number
    }
  }
}

export const donationsService = {
  async getAll(params?: DonationListParams): Promise<{
    donations: Donation[]
    pagination: {
      currentPage: number
      totalPages: number
      totalItems: number
      itemsPerPage: number
    }
  }> {
    const queryParams = new URLSearchParams()
    if (params?.organization_id) queryParams.append('organization_id', params.organization_id)
    if (params?.donor_id) queryParams.append('donor_id', params.donor_id)
    if (params?.status) queryParams.append('status', params.status)
    if (params?.currency) queryParams.append('currency', params.currency)
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.orderBy) queryParams.append('orderBy', params.orderBy)

    const query = queryParams.toString()
    return apiClient.get(`/donations${query ? `?${query}` : ''}`)
  },

  async getById(id: string): Promise<Donation> {
    return apiClient.get<Donation>(`/donations/${id}`)
  },

  async create(data: DonationCreateInput): Promise<{
    message: string
    donation: Donation
    contract_transaction: any
    conversion_rate: {
      brl_to_dot: number | null
      dot_to_brl: number | null
    }
  }> {
    return apiClient.post(`/donations`, data)
  },

  async simulate(amount: number, currency: 'BRL' | 'DOT' = 'BRL'): Promise<DonationSimulation> {
    return apiClient.post(`/donations/simulate`, { amount, currency })
  },

  async getStats(period: '7d' | '30d' | '90d' | '1y' = '30d'): Promise<any> {
    return apiClient.get(`/donations/stats/summary?period=${period}`)
  },
}
