import { apiClient } from '../api'

export interface Withdrawal {
  id: string
  organization_id: string
  amount: number
  currency: 'BRL' | 'DOT'
  amount_brl: number
  amount_dot: number
  bank_account: string
  bank_details: {
    bank_name: string
    account_type: string
    agency: string
    account: string
  }
  status: 'pending' | 'processing' | 'completed' | 'rejected' | 'cancelled'
  transaction_hash: string
  estimated_completion: Date | string
  completed_at?: Date | string
  rejection_reason?: string
  created_at: Date | string
  updated_at: Date | string
}

export interface WithdrawalCreateInput {
  organization_wallet_address: string
  amount: number
  currency?: 'BRL' | 'DOT'
  bank_account_info: {
    bank_name: string
    account_type: string
    agency: string
    account: string
    masked_account?: string
  }
}

export interface WithdrawalListParams {
  organization_id?: string
  status?: string
  page?: number
  limit?: number
  orderBy?: 'amount' | 'created_at'
}

export const withdrawalsService = {
  async getAll(params?: WithdrawalListParams): Promise<{
    withdrawals: Withdrawal[]
    pagination: {
      currentPage: number
      totalPages: number
      totalItems: number
      itemsPerPage: number
    }
  }> {
    const queryParams = new URLSearchParams()
    if (params?.organization_id) queryParams.append('organization_id', params.organization_id)
    if (params?.status) queryParams.append('status', params.status)
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.orderBy) queryParams.append('orderBy', params.orderBy)

    const query = queryParams.toString()
    return apiClient.get(`/withdrawals${query ? `?${query}` : ''}`)
  },

  async getById(id: string): Promise<Withdrawal> {
    return apiClient.get<Withdrawal>(`/withdrawals/${id}`)
  },

  async create(data: WithdrawalCreateInput): Promise<{
    message: string
    withdrawal: Withdrawal
    contract_transaction: any
    estimated_completion: Date | string
  }> {
    return apiClient.post(`/withdrawals`, data)
  },

  async updateStatus(
    id: string,
    status: 'pending' | 'processing' | 'completed' | 'rejected' | 'cancelled',
    rejection_reason?: string
  ): Promise<{ message: string; withdrawal: Withdrawal }> {
    return apiClient.put(`/withdrawals/${id}/status`, { status, rejection_reason })
  },

  async cancel(id: string): Promise<{ message: string; withdrawal: Withdrawal }> {
    return apiClient.post(`/withdrawals/${id}/cancel`)
  },

  async getByOrganization(
    organizationId: string,
    page?: number,
    limit?: number,
    status?: string
  ): Promise<{
    withdrawals: Withdrawal[]
    organization: {
      id: string
      name: string
      current_balance: {
        brl: number
        dot: number
      }
    }
    pagination: {
      currentPage: number
      totalPages: number
      totalItems: number
      itemsPerPage: number
    }
  }> {
    const queryParams = new URLSearchParams()
    if (page) queryParams.append('page', page.toString())
    if (limit) queryParams.append('limit', limit.toString())
    if (status) queryParams.append('status', status)

    const query = queryParams.toString()
    return apiClient.get(`/withdrawals/organization/${organizationId}${query ? `?${query}` : ''}`)
  },

  async getStats(period: '7d' | '30d' | '90d' = '30d'): Promise<any> {
    return apiClient.get(`/withdrawals/stats/summary?period=${period}`)
  },
}
