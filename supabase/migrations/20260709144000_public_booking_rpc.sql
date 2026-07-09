-- Function to create a public booking bypassing RLS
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
  v_reservation_id UUID;
BEGIN
  -- Insert Guest
  INSERT INTO guests (tenant_id, first_name, last_name, email, phone)
  VALUES (p_tenant_id, p_first_name, p_last_name, p_email, p_phone)
  RETURNING id INTO v_guest_id;

  -- Insert Reservation
  INSERT INTO reservations (
    tenant_id, property_id, guest_id, room_id, check_in_date, check_out_date, status, total_amount
  ) VALUES (
    p_tenant_id, p_property_id, v_guest_id, NULL, p_check_in_date, p_check_out_date, 'confirmed', p_total_amount
  )
  RETURNING id INTO v_reservation_id;

  -- Create Folio automatically
  INSERT INTO folios (reservation_id, status)
  VALUES (v_reservation_id, 'open');

  RETURN v_reservation_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
