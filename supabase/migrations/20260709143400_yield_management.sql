-- Create rate_adjustments table for Yield Management
CREATE TABLE IF NOT EXISTS rate_adjustments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  room_type_id UUID REFERENCES room_types(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  modifier_percentage NUMERIC(5, 2) NOT NULL, -- e.g., 15.00 for +15%, -10.00 for -10%
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS
ALTER TABLE rate_adjustments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view rate adjustments for their tenant" 
  ON rate_adjustments FOR SELECT 
  USING (tenant_id = (SELECT tenant_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Users can manage rate adjustments for their tenant" 
  ON rate_adjustments FOR ALL 
  USING (tenant_id = (SELECT tenant_id FROM users WHERE id = auth.uid()));
