// Model for Donors table operations

const { supabase } = require('../services/database');

class DonorsModel {
  async create(data) {
    const { data: donor, error } = await supabase
      .from('donors')
      .insert([{
        wallet_address: data.wallet_address,
        name: data.name,
        email: data.email || '',
        phone: data.phone || '',
        avatar_url: data.avatar_url || '',
        anonymous_by_default: data.anonymous_by_default !== undefined ? data.anonymous_by_default : false,
      }])
      .select()
      .single();

    if (error) throw new Error(`Database error: ${error.message}`);
    return donor;
  }

  async findById(id) {
    const { data, error } = await supabase
      .from('donors')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Database error: ${error.message}`);
    }
    return data;
  }

  async findByWallet(walletAddress) {
    const { data, error } = await supabase
      .from('donors')
      .select('*')
      .eq('wallet_address', walletAddress)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Database error: ${error.message}`);
    }
    return data;
  }

  async findAll(filters = {}) {
    const { search, page = 1, limit = 10, orderBy = 'created_at' } = filters;

    let query = supabase
      .from('donors')
      .select('*', { count: 'exact' });

    if (search) {
      query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%,wallet_address.ilike.%${search}%`);
    }

    // Ordering
    const orderColumn = orderBy === 'total_donated' ? 'total_donated_brl' :
                       orderBy === 'donation_count' ? 'donation_count' :
                       'created_at';
    query = query.order(orderColumn, { ascending: orderBy === 'name' });

    // Pagination
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    const { data, error, count } = await query;

    if (error) throw new Error(`Database error: ${error.message}`);

    return {
      donors: data,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    };
  }

  async update(id, data) {
    const updateData = { ...data };
    delete updateData.id;
    delete updateData.created_at;
    delete updateData.total_donated_brl;
    delete updateData.total_donated_dot;
    delete updateData.donation_count;

    const { data: donor, error } = await supabase
      .from('donors')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Database error: ${error.message}`);
    return donor;
  }
}

module.exports = new DonorsModel();
