-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers to update updated_at on all tables
CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON organizations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_donors_updated_at BEFORE UPDATE ON donors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_donations_updated_at BEFORE UPDATE ON donations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_withdrawals_updated_at BEFORE UPDATE ON withdrawals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update organization balances after donation
CREATE OR REPLACE FUNCTION update_organization_balance_after_donation()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'confirmed' THEN
        UPDATE organizations
        SET
            balance_brl = balance_brl + NEW.amount_brl,
            balance_dot = balance_dot + NEW.amount_dot,
            total_received_brl = total_received_brl + NEW.amount_brl,
            total_received_dot = total_received_dot + NEW.amount_dot
        WHERE id = NEW.organization_id;

        -- Update donor stats if donor exists
        IF NEW.donor_id IS NOT NULL THEN
            UPDATE donors
            SET
                total_donated_brl = total_donated_brl + NEW.amount_brl,
                total_donated_dot = total_donated_dot + NEW.amount_dot,
                donation_count = donation_count + 1
            WHERE id = NEW.donor_id;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for donations
CREATE TRIGGER update_balances_after_donation AFTER INSERT ON donations
    FOR EACH ROW EXECUTE FUNCTION update_organization_balance_after_donation();

-- Function to update organization balance after withdrawal request
CREATE OR REPLACE FUNCTION update_organization_balance_after_withdrawal()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'pending' AND OLD.status IS NULL THEN
        -- Deduct from balance when withdrawal is created
        UPDATE organizations
        SET
            balance_brl = balance_brl - NEW.amount_brl,
            balance_dot = balance_dot - NEW.amount_dot
        WHERE id = NEW.organization_id;
    ELSIF NEW.status IN ('rejected', 'cancelled') AND OLD.status IN ('pending', 'processing') THEN
        -- Return to balance if rejected or cancelled
        UPDATE organizations
        SET
            balance_brl = balance_brl + NEW.amount_brl,
            balance_dot = balance_dot + NEW.amount_dot
        WHERE id = NEW.organization_id;
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for withdrawals
CREATE TRIGGER update_balances_after_withdrawal AFTER INSERT OR UPDATE ON withdrawals
    FOR EACH ROW EXECUTE FUNCTION update_organization_balance_after_withdrawal();
