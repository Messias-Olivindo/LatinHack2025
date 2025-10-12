-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create organizations table
CREATE TABLE IF NOT EXISTS organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wallet_address TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL DEFAULT 'outros',
    email TEXT NOT NULL,
    phone TEXT,
    website TEXT,
    logo_url TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    balance_brl DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    balance_dot DECIMAL(15, 8) NOT NULL DEFAULT 0.00000000,
    total_received_brl DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_received_dot DECIMAL(15, 8) NOT NULL DEFAULT 0.00000000,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create donors table
CREATE TABLE IF NOT EXISTS donors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wallet_address TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    avatar_url TEXT,
    anonymous_by_default BOOLEAN NOT NULL DEFAULT FALSE,
    total_donated_brl DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_donated_dot DECIMAL(15, 8) NOT NULL DEFAULT 0.00000000,
    donation_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create donations table
CREATE TABLE IF NOT EXISTS donations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    donor_id UUID REFERENCES donors(id) ON DELETE SET NULL,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    amount DECIMAL(15, 8) NOT NULL,
    currency TEXT NOT NULL CHECK (currency IN ('BRL', 'DOT', 'USD', 'EUR')),
    amount_brl DECIMAL(15, 2) NOT NULL,
    amount_dot DECIMAL(15, 8) NOT NULL,
    message TEXT,
    anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'failed')),
    transaction_hash TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create withdrawals table
CREATE TABLE IF NOT EXISTS withdrawals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    amount DECIMAL(15, 8) NOT NULL,
    currency TEXT NOT NULL CHECK (currency IN ('BRL', 'DOT')),
    amount_brl DECIMAL(15, 2) NOT NULL,
    amount_dot DECIMAL(15, 8) NOT NULL,
    bank_account TEXT,
    bank_details JSONB,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'rejected', 'cancelled')),
    transaction_hash TEXT,
    rejection_reason TEXT,
    estimated_completion TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add comments to tables
COMMENT ON TABLE organizations IS 'Organizations that can receive donations';
COMMENT ON TABLE donors IS 'Donors who make donations';
COMMENT ON TABLE donations IS 'Donation transactions';
COMMENT ON TABLE withdrawals IS 'Withdrawal requests by organizations';
