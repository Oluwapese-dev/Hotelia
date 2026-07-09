-- Add tax_rate to tenants table
ALTER TABLE tenants ADD COLUMN tax_rate NUMERIC(5, 2) DEFAULT 0.00;
