--Pedal Track Schema

-- 1. Clear existing tables in case of reruns
DROP TABLE IF EXISTS repair CASCADE;
DROP TABLE IF EXISTS payment CASCADE;
DROP TABLE IF EXISTS rent CASCADE;
DROP TABLE IF EXISTS rent_status CASCADE;
DROP TABLE IF EXISTS bike CASCADE;
DROP TABLE IF EXISTS pickup_site CASCADE;
DROP TABLE IF EXISTS bike_condition CASCADE;
DROP TABLE IF EXISTS model CASCADE;
DROP TABLE IF EXISTS category CASCADE;
DROP TABLE IF EXISTS customer CASCADE;

-- 2. Create tables

-- CUSTOMER: registered bicycle rental customers
CREATE TABLE customer (
    cus_id      SERIAL PRIMARY KEY,
    cus_name    VARCHAR(100) NOT NULL,
    cus_phone   VARCHAR(25)  NOT NULL UNIQUE,
    cus_address VARCHAR(200) NOT NULL
);

-- CATEGORY: bicycle categories (e.g., Mountain, Road, City, Electric)
CREATE TABLE category (
    cat_id   SERIAL PRIMARY KEY,
    cat_name VARCHAR(50) NOT NULL UNIQUE  -- R2: each category has a distinct name
);

-- MODEL: bicycle models belonging to a category
CREATE TABLE model (
    mod_id    SERIAL PRIMARY KEY,
    cat_id    INTEGER     NOT NULL,  -- R2: each bicycle model belongs to exactly one category
    mod_name  VARCHAR(80) NOT NULL,
    mod_brand VARCHAR(80) NOT NULL,
    CONSTRAINT uq_model_brand_name UNIQUE (mod_brand, mod_name),
    CONSTRAINT fk_model_category
        FOREIGN KEY (cat_id) REFERENCES category (cat_id)
        ON DELETE RESTRICT  -- Do not delete a category while bicycle models still belong to it
);

-- BIKE_CONDITION: lookup table for allowed bicycle conditions
CREATE TABLE bike_condition (
    cond_id          SERIAL PRIMARY KEY,
    -- R10: each bike has one of three conditions: good, damaged, or scuffed
    cond_description VARCHAR(20) NOT NULL UNIQUE
        CHECK (cond_description IN ('good', 'damaged', 'scuffed'))
);

-- PICKUP_SITE: Ifrane pickup and return locations
CREATE TABLE pickup_site (
    site_id      SERIAL PRIMARY KEY,
    site_name    VARCHAR(100) NOT NULL UNIQUE,
    site_address VARCHAR(200) NOT NULL
);

-- BIKE: individual physical bicycles in the rental fleet
-- R5: max 15 available bicycles per pickup site is enforced by the application (Part G)
-- R6: single site_id ensures pickup and return at the same site; admin-only updates enforced by application (Part G)
-- R10: preventing rental of damaged bikes is enforced by the application (Part G)
CREATE TABLE bike (
    bike_id     SERIAL PRIMARY KEY,
    model_id    INTEGER       NOT NULL,  -- R3: each bicycle belongs to exactly one model
    bike_cond   INTEGER       NOT NULL,  -- R10: each bicycle has exactly one condition
    site_id     INTEGER       NOT NULL,  -- R5 & R6: each bicycle is assigned to exactly one pickup site
    hourly_rate NUMERIC(8, 2) NOT NULL CHECK (hourly_rate > 0),
    CONSTRAINT fk_bike_model
        FOREIGN KEY (model_id) REFERENCES model (mod_id)
        ON DELETE RESTRICT, -- Do not delete a model while bicycles of that model still exist
    CONSTRAINT fk_bike_condition
        FOREIGN KEY (bike_cond) REFERENCES bike_condition (cond_id)
        ON DELETE RESTRICT, -- Do not delete a condition value that is currently assigned to a bike
    CONSTRAINT fk_bike_site
        FOREIGN KEY (site_id) REFERENCES pickup_site (site_id)
        ON DELETE RESTRICT  -- Do not delete a pickup site while bicycles are still assigned to it
);

