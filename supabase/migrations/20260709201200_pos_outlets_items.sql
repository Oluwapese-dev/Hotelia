-- POS Outlets Table
CREATE TABLE public.pos_outlets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    type TEXT NOT NULL, -- e.g., 'restaurant', 'spa', 'bar', 'other'
    status TEXT NOT NULL DEFAULT 'active', -- 'active', 'inactive'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- POS Items Table
CREATE TABLE public.pos_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    outlet_id UUID NOT NULL REFERENCES public.pos_outlets(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    category TEXT, -- e.g., 'Starters', 'Mains', 'Beverages', 'Massages'
    status TEXT NOT NULL DEFAULT 'active', -- 'active', 'inactive'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes for performance
CREATE INDEX idx_pos_outlets_tenant ON public.pos_outlets(tenant_id);
CREATE INDEX idx_pos_items_tenant ON public.pos_items(tenant_id);
CREATE INDEX idx_pos_items_outlet ON public.pos_items(outlet_id);

-- Enable RLS
ALTER TABLE public.pos_outlets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for pos_outlets
CREATE POLICY "Tenants can view their own pos_outlets"
    ON public.pos_outlets FOR SELECT
    USING (tenant_id = public.current_user_tenant_id());

CREATE POLICY "Tenants can insert their own pos_outlets"
    ON public.pos_outlets FOR INSERT
    WITH CHECK (tenant_id = public.current_user_tenant_id());

CREATE POLICY "Tenants can update their own pos_outlets"
    ON public.pos_outlets FOR UPDATE
    USING (tenant_id = public.current_user_tenant_id())
    WITH CHECK (tenant_id = public.current_user_tenant_id());

CREATE POLICY "Tenants can delete their own pos_outlets"
    ON public.pos_outlets FOR DELETE
    USING (tenant_id = public.current_user_tenant_id());

-- RLS Policies for pos_items
CREATE POLICY "Tenants can view their own pos_items"
    ON public.pos_items FOR SELECT
    USING (tenant_id = public.current_user_tenant_id());

CREATE POLICY "Tenants can insert their own pos_items"
    ON public.pos_items FOR INSERT
    WITH CHECK (tenant_id = public.current_user_tenant_id());

CREATE POLICY "Tenants can update their own pos_items"
    ON public.pos_items FOR UPDATE
    USING (tenant_id = public.current_user_tenant_id())
    WITH CHECK (tenant_id = public.current_user_tenant_id());

CREATE POLICY "Tenants can delete their own pos_items"
    ON public.pos_items FOR DELETE
    USING (tenant_id = public.current_user_tenant_id());


