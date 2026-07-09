-- Hotelia Demo Data Seed

-- Insert a demo tenant
INSERT INTO tenants (id, name, domain, subscription_status)
VALUES ('00000000-0000-0000-0000-000000000001', 'Hotelia Grand Hotel', 'grandhotel.hotelia.com', 'active');

-- Insert Default Admin User
-- Note: In a real environment, users must be created via Supabase Auth API.
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, aud, role)
VALUES ('00000000-0000-0000-0000-000000000099', 'admin@hotelia.com', crypt('password123', gen_salt('bf')), CURRENT_TIMESTAMP, '{"provider": "email", "providers": ["email"]}', '{}', 'authenticated', 'authenticated');

INSERT INTO public.users (id, tenant_id, role, first_name, last_name)
VALUES ('00000000-0000-0000-0000-000000000099', '00000000-0000-0000-0000-000000000001', 'super_admin', 'Admin', 'User');

-- Insert a property for the tenant
INSERT INTO properties (id, tenant_id, name, address, star_rating, timezone, currency)
VALUES ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Hotelia Grand Hotel & Spa', '123 Luxury Ave, Beverly Hills, CA', 5, 'America/Los_Angeles', 'USD');

-- Insert Room Types
INSERT INTO room_types (id, property_id, name, base_price, capacity, description)
VALUES 
('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002', 'Deluxe King', 350.00, 2, 'Spacious king room with city views.'),
('00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000002', 'Presidential Suite', 1500.00, 4, 'Top floor suite with panoramic views and private butler.');

-- Insert Rooms
INSERT INTO rooms (property_id, room_type_id, room_number, status)
VALUES
('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', '101', 'clean'),
('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', '102', 'dirty'),
('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000004', 'PH1', 'clean');

-- Insert Guests
INSERT INTO guests (id, tenant_id, first_name, last_name, email, phone, vip_status)
VALUES
('00000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'John', 'Doe', 'john.doe@example.com', '+15551234567', true);

-- Insert Reservation
INSERT INTO reservations (id, tenant_id, property_id, guest_id, room_id, check_in_date, check_out_date, status, total_amount)
VALUES
('00000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000005', (SELECT id FROM rooms WHERE room_number = '101'), CURRENT_DATE, CURRENT_DATE + 3, 'confirmed', 1050.00);

-- Insert Folio
INSERT INTO folios (id, reservation_id, status)
VALUES
('00000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000006', 'open');

-- Insert Charge
INSERT INTO charges (folio_id, amount, description, charge_type)
VALUES
('00000000-0000-0000-0000-000000000007', 350.00, 'Room Rate - Night 1', 'room');
