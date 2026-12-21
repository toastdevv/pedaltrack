-- Pedal Track - Part 6, Section E: Sample Data
-- Generated with AI assistance; 
-- Run schema.sql first, then run this file in the same PostgreSQL database.

-- 1. CUSTOMER (15 rows)
INSERT INTO customer (cus_id, cus_name, cus_phone, cus_address) VALUES
(1, 'Youssef Amrani', '0612345001', 'Ifrane'),
(2, 'Salma Idrissi', '0612345002', 'Fes'),
(3, 'Adam Bennani', '0612345003', 'Casablanca'),
(4, 'Lina El Fassi', '0612345004', 'Rabat'),
(5, 'Omar Tazi', '0612345005', 'Meknes'),
(6, 'Meryem Alaoui', '0612345006', 'Ifrane'),
(7, 'Hamza Berrada', '0612345007', 'Tangier'),
(8, 'Nour Chraibi', '0612345008', 'Fes'),
(9, 'Anas Lahlou', '0612345009', 'Marrakech'),
(10, 'Sara Belkadi', '0612345010', 'Ifrane'),
(11, 'Mehdi Bennani', '0612345011', 'Agadir'),
(12, 'Aya Kabbaj', '0612345012', 'Rabat'),
(13, 'Rayan El Mansouri', '0612345013', 'Oujda'),
(14, 'Imane Fikri', '0612345014', 'Casablanca'),
(15, 'Bilal Ziani', '0612345015', 'Ifrane');

-- 2. CATEGORY (10 rows)
INSERT INTO category (cat_id, cat_name) VALUES
(1, 'Mountain'),
(2, 'Road'),
(3, 'City'),
(4, 'Electric'),
(5, 'Hybrid'),
(6, 'Gravel'),
(7, 'BMX'),
(8, 'Touring'),
(9, 'Folding'),
(10, 'Kids');

-- 3. MODEL (15 rows)
INSERT INTO model (mod_id, cat_id, mod_name, mod_brand) VALUES
(1, 1, 'Marlin 5', 'Trek'),
(2, 1, 'Rockhopper', 'Specialized'),
(3, 1, 'Talón 2', 'Giant'),
(4, 2, 'Domane AL 2', 'Trek'),
(5, 2, 'Allez', 'Specialized'),
(6, 2, 'Contend 3', 'Giant'),
(7, 3, 'Escape 3', 'Giant'),
(8, 3, 'FX 1', 'Trek'),
(9, 3, 'Sirrus 1.0', 'Specialized'),
(10, 4, 'Explore E+', 'Giant'),
(11, 4, 'Powerfly 4', 'Trek'),
(12, 5, 'Roam 4', 'Giant'),
(13, 6, 'Topstone 4', 'Cannondale'),
(14, 7, 'Freestyle 20', 'Mongoose'),
(15, 8, 'Riverside 500', 'Decathlon');

-- 4. BIKE_CONDITION (3 allowed values; schema CHECK constraint)
INSERT INTO bike_condition (cond_id, cond_description) VALUES
(1, 'good'),
(2, 'damaged'),
(3, 'scuffed');

-- 5. PICKUP_SITE (10 rows)
INSERT INTO pickup_site (site_id, site_name, site_address) VALUES
(1, 'Ifrane Centre', 'Avenue Hassan II, Ifrane'),
(2, 'Al Akhawayn University', 'University Avenue, Ifrane'),
(3, 'Michlifen Road', 'Route de Michlifen, Ifrane'),
(4, 'Lion Park', 'Near Lion Park, Ifrane'),
(5, 'Dayet Aoua', 'Road to Dayet Aoua, Ifrane'),
(6, 'FAR Park', 'Avenue des FAR, Ifrane'),
(7, 'Ifrane Bus Station', 'Place de la Gare Routière, Ifrane'),
(8, 'Ain Vittel', 'Route d''Ain Vittel, Ifrane'),
(9, 'Maroc Telecom Square', 'Centre Ville, Ifrane'),
(10, 'University Residence', 'AUI Residence Area, Ifrane');

-- 6. RENT_STATUS (4 allowed values; schema CHECK constraint)
INSERT INTO rent_status (status_id, status_name) VALUES
(1, 'active'),
(2, 'completed'),
(3, 'reserved'),
(4, 'cancelled');

