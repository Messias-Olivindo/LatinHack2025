-- Indexes for organizations table
CREATE INDEX IF NOT EXISTS idx_organizations_wallet_address ON organizations(wallet_address);
CREATE INDEX IF NOT EXISTS idx_organizations_status ON organizations(status);
CREATE INDEX IF NOT EXISTS idx_organizations_category ON organizations(category);
CREATE INDEX IF NOT EXISTS idx_organizations_created_at ON organizations(created_at DESC);

-- Indexes for donors table
CREATE INDEX IF NOT EXISTS idx_donors_wallet_address ON donors(wallet_address);
CREATE INDEX IF NOT EXISTS idx_donors_created_at ON donors(created_at DESC);

-- Indexes for donations table
CREATE INDEX IF NOT EXISTS idx_donations_donor_id ON donations(donor_id);
CREATE INDEX IF NOT EXISTS idx_donations_organization_id ON donations(organization_id);
CREATE INDEX IF NOT EXISTS idx_donations_status ON donations(status);
CREATE INDEX IF NOT EXISTS idx_donations_created_at ON donations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_donations_currency ON donations(currency);

-- Composite index for common queries
CREATE INDEX IF NOT EXISTS idx_donations_org_status_created ON donations(organization_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_donations_donor_status_created ON donations(donor_id, status, created_at DESC);

-- Indexes for withdrawals table
CREATE INDEX IF NOT EXISTS idx_withdrawals_organization_id ON withdrawals(organization_id);
CREATE INDEX IF NOT EXISTS idx_withdrawals_status ON withdrawals(status);
CREATE INDEX IF NOT EXISTS idx_withdrawals_created_at ON withdrawals(created_at DESC);

-- Composite index for common queries
CREATE INDEX IF NOT EXISTS idx_withdrawals_org_status_created ON withdrawals(organization_id, status, created_at DESC);
