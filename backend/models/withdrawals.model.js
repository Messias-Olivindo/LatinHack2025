// Model for Withdrawals table operations

const { supabase } = require('../services/database');

class WithdrawalsModel {
  async create(data) {
    const { data: withdrawal, error } = await supabase
      .from('withdrawals')
      .insert([{
        organization_id: data.organization_id,
        amount: data.amount,
        currency: data.currency,
        amount_brl: data.amount_brl,
        amount_dot: data.amount_dot,
        bank_account: data.bank_account,
        bank_details: data.bank_details,
        status: 'pending',
        transaction_hash: data.transaction_hash,
        estimated_completion: data.estimated_completion,
      }])
      .select()
      .single();

    if (error) throw new Error(`Database error: ${error.message}`);
    return withdrawal;
  }

  async findById(id) {
    const { data, error } = await supabase
      .from('withdrawals')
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
      status,
      page = 1,
      limit = 20,
      orderBy = 'created_at'
    } = filters;

    let query = supabase
      .from('withdrawals')
      .select('*', { count: 'exact' });

    if (organization_id) {
      query = query.eq('organization_id', organization_id);
    }

    if (status) {
      query = query.eq('status', status);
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
      withdrawals: data,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    };
  }

  async findByOrganization(organizationId, page = 1, limit = 10, statusFilter = null) {
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from('withdrawals')
      .select('*', { count: 'exact' })
      .eq('organization_id', organizationId);

    if (statusFilter) {
      query = query.eq('status', statusFilter);
    }

    query = query
      .order('created_at', { ascending: false })
      .range(from, to);

    const { data, error, count } = await query;

    if (error) throw new Error(`Database error: ${error.message}`);

    return {
      withdrawals: data,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    };
  }

  async updateStatus(id, status, additionalData = {}) {
    const updateData = { status, ...additionalData };

    // Add timestamps based on status
    if (status === 'completed') {
      updateData.completed_at = new Date().toISOString();
    } else if (status === 'cancelled') {
      updateData.cancelled_at = new Date().toISOString();
    }

    const { data: withdrawal, error } = await supabase
      .from('withdrawals')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Database error: ${error.message}`);
    return withdrawal;
  }

  async cancel(id) {
    return this.updateStatus(id, 'cancelled', {
      cancelled_at: new Date().toISOString()
    });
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
    }

    let query = supabase.from('withdrawals').select('*');

    if (dateFilter) {
      query = query.gte('created_at', dateFilter.toISOString());
    }

    const { data, error } = await query;

    if (error) throw new Error(`Database error: ${error.message}`);

    const totalWithdrawals = data.length;
    const totalBrl = data.reduce((sum, w) => sum + parseFloat(w.amount_brl), 0);
    const totalDot = data.reduce((sum, w) => sum + parseFloat(w.amount_dot), 0);

    // Group by status
    const statusStats = {};
    data.forEach(w => {
      if (!statusStats[w.status]) {
        statusStats[w.status] = { count: 0, total_brl: 0, total_dot: 0 };
      }
      statusStats[w.status].count++;
      statusStats[w.status].total_brl += parseFloat(w.amount_brl);
      statusStats[w.status].total_dot += parseFloat(w.amount_dot);
    });

    // Calculate average processing time
    const completedWithdrawals = data.filter(w => w.status === 'completed' && w.completed_at);
    const avgProcessingTime = completedWithdrawals.length > 0
      ? completedWithdrawals.reduce((sum, w) => {
          return sum + (new Date(w.completed_at) - new Date(w.created_at));
        }, 0) / completedWithdrawals.length
      : 0;

    const completionRate = totalWithdrawals > 0 ?
      (statusStats.completed?.count || 0) / totalWithdrawals * 100 : 0;

    return {
      period,
      summary: {
        total_withdrawals: totalWithdrawals,
        total_amount_brl: totalBrl,
        total_amount_dot: totalDot,
        average_withdrawal_brl: totalWithdrawals > 0 ? totalBrl / totalWithdrawals : 0,
        average_processing_time_hours: Math.round(avgProcessingTime / (1000 * 60 * 60))
      },
      by_status: statusStats,
      completion_rate: completionRate
    };
  }
}

module.exports = new WithdrawalsModel();