-- 7. BIKE (30 rows)
INSERT INTO bike (bike_id, model_id, bike_cond, site_id, hourly_rate) VALUES
(1, 1, 1, 1, 20.00),
(2, 2, 1, 2, 25.00),
(3, 3, 1, 3, 30.00),
(4, 4, 1, 4, 35.00),
(5, 5, 1, 5, 40.00),
(6, 6, 1, 6, 20.00),
(7, 7, 1, 7, 25.00),
(8, 8, 1, 8, 30.00),
(9, 9, 1, 9, 35.00),
(10, 10, 1, 10, 40.00),
(11, 11, 1, 1, 20.00),
(12, 12, 1, 2, 25.00),
(13, 13, 1, 3, 30.00),
(14, 14, 1, 4, 35.00),
(15, 15, 1, 5, 40.00),
(16, 1, 1, 6, 20.00),
(17, 2, 1, 7, 25.00),
(18, 3, 1, 8, 30.00),
(19, 4, 1, 9, 35.00),
(20, 5, 1, 10, 40.00),
(21, 6, 3, 1, 20.00),
(22, 7, 3, 2, 25.00),
(23, 8, 3, 3, 30.00),
(24, 9, 3, 4, 35.00),
(25, 10, 3, 5, 40.00),
(26, 11, 2, 6, 20.00),
(27, 12, 2, 7, 25.00),
(28, 13, 2, 8, 30.00),
(29, 14, 2, 9, 35.00),
(30, 15, 2, 10, 40.00);

-- 8. RENT (30 rows; damaged bikes and the bike with an ongoing repair are not rented)
INSERT INTO rent (rent_id, cus_id, bike_id, rent_date, rent_pickup, rent_return, rent_status) VALUES
(1, 1, 1, DATE '2026-02-08', TIMESTAMP '2026-02-08 10:00:00', TIMESTAMP '2026-02-08 13:00:00', 2),
(2, 2, 2, DATE '2026-02-15', TIMESTAMP '2026-02-15 11:00:00', TIMESTAMP '2026-02-15 15:00:00', 2),
(3, 3, 3, DATE '2026-02-22', TIMESTAMP '2026-02-22 12:00:00', TIMESTAMP '2026-02-22 17:00:00', 2),
(4, 4, 4, DATE '2026-03-01', TIMESTAMP '2026-03-01 13:00:00', TIMESTAMP '2026-03-01 15:00:00', 2),
(5, 5, 5, DATE '2026-03-08', TIMESTAMP '2026-03-08 14:00:00', TIMESTAMP '2026-03-08 17:00:00', 2),
(6, 6, 6, DATE '2026-03-15', TIMESTAMP '2026-03-15 15:00:00', TIMESTAMP '2026-03-15 19:00:00', 2),
(7, 7, 7, DATE '2026-03-22', TIMESTAMP '2026-03-22 09:00:00', TIMESTAMP '2026-03-22 14:00:00', 2),
(8, 8, 8, DATE '2026-03-29', TIMESTAMP '2026-03-29 10:00:00', TIMESTAMP '2026-03-29 12:00:00', 2),
(9, 9, 9, DATE '2026-04-05', TIMESTAMP '2026-04-05 11:00:00', TIMESTAMP '2026-04-05 14:00:00', 2),
(10, 10, 10, DATE '2026-04-12', TIMESTAMP '2026-04-12 12:00:00', TIMESTAMP '2026-04-12 16:00:00', 2),
(11, 11, 11, DATE '2026-04-19', TIMESTAMP '2026-04-19 13:00:00', TIMESTAMP '2026-04-19 18:00:00', 2),
(12, 12, 12, DATE '2026-04-26', TIMESTAMP '2026-04-26 14:00:00', TIMESTAMP '2026-04-26 16:00:00', 2),
(13, 13, 13, DATE '2026-05-03', TIMESTAMP '2026-05-03 15:00:00', TIMESTAMP '2026-05-03 18:00:00', 2),
(14, 14, 14, DATE '2026-05-10', TIMESTAMP '2026-05-10 09:00:00', TIMESTAMP '2026-05-10 13:00:00', 2),
(15, 15, 16, DATE '2026-05-17', TIMESTAMP '2026-05-17 10:00:00', TIMESTAMP '2026-05-17 15:00:00', 2),
(16, 1, 17, DATE '2026-05-24', TIMESTAMP '2026-05-24 11:00:00', TIMESTAMP '2026-05-24 13:00:00', 2),
(17, 2, 18, DATE '2026-05-31', TIMESTAMP '2026-05-31 12:00:00', TIMESTAMP '2026-05-31 15:00:00', 2),
(18, 3, 19, DATE '2026-06-07', TIMESTAMP '2026-06-07 13:00:00', TIMESTAMP '2026-06-07 17:00:00', 2),
(19, 4, 20, DATE '2026-06-14', TIMESTAMP '2026-06-14 14:00:00', TIMESTAMP '2026-06-14 19:00:00', 2),
(20, 5, 1, DATE '2026-06-21', TIMESTAMP '2026-06-21 15:00:00', TIMESTAMP '2026-06-21 17:00:00', 2),
(21, 6, 2, DATE '2026-06-28', TIMESTAMP '2026-06-28 09:00:00', TIMESTAMP '2026-06-28 12:00:00', 2),
(22, 7, 3, DATE '2026-07-05', TIMESTAMP '2026-07-05 10:00:00', TIMESTAMP '2026-07-05 14:00:00', 2),
(23, 8, 4, DATE '2026-07-12', TIMESTAMP '2026-07-12 11:00:00', TIMESTAMP '2026-07-12 16:00:00', 2),
(24, 9, 5, DATE '2026-07-19', TIMESTAMP '2026-07-19 12:00:00', TIMESTAMP '2026-07-19 14:00:00', 2),
(25, 10, 6, DATE '2026-07-26', TIMESTAMP '2026-07-26 13:00:00', TIMESTAMP '2026-07-26 16:00:00', 2),
(26, 11, 7, DATE '2026-08-02', TIMESTAMP '2026-08-02 14:00:00', TIMESTAMP '2026-08-02 18:00:00', 2),
(27, 12, 8, DATE '2026-08-09', TIMESTAMP '2026-08-09 15:00:00', TIMESTAMP '2026-08-09 20:00:00', 4),
(28, 13, 9, DATE '2026-08-16', TIMESTAMP '2026-08-16 09:00:00', TIMESTAMP '2026-08-16 11:00:00', 4),
(29, 14, 10, DATE '2027-01-10', TIMESTAMP '2027-01-10 10:00:00', TIMESTAMP '2027-01-10 13:00:00', 3),
(30, 15, 11, DATE '2027-01-11', TIMESTAMP '2027-01-11 10:00:00', TIMESTAMP '2027-01-11 13:00:00', 3);