-- RENT_STATUS: lookup table for allowed booking statuses
CREATE TABLE rent_status (
    status_id   SERIAL PRIMARY KEY,
    -- R4: each booking must have one of four statuses: active, completed, reserved, or cancelled
    status_name VARCHAR(20) NOT NULL UNIQUE
        CHECK (status_name IN ('active', 'completed', 'reserved', 'cancelled'))
);

-- RENT: bicycle reservations and rentals
-- R1: at most one active/reserved booking per customer and per bicycle at a time is enforced by the application (Part G)
-- R4: releasing a bicycle back to available on cancel/complete is handled by the application (Part G)
CREATE TABLE rent (
    rent_id     SERIAL PRIMARY KEY,
    cus_id      INTEGER   NOT NULL,  -- R1: each booking is made by exactly one customer
    bike_id     INTEGER   NOT NULL,  -- R1: each booking reserves or rents exactly one bicycle
    rent_date   DATE      NOT NULL DEFAULT CURRENT_DATE,
    rent_pickup TIMESTAMP NOT NULL,  -- R8: each booking must have a start time
    rent_return TIMESTAMP NOT NULL,  -- R8: each booking must have an end time
    rent_status INTEGER   NOT NULL,  -- R4: each booking must have exactly one status
    -- R8: end time must be later than start time and minimum rental duration is 1 hour
    CONSTRAINT chk_rent_duration
        CHECK (rent_return > rent_pickup AND rent_return >= rent_pickup + INTERVAL '1 hour'),
    CONSTRAINT fk_rent_customer
        FOREIGN KEY (cus_id) REFERENCES customer (cus_id)
        ON DELETE RESTRICT, -- Preserve rental history by preventing deletion of a customer with bookings
    CONSTRAINT fk_rent_bike
        FOREIGN KEY (bike_id) REFERENCES bike (bike_id)
        ON DELETE RESTRICT, -- Preserve rental history by preventing deletion of a bicycle with bookings
    CONSTRAINT fk_rent_status
        FOREIGN KEY (rent_status) REFERENCES rent_status (status_id)
        ON DELETE RESTRICT  -- Do not delete a booking status while bookings still reference it
);

-- PAYMENT: payments associated with a booking
CREATE TABLE payment (
    payment_id SERIAL PRIMARY KEY,
    rent_id    INTEGER        NOT NULL,  -- R7: each payment is associated with exactly one booking (0..M per booking)
    amount     NUMERIC(10, 2) NOT NULL CHECK (amount > 0),  -- R7: payment amount must be positive
    CONSTRAINT fk_payment_rent
        FOREIGN KEY (rent_id) REFERENCES rent (rent_id)
        ON DELETE RESTRICT  -- Preserve financial records by preventing deletion of a booking that has payments
);

-- REPAIR: maintenance and repair records for bicycles
-- R9: preventing rental of a bicycle undergoing maintenance (repair_end IS NULL) is enforced by the application (Part G)
CREATE TABLE repair (
    repair_id    SERIAL PRIMARY KEY,
    bike_id      INTEGER   NOT NULL,  -- R9: each repair record belongs to exactly one bicycle
    repair_start TIMESTAMP NOT NULL,  -- R9: repair start time is mandatory
    repair_end   TIMESTAMP NULL,      -- R9: NULL indicates the repair is still in progress
    -- R9: if a repair has finished, its end time cannot precede its start time
    CONSTRAINT chk_repair_dates
        CHECK (repair_end IS NULL OR repair_end >= repair_start),
    CONSTRAINT fk_repair_bike
        FOREIGN KEY (bike_id) REFERENCES bike (bike_id)
        ON DELETE CASCADE  -- Repair logs belong strictly to a bike and have no standalone meaning if the bike is removed
);
