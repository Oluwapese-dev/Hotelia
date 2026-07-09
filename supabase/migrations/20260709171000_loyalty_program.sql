-- Migration: 20260709171000_loyalty_program.sql

-- Loyalty Tiers
CREATE TABLE loyalty_tiers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL, -- e.g. 'Silver', 'Gold', 'Platinum'
    min_points INTEGER NOT NULL DEFAULT 0,
    discount_percentage NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Loyalty Transactions (Ledger for points earned/spent)
CREATE TABLE loyalty_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    guest_id UUID NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
    points INTEGER NOT NULL, -- positive for earned, negative for spent
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('earned', 'redeemed', 'adjustment')),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add loyalty tier to guests
ALTER TABLE guests ADD COLUMN IF NOT EXISTS loyalty_tier_id UUID REFERENCES loyalty_tiers(id) ON DELETE SET NULL;

-----------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
-----------------------------------------
ALTER TABLE loyalty_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE loyalty_transactions ENABLE ROW LEVEL SECURITY;

-- Tiers
CREATE POLICY "Tenant isolation for loyalty_tiers" ON loyalty_tiers FOR ALL USING (tenant_id = current_user_tenant_id());

-- Transactions
CREATE POLICY "Tenant isolation for loyalty_transactions" ON loyalty_transactions FOR ALL USING (tenant_id = current_user_tenant_id());