-- 9. PAYMENT (30 rows; payments are attached to completed rentals)
INSERT INTO payment (payment_id, rent_id, amount) VALUES
(1, 1, 30.00),
(2, 1, 30.00),
(3, 2, 50.00),
(4, 2, 50.00),
(5, 3, 75.00),
(6, 3, 75.00),
(7, 4, 35.00),
(8, 4, 35.00),
(9, 5, 120.00),
(10, 6, 80.00),
(11, 7, 125.00),
(12, 8, 60.00),
(13, 9, 105.00),
(14, 10, 160.00),
(15, 11, 100.00),
(16, 12, 50.00),
(17, 13, 90.00),
(18, 14, 140.00),
(19, 15, 100.00),
(20, 16, 50.00),
(21, 17, 90.00),
(22, 18, 140.00),
(23, 19, 200.00),
(24, 20, 40.00),
(25, 21, 75.00),
(26, 22, 120.00),
(27, 23, 175.00),
(28, 24, 80.00),
(29, 25, 60.00),
(30, 26, 100.00);

-- 10. REPAIR (30 rows; bike 15 has an ongoing repair and is not rented)
INSERT INTO repair (repair_id, bike_id, repair_start, repair_end) VALUES
(1, 1, TIMESTAMP '2025-03-06 09:00:00', TIMESTAMP '2025-03-08 16:00:00'),
(2, 1, TIMESTAMP '2025-09-05 10:00:00', TIMESTAMP '2025-09-07 15:00:00'),
(3, 2, TIMESTAMP '2025-03-11 09:00:00', TIMESTAMP '2025-03-14 16:00:00'),
(4, 2, TIMESTAMP '2025-09-09 10:00:00', TIMESTAMP '2025-09-10 15:00:00'),
(5, 3, TIMESTAMP '2025-03-16 09:00:00', TIMESTAMP '2025-03-17 16:00:00'),
(6, 3, TIMESTAMP '2025-09-13 10:00:00', TIMESTAMP '2025-09-15 15:00:00'),
(7, 4, TIMESTAMP '2025-03-21 09:00:00', TIMESTAMP '2025-03-23 16:00:00'),
(8, 4, TIMESTAMP '2025-09-17 10:00:00', TIMESTAMP '2025-09-18 15:00:00'),
(9, 5, TIMESTAMP '2025-03-26 09:00:00', TIMESTAMP '2025-03-29 16:00:00'),
(10, 5, TIMESTAMP '2025-09-21 10:00:00', TIMESTAMP '2025-09-23 15:00:00'),
(11, 6, TIMESTAMP '2025-03-31 09:00:00', TIMESTAMP '2025-04-01 16:00:00'),
(12, 6, TIMESTAMP '2025-09-25 10:00:00', TIMESTAMP '2025-09-26 15:00:00'),
(13, 7, TIMESTAMP '2025-04-05 09:00:00', TIMESTAMP '2025-04-07 16:00:00'),
(14, 7, TIMESTAMP '2025-09-29 10:00:00', TIMESTAMP '2025-10-01 15:00:00'),
(15, 8, TIMESTAMP '2025-04-10 09:00:00', TIMESTAMP '2025-04-13 16:00:00'),
(16, 8, TIMESTAMP '2025-10-03 10:00:00', TIMESTAMP '2025-10-04 15:00:00'),
(17, 9, TIMESTAMP '2025-04-15 09:00:00', TIMESTAMP '2025-04-16 16:00:00'),
(18, 9, TIMESTAMP '2025-10-07 10:00:00', TIMESTAMP '2025-10-09 15:00:00'),
(19, 10, TIMESTAMP '2025-04-20 09:00:00', TIMESTAMP '2025-04-22 16:00:00'),
(20, 10, TIMESTAMP '2025-10-11 10:00:00', TIMESTAMP '2025-10-12 15:00:00'),
(21, 11, TIMESTAMP '2025-04-25 09:00:00', TIMESTAMP '2025-04-28 16:00:00'),
(22, 11, TIMESTAMP '2025-10-15 10:00:00', TIMESTAMP '2025-10-17 15:00:00'),
(23, 12, TIMESTAMP '2025-04-30 09:00:00', TIMESTAMP '2025-05-01 16:00:00'),
(24, 12, TIMESTAMP '2025-10-19 10:00:00', TIMESTAMP '2025-10-20 15:00:00'),
(25, 13, TIMESTAMP '2025-05-05 09:00:00', TIMESTAMP '2025-05-07 16:00:00'),
(26, 13, TIMESTAMP '2025-10-23 10:00:00', TIMESTAMP '2025-10-25 15:00:00'),
(27, 14, TIMESTAMP '2025-05-10 09:00:00', TIMESTAMP '2025-05-13 16:00:00'),
(28, 14, TIMESTAMP '2025-10-27 10:00:00', TIMESTAMP '2025-10-28 15:00:00'),
(29, 15, TIMESTAMP '2025-05-15 09:00:00', TIMESTAMP '2025-05-16 16:00:00'),
(30, 15, TIMESTAMP '2025-10-31 10:00:00', NULL);

