// Model for Donations table operations

const { supabase } = require('../services/database');

class DonationsModel {
  async create(data) {
    const { data: donation, error } = await supabase
      .from('donations')
      .insert([{
        donor_id: data.donor_id || null,
        organization_id: data.organization_id,
        amount: data.amount,
        currency: data.currency,
        amount_brl: data.amount_brl,
        amount_dot: data.amount_dot,
        message: data.message || '',
        anonymous: data.anonymous || false,
        status: data.status || 'confirmed',
        transaction_hash: data.transaction_hash,
      }])
      .select()
      .single();

    if (error) throw new Error(`Database error: ${error.message}`);
    return donation;
  }

  async findById(id) {
    const { data, error } = await supabase
      .from('donations')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new Error(`Database error: ${error.message}`);
    }
    return data;
  }

  async findAll(filters = {}) {
    const {
      organization_id,
      donor_id,
      status,
      currency,
      page = 1,
      limit = 20,
      orderBy = 'created_at'
    } = filters;

    let query = supabase
      .from('donations')
      .select('*', { count: 'exact' });

    if (organization_id) {
      query = query.eq('organization_id', organization_id);
    }

    if (donor_id) {
      query = query.eq('donor_id', donor_id);
    }

    if (status) {
      query = query.eq('status', status);
    }

    if (currency) {
      query = query.eq('currency', currency.toUpperCase());
    }

    // Ordering
    const orderColumn = orderBy === 'amount' ? 'amount_brl' : 'created_at';
    query = query.order(orderColumn, { ascending: false });

    // Pagination
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    const { data, error, count } = await query;

    if (error) throw new Error(`Database error: ${error.message}`);

    return {
      donations: data,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    };
  }

  async findByOrganization(organizationId, page = 1, limit = 20) {
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await supabase
      .from('donations')
      .select('*', { count: 'exact' })
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw new Error(`Database error: ${error.message}`);

    return {
      donations: data,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    };
  }

  async findByDonor(donorId, page = 1, limit = 20) {
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await supabase
      .from('donations')
      .select('*', { count: 'exact' })
      .eq('donor_id', donorId)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw new Error(`Database error: ${error.message}`);

    return {
      donations: data,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    };
  }

  async getStats(period = '30d') {
    let dateFilter = null;
    const now = new Date();

    switch(period) {
      case '7d':
        dateFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        dateFilter = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        dateFilter = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case '1y':
        dateFilter = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
    }

    let query = supabase.from('donations').select('*');

    if (dateFilter) {
      query = query.gte('created_at', dateFilter.toISOString());
    }

    const { data, error } = await query;

    if (error) throw new Error(`Database error: ${error.message}`);

    // Calculate stats
    const totalDonations = data.length;
    const totalBrl = data.reduce((sum, d) => sum + parseFloat(d.amount_brl), 0);
    const totalDot = data.reduce((sum, d) => sum + parseFloat(d.amount_dot), 0);
    const averageBrl = totalDonations > 0 ? totalBrl / totalDonations : 0;

    // Unique counts
    const uniqueDonors = new Set(data.map(d => d.donor_id).filter(Boolean)).size;
    const uniqueOrganizations = new Set(data.map(d => d.organization_id)).size;

    return {
      period,
      summary: {
        total_donations: totalDonations,
        total_amount_brl: totalBrl,
        total_amount_dot: totalDot,
        average_donation_brl: averageBrl,
        unique_donors: uniqueDonors,
        unique_organizations: uniqueOrganizations
      }
    };
  }

  async update(id, data) {
    const { data: donation, error } = await supabase
      .from('donations')
      .update(data)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Database error: ${error.message}`);
    return donation;
  }
}

module.exports = new DonationsModel();
