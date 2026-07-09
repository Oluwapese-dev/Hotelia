-- Create night_audits table
CREATE TABLE IF NOT EXISTS night_audits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  processed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  audit_date DATE NOT NULL,
  rooms_processed INTEGER DEFAULT 0,
  no_shows_processed INTEGER DEFAULT 0,
  total_revenue_posted NUMERIC(10, 2) DEFAULT 0.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS
ALTER TABLE night_audits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view night audits for their tenant" 
  ON night_audits FOR SELECT 
  USING (tenant_id = (SELECT tenant_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Users can insert night audits for their tenant" 
  ON night_audits FOR INSERT 
  WITH CHECK (tenant_id = (SELECT tenant_id FROM users WHERE id = auth.uid()));