-- Reset SERIAL sequences so future inserts continue after the explicit IDs.
SELECT setval(pg_get_serial_sequence('customer', 'cus_id'), COALESCE((SELECT MAX(cus_id) FROM customer), 1), true);
SELECT setval(pg_get_serial_sequence('category', 'cat_id'), COALESCE((SELECT MAX(cat_id) FROM category), 1), true);
SELECT setval(pg_get_serial_sequence('model', 'mod_id'), COALESCE((SELECT MAX(mod_id) FROM model), 1), true);
SELECT setval(pg_get_serial_sequence('bike_condition', 'cond_id'), COALESCE((SELECT MAX(cond_id) FROM bike_condition), 1), true);
SELECT setval(pg_get_serial_sequence('pickup_site', 'site_id'), COALESCE((SELECT MAX(site_id) FROM pickup_site), 1), true);
SELECT setval(pg_get_serial_sequence('rent_status', 'status_id'), COALESCE((SELECT MAX(status_id) FROM rent_status), 1), true);
SELECT setval(pg_get_serial_sequence('bike', 'bike_id'), COALESCE((SELECT MAX(bike_id) FROM bike), 1), true);
SELECT setval(pg_get_serial_sequence('rent', 'rent_id'), COALESCE((SELECT MAX(rent_id) FROM rent), 1), true);
SELECT setval(pg_get_serial_sequence('payment', 'payment_id'), COALESCE((SELECT MAX(payment_id) FROM payment), 1), true);
SELECT setval(pg_get_serial_sequence('repair', 'repair_id'), COALESCE((SELECT MAX(repair_id) FROM repair), 1), true);

-- Final row counts: one result set per table.
SELECT 'customer' AS table_name, COUNT(*) AS row_count FROM customer;
SELECT 'category' AS table_name, COUNT(*) AS row_count FROM category;
SELECT 'model' AS table_name, COUNT(*) AS row_count FROM model;
SELECT 'bike_condition' AS table_name, COUNT(*) AS row_count FROM bike_condition;
SELECT 'pickup_site' AS table_name, COUNT(*) AS row_count FROM pickup_site;
SELECT 'rent_status' AS table_name, COUNT(*) AS row_count FROM rent_status;
SELECT 'bike' AS table_name, COUNT(*) AS row_count FROM bike;
SELECT 'rent' AS table_name, COUNT(*) AS row_count FROM rent;
SELECT 'payment' AS table_name, COUNT(*) AS row_count FROM payment;
SELECT 'repair' AS table_name, COUNT(*) AS row_count FROM repair;
