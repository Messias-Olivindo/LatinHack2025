// Model for Organizations table operations

const { supabase } = require('../services/database');

class OrganizationsModel {
  /**
   * Create a new organization
   */
  async create(data) {
    const { data: organization, error } = await supabase
      .from('organizations')
      .insert([{
        wallet_address: data.wallet_address,
        name: data.name,
        description: data.description || '',
        category: data.category || 'outros',
        email: data.email,
        phone: data.phone || '',
        website: data.website || '',
        logo_url: data.logo_url || '',
        status: 'active',
      }])
      .select()
      .single();

    if (error) throw new Error(`Database error: ${error.message}`);
    return organization;
  }

  /**
   * Find organization by ID
   */
  async findById(id) {
    const { data, error } = await supabase
      .from('organizations')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Database error: ${error.message}`);
    }
    return data;
  }

  /**
   * Find organization by wallet address
   */
  async findByWallet(walletAddress) {
    const { data, error } = await supabase
      .from('organizations')
      .select('*')
      .eq('wallet_address', walletAddress)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Database error: ${error.message}`);
    }
    return data;
  }

  /**
   * Find all organizations with filters and pagination
   */
  async findAll(filters = {}) {
    const {
      category,
      status,
      search,
      page = 1,
      limit = 10
    } = filters;

    let query = supabase
      .from('organizations')
      .select('*', { count: 'exact' });

    // Apply filters
    if (category) {
      query = query.eq('category', category);
    }

    if (status) {
      query = query.eq('status', status);
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
    }

    // Apply pagination
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query
      .order('created_at', { ascending: false })
      .range(from, to);

    const { data, error, count } = await query;

    if (error) throw new Error(`Database error: ${error.message}`);

    return {
      organizations: data,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    };
  }

  /**
   * Update organization
   */
  async update(id, data) {
    const updateData = { ...data };

    // Remove fields that shouldn't be updated
    delete updateData.id;
    delete updateData.created_at;
    delete updateData.balance_brl;
    delete updateData.balance_dot;
    delete updateData.total_received_brl;
    delete updateData.total_received_dot;

    const { data: organization, error } = await supabase
      .from('organizations')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Database error: ${error.message}`);
    return organization;
  }

  /**
   * Update organization balance (internal use)
   */
  async updateBalance(id, balances) {
    const { data: organization, error } = await supabase
      .from('organizations')
      .update(balances)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Database error: ${error.message}`);
    return organization;
  }

  /**
   * Soft delete organization (set status to inactive)
   */
  async delete(id) {
    const { data: organization, error } = await supabase
      .from('organizations')
      .update({ status: 'inactive' })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Database error: ${error.message}`);
    return organization;
  }

  /**
   * Get organization count
   */
  async count(filters = {}) {
    let query = supabase
      .from('organizations')
      .select('*', { count: 'exact', head: true });

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.category) {
      query = query.eq('category', filters.category);
    }

    const { count, error } = await query;

    if (error) throw new Error(`Database error: ${error.message}`);
    return count;
  }
}

module.exports = new OrganizationsModel();
