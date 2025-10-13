import { apiClient } from '../api'

export interface Organization {
  id: string
  wallet_address: string
  name: string
  description: string
  category: string
  website?: string
  email: string
  phone?: string
  logo_url?: string
  status: 'active' | 'inactive'
  balance_brl: number
  balance_dot: number
  total_received_brl: number
  total_received_dot: number
  created_at: Date | string
  updated_at: Date | string
}

export interface OrganizationCreateInput {
  wallet_address: string
  name: string
  description?: string
  category?: string
  website?: string
  email: string
  phone?: string
  logo_url?: string
  transaction_hash?: string
  skip_contract?: boolean
}

export interface OrganizationUpdateInput {
  name?: string
  description?: string
  category?: string
  website?: string
  email?: string
  phone?: string
  logo_url?: string
}

export interface OrganizationListParams {
  category?: string
  status?: string
  search?: string
  page?: number
  limit?: number
}

export interface PaginatedResponse<T> {
  organizations?: T[]
  donations?: T[]
  pagination: {
    currentPage: number
    totalPages: number
    totalItems: number
    itemsPerPage: number
  }
}

export const organizationsService = {
  async getAll(params?: OrganizationListParams): Promise<PaginatedResponse<Organization>> {
    const queryParams = new URLSearchParams()
    if (params?.category) queryParams.append('category', params.category)
    if (params?.status) queryParams.append('status', params.status)
    if (params?.search) queryParams.append('search', params.search)
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())

    const query = queryParams.toString()
    return apiClient.get<PaginatedResponse<Organization>>(
      `/organizations${query ? `?${query}` : ''}`
    )
  },

  async getById(id: string): Promise<Organization> {
    return apiClient.get<Organization>(`/organizations/${id}`)
  },

  async create(data: OrganizationCreateInput): Promise<{ organization: Organization; contract_transaction: any }> {
    return apiClient.post(`/organizations`, data)
  },

  async update(id: string, data: OrganizationUpdateInput): Promise<{ message: string; organization: Organization }> {
    return apiClient.put(`/organizations/${id}`, data)
  },

  async delete(id: string): Promise<{ message: string; organization: Organization }> {
    return apiClient.delete(`/organizations/${id}`)
  },

  async getBalance(id: string): Promise<{
    organization_id: string
    wallet_address: string
    balance: {
      brl: number
      dot: number
      contract_balance: { balanceDot: number; balanceBrl: number }
    }
    total_received: {
      brl: number
      dot: number
    }
  }> {
    return apiClient.get(`/organizations/${id}/balance`)
  },

  async getDonations(id: string, page?: number, limit?: number): Promise<PaginatedResponse<any>> {
    const queryParams = new URLSearchParams()
    if (page) queryParams.append('page', page.toString())
    if (limit) queryParams.append('limit', limit.toString())

    const query = queryParams.toString()
    return apiClient.get<PaginatedResponse<any>>(
      `/organizations/${id}/donations${query ? `?${query}` : ''}`
    )
  },

  async getCategories(): Promise<{
    categories: Array<{ value: string; label: string; icon: string }>
  }> {
    return apiClient.get('/organizations/categories')
  },
}
