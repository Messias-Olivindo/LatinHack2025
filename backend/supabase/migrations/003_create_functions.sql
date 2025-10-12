-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Triggers to update updated_at on all tables
CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON public.organizations
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_donors_updated_at BEFORE UPDATE ON public.donors
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_donations_updated_at BEFORE UPDATE ON public.donations
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_withdrawals_updated_at BEFORE UPDATE ON public.withdrawals
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to update organization balances after donation
CREATE OR REPLACE FUNCTION public.update_organization_balance_after_donation()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.status = 'confirmed' THEN
    UPDATE public.organizations
      SET balance_brl = balance_brl + NEW.amount_brl,
          balance_dot = balance_dot + NEW.amount_dot,
          total_received_brl = total_received_brl + NEW.amount_brl,
          total_received_dot = total_received_dot + NEW.amount_dot
    WHERE id = NEW.organization_id;

    -- Update donor stats if donor exists
    IF NEW.donor_id IS NOT NULL THEN
      UPDATE public.donors
        SET total_donated_brl = total_donated_brl + NEW.amount_brl,
            total_donated_dot = total_donated_dot + NEW.amount_dot,
            donation_count = donation_count + 1
      WHERE id = NEW.donor_id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

-- Trigger for donations
CREATE TRIGGER trg_update_balances_after_donation
AFTER INSERT ON public.donations
FOR EACH ROW EXECUTE FUNCTION public.update_organization_balance_after_donation();

-- Function to update organization balance after withdrawal request
CREATE OR REPLACE FUNCTION public.update_organization_balance_after_withdrawal()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.status IN ('pending', 'processing') THEN
    UPDATE public.organizations
      SET balance_brl = balance_brl - COALESCE(NEW.amount_brl, 0),
          balance_dot = balance_dot - COALESCE(NEW.amount_dot, 0)
    WHERE id = NEW.organization_id;
  ELSIF TG_OP = 'UPDATE' AND NEW.status IN ('rejected', 'cancelled') AND OLD.status IN ('pending', 'processing') THEN
    UPDATE public.organizations
      SET balance_brl = balance_brl + COALESCE(NEW.amount_brl, 0),
          balance_dot = balance_dot + COALESCE(NEW.amount_dot, 0)
    WHERE id = NEW.organization_id;
  END IF;
  RETURN NEW;
END;
$$;

-- Trigger for withdrawals
CREATE TRIGGER trg_update_balances_after_withdrawal
AFTER INSERT OR UPDATE ON public.withdrawals
FOR EACH ROW EXECUTE FUNCTION public.update_organization_balance_after_withdrawal();
