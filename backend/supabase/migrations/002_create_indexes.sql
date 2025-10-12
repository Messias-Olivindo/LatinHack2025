-- Organizations
create index if not exists idx_organizations_wallet_address on public.organizations(wallet_address);
create index if not exists idx_organizations_status on public.organizations(status);
create index if not exists idx_organizations_category on public.organizations(category);
create index if not exists idx_organizations_created_at on public.organizations(created_at desc);

-- Donors
create index if not exists idx_donors_wallet_address on public.donors(wallet_address);
create index if not exists idx_donors_created_at on public.donors(created_at desc);

-- Donations
create index if not exists idx_donations_donor_id on public.donations(donor_id);
create index if not exists idx_donations_organization_id on public.donations(organization_id);
create index if not exists idx_donations_status on public.donations(status);
create index if not exists idx_donations_created_at on public.donations(created_at desc);
create index if not exists idx_donations_currency on public.donations(currency);

-- Withdrawals
create index if not exists idx_withdrawals_organization_id on public.withdrawals(organization_id);
create index if not exists idx_withdrawals_status on public.withdrawals(status);
create index if not exists idx_withdrawals_created_at on public.withdrawals(created_at desc);
