-- Migration: 20260709163500_api_keys.sql
-- Creates the api_keys table for Channel Manager integrations

CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL, -- e.g., 'SiteMinder', 'Expedia'
    key_hash TEXT NOT NULL UNIQUE,
    preview TEXT NOT NULL, -- e.g., 'pk_live_...1234'
    last_used_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own tenant api keys"
ON api_keys FOR SELECT
TO authenticated
USING (tenant_id = public.current_user_tenant_id());

CREATE POLICY "Users can insert their own tenant api keys"
ON api_keys FOR INSERT
TO authenticated
WITH CHECK (tenant_id = public.current_user_tenant_id());

CREATE POLICY "Users can delete their own tenant api keys"
ON api_keys FOR DELETE
TO authenticated
USING (tenant_id = public.current_user_tenant_id());
