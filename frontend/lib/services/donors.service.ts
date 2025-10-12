import { apiClient } from '../api'

export interface Donor {
  id: string
  wallet_address: string
  name: string
  email?: string
  phone?: string
  anonymous_by_default: boolean
  total_donated_brl: number
  total_donated_dot: number
  donation_count: number
  created_at: Date | string
  updated_at: Date | string
}

export interface DonorCreateInput {
  wallet_address: string
  name: string
  email?: string
  phone?: string
  anonymous_by_default?: boolean
}

export interface DonorUpdateInput {
  name?: string
  email?: string
  phone?: string
  anonymous_by_default?: boolean
}

export interface DonorListParams {
  search?: string
  page?: number
  limit?: number
}

export interface PaginatedResponse<T> {
  donors?: T[]
  donations?: T[]
  pagination: {
    currentPage: number
    totalPages: number
    totalItems: number
    itemsPerPage: number
  }
}

export const donorsService = {
  async getAll(params?: DonorListParams): Promise<PaginatedResponse<Donor>> {
    const queryParams = new URLSearchParams()
    if (params?.search) queryParams.append('search', params.search)
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())

    const query = queryParams.toString()
    return apiClient.get<PaginatedResponse<Donor>>(
      `/donors${query ? `?${query}` : ''}`
    )
  },

  async getById(id: string): Promise<Donor> {
    return apiClient.get<Donor>(`/donors/${id}`)
  },

  async getByWallet(walletAddress: string): Promise<Donor | null> {
    try {
      // Try to find donor by wallet address
      const response = await this.getAll({ search: walletAddress, limit: 100 })
      const donor = response.donors?.find(d => d.wallet_address === walletAddress)
      return donor || null
    } catch (error) {
      console.error('Error fetching donor by wallet:', error)
      return null
    }
  },

  async create(data: DonorCreateInput): Promise<{ donor: Donor }> {
    return apiClient.post(`/donors`, data)
  },

  async update(id: string, data: DonorUpdateInput): Promise<{ message: string; donor: Donor }> {
    return apiClient.put(`/donors/${id}`, data)
  },

  async getDonations(id: string, page?: number, limit?: number): Promise<PaginatedResponse<any>> {
    const queryParams = new URLSearchParams()
    if (page) queryParams.append('page', page.toString())
    if (limit) queryParams.append('limit', limit.toString())

    const query = queryParams.toString()
    return apiClient.get<PaginatedResponse<any>>(
      `/donors/${id}/donations${query ? `?${query}` : ''}`
    )
  },
}
