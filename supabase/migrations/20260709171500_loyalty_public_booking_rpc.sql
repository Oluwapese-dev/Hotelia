-- Migration: 20260709171500_loyalty_public_booking_rpc.sql

CREATE OR REPLACE FUNCTION create_public_booking(
  p_tenant_id UUID,
  p_property_id UUID,
  p_room_type_id UUID,
  p_check_in_date DATE,
  p_check_out_date DATE,
  p_total_amount NUMERIC,
  p_first_name TEXT,
  p_last_name TEXT,
  p_email TEXT,
  p_phone TEXT
) RETURNS UUID AS $$
DECLARE
  v_guest_id UUID;
  v_loyalty_tier_id UUID;
  v_discount_percentage NUMERIC := 0;
  v_final_amount NUMERIC := p_total_amount;
  v_reservation_id UUID;
BEGIN
  -- 1. Check if guest exists by email
  SELECT id, loyalty_tier_id INTO v_guest_id, v_loyalty_tier_id
  FROM guests
  WHERE tenant_id = p_tenant_id AND email = p_email
  LIMIT 1;

  -- 2. If exists, fetch discount
  IF v_guest_id IS NOT NULL AND v_loyalty_tier_id IS NOT NULL THEN
    SELECT discount_percentage INTO v_discount_percentage
    FROM loyalty_tiers
    WHERE id = v_loyalty_tier_id;
    
    -- Apply discount
    IF v_discount_percentage > 0 THEN
      v_final_amount := p_total_amount - (p_total_amount * (v_discount_percentage / 100.0));
    END IF;
  ELSE
    -- If guest does not exist, insert them
    INSERT INTO guests (tenant_id, first_name, last_name, email, phone)
    VALUES (p_tenant_id, p_first_name, p_last_name, p_email, p_phone)
    RETURNING id INTO v_guest_id;
  END IF;

  -- 3. Insert Reservation with potentially discounted amount
  INSERT INTO reservations (
    tenant_id, property_id, guest_id, room_id, check_in_date, check_out_date, status, total_amount
  ) VALUES (
    p_tenant_id, p_property_id, v_guest_id, NULL, p_check_in_date, p_check_out_date, 'confirmed', v_final_amount
  )
  RETURNING id INTO v_reservation_id;

  -- 4. Create Folio automatically
  INSERT INTO folios (reservation_id, status)
  VALUES (v_reservation_id, 'open');

  RETURN v_reservation_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
