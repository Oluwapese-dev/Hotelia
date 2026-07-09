-- Add tax_rate to tenants table if not exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='tenants' AND column_name='tax_rate') THEN
        ALTER TABLE tenants ADD COLUMN tax_rate NUMERIC(5, 2) DEFAULT 0.00;
    END IF;
END $$;
