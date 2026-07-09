-- Function to securely fetch public reservation details for the guest portal
CREATE OR REPLACE FUNCTION get_public_reservation_details(
  p_reservation_id UUID,
  p_email TEXT
) RETURNS JSONB AS $$
DECLARE
  v_reservation RECORD;
  v_guest RECORD;
  v_property RECORD;
  v_folio RECORD;
  v_charges JSONB;
BEGIN
  -- 1. Find the reservation and join with guest to verify email
  SELECT r.* INTO v_reservation
  FROM reservations r
  WHERE r.id = p_reservation_id;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT g.* INTO v_guest
  FROM guests g
  WHERE g.id = v_reservation.guest_id
  AND g.email = p_email;

  IF NOT FOUND THEN
    RETURN NULL; -- Email doesn't match
  END IF;

  -- 2. Fetch Property details
  SELECT p.* INTO v_property
  FROM properties p
  WHERE p.id = v_reservation.property_id;

  -- 3. Fetch Folio
  SELECT f.* INTO v_folio
  FROM folios f
  WHERE f.reservation_id = v_reservation.id
  LIMIT 1;

  -- 4. Fetch Charges for this folio
  IF v_folio.id IS NOT NULL THEN
    SELECT COALESCE(jsonb_agg(row_to_json(c)), '[]'::jsonb) INTO v_charges
    FROM charges c
    WHERE c.folio_id = v_folio.id;
  ELSE
    v_charges := '[]'::jsonb;
  END IF;

  -- Return a combined JSON object
  RETURN jsonb_build_object(
    'reservation', row_to_json(v_reservation),
    'guest', row_to_json(v_guest),
    'property', row_to_json(v_property),
    'folio', row_to_json(v_folio),
    'charges', v_charges
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
