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

DROP FUNCTION IF EXISTS fn_check_rent_overlaps() CASCADE;
DROP FUNCTION IF EXISTS fn_check_repair_rules() CASCADE;

-- 2. Create tables

-- CUSTOMER: registered bicycle rental customers
CREATE TABLE customer (
    cus_id      SERIAL PRIMARY KEY,
    cus_name    VARCHAR(100) NOT NULL CHECK (length(trim(cus_name)) > 0),
    cus_phone   VARCHAR(25)  NOT NULL UNIQUE,
    cus_address VARCHAR(200) NOT NULL
);

-- CATEGORY: bicycle categories (e.g., Mountain, Road, City, Electric)
CREATE TABLE category (
    cat_id   SERIAL PRIMARY KEY,
    cat_name VARCHAR(50) NOT NULL UNIQUE  -- R2: each category has a distinct name
        CHECK (length(trim(cat_name)) > 0)
);

-- Prevent case- or whitespace-variant duplicate categories (e.g., 'Mountain' vs 'mountain')
CREATE UNIQUE INDEX uq_category_name_ci
    ON category (LOWER(TRIM(cat_name)));

-- MODEL: bicycle models belonging to a category
CREATE TABLE model (
    mod_id    SERIAL PRIMARY KEY,
    cat_id    INTEGER     NOT NULL,  -- R2: each bicycle model belongs to exactly one category
    mod_name  VARCHAR(80) NOT NULL CHECK (length(trim(mod_name)) > 0),
    mod_brand VARCHAR(80) NOT NULL CHECK (length(trim(mod_brand)) > 0),
    CONSTRAINT uq_model_brand_name UNIQUE (mod_brand, mod_name),
    CONSTRAINT fk_model_category
        FOREIGN KEY (cat_id) REFERENCES category (cat_id)
        ON DELETE RESTRICT  -- Do not delete a category while bicycle models still belong to it
);

-- Prevent case- or whitespace-variant duplicate brand + model pairs
CREATE UNIQUE INDEX uq_model_brand_name_ci
    ON model (LOWER(TRIM(mod_brand)), LOWER(TRIM(mod_name)));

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
    site_name    VARCHAR(100) NOT NULL UNIQUE CHECK (length(trim(site_name)) > 0),
    site_address VARCHAR(200) NOT NULL UNIQUE CHECK (length(trim(site_address)) > 0)
);

-- Prevent case- or whitespace-variant duplicate site names or addresses
CREATE UNIQUE INDEX uq_pickup_site_name_ci
    ON pickup_site (LOWER(TRIM(site_name)));
CREATE UNIQUE INDEX uq_pickup_site_address_ci
    ON pickup_site (LOWER(TRIM(site_address)));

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
-- R1: overlapping non-cancelled bookings per customer and per bike are blocked by trigger trg_check_rent_overlaps
-- R4: releasing a bicycle back to available on cancel/complete is handled by the application (Part G)
-- R9 & R10: blocking rentals of damaged bikes or bikes undergoing maintenance is handled by the application (Part G)
CREATE TABLE rent (
    rent_id     SERIAL PRIMARY KEY,
    cus_id      INTEGER   NOT NULL,  -- R1: each booking is made by exactly one customer
    bike_id     INTEGER   NOT NULL,  -- R1: each booking reserves or rents exactly one bicycle
    rent_date   DATE      NOT NULL DEFAULT CURRENT_DATE,
    rent_pickup TIMESTAMP NOT NULL,  -- R8: each booking must have a start time
    rent_return TIMESTAMP NOT NULL,  -- R8: each booking must have an end time
    rent_status INTEGER   NOT NULL,  -- R4: each booking must have exactly one status
    -- Pickup cannot occur on a date earlier than when the booking was made
    CONSTRAINT chk_rent_pickup_not_before_booking
        CHECK (rent_pickup >= rent_date::timestamp),
    -- R8: end time must be later than start time and minimum rental duration is 1 hour
    CONSTRAINT chk_rent_duration
        CHECK (rent_return >= rent_pickup + INTERVAL '1 hour'),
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
-- R9: overlapping repairs and repairs overlapping non-cancelled bookings are blocked by trigger trg_check_repair_rules
CREATE TABLE repair (
    repair_id    SERIAL PRIMARY KEY,
    bike_id      INTEGER   NOT NULL,  -- R9: each repair record belongs to exactly one bicycle
    repair_start TIMESTAMP NOT NULL,  -- R9: repair start time is mandatory
    repair_end   TIMESTAMP NULL,      -- R9: NULL indicates the repair is still in progress
    -- R9: a finished repair must end strictly after it starts
    CONSTRAINT chk_repair_dates
        CHECK (repair_end IS NULL OR repair_end > repair_start),
    CONSTRAINT fk_repair_bike
        FOREIGN KEY (bike_id) REFERENCES bike (bike_id)
        ON DELETE CASCADE  -- Repair logs belong strictly to a bike and have no standalone meaning if the bike is removed
);

-- R9: a bicycle cannot have more than one unfinished repair at the same time
CREATE UNIQUE INDEX uq_repair_one_open_per_bike
    ON repair (bike_id)
    WHERE repair_end IS NULL;

-- 3. Integrity triggers

-- R1: Block overlapping non-cancelled bookings for the same bicycle or the same customer
-- (back-to-back bookings where one ends when the next starts are allowed)
CREATE FUNCTION fn_check_rent_overlaps()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_status     VARCHAR(20);
    v_exclude_id INTEGER := -1;
BEGIN
    IF TG_OP = 'UPDATE' THEN
        v_exclude_id := OLD.rent_id;
    END IF;

    SELECT status_name INTO v_status
    FROM rent_status
    WHERE status_id = NEW.rent_status;

    IF v_status <> 'cancelled' THEN
        -- R1: Same bicycle cannot have two overlapping non-cancelled bookings
        IF EXISTS (
            SELECT 1
            FROM rent r
            JOIN rent_status rs ON rs.status_id = r.rent_status
            WHERE r.bike_id = NEW.bike_id
              AND r.rent_id <> v_exclude_id
              AND rs.status_name <> 'cancelled'
              AND NEW.rent_pickup < r.rent_return
              AND r.rent_pickup < NEW.rent_return
        ) THEN
            RAISE EXCEPTION 'R1 violation: bicycle % has an overlapping booking in that time window.', NEW.bike_id;
        END IF;

        -- R1: Same customer cannot have two overlapping non-cancelled bookings
        IF EXISTS (
            SELECT 1
            FROM rent r
            JOIN rent_status rs ON rs.status_id = r.rent_status
            WHERE r.cus_id = NEW.cus_id
              AND r.rent_id <> v_exclude_id
              AND rs.status_name <> 'cancelled'
              AND NEW.rent_pickup < r.rent_return
              AND r.rent_pickup < NEW.rent_return
        ) THEN
            RAISE EXCEPTION 'R1 violation: customer % has an overlapping booking in that time window.', NEW.cus_id;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_check_rent_overlaps
    BEFORE INSERT OR UPDATE ON rent
    FOR EACH ROW
    EXECUTE FUNCTION fn_check_rent_overlaps();

-- R9: Block overlapping repair records and repairs that collide with non-cancelled bookings
CREATE FUNCTION fn_check_repair_rules()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_exclude_id INTEGER := -1;
BEGIN
    IF TG_OP = 'UPDATE' THEN
        v_exclude_id := OLD.repair_id;
    END IF;

    -- Same bicycle cannot have two overlapping repair records
    IF EXISTS (
        SELECT 1
        FROM repair rp
        WHERE rp.bike_id = NEW.bike_id
          AND rp.repair_id <> v_exclude_id
          AND (rp.repair_end IS NULL OR NEW.repair_start < rp.repair_end)
          AND (NEW.repair_end IS NULL OR rp.repair_start < NEW.repair_end)
    ) THEN
        RAISE EXCEPTION 'R9 violation: bicycle % already has an overlapping repair record.', NEW.bike_id;
    END IF;

    -- Repair period cannot overlap any non-cancelled booking for the same bicycle
    IF EXISTS (
        SELECT 1
        FROM rent r
        JOIN rent_status rs ON rs.status_id = r.rent_status
        WHERE r.bike_id = NEW.bike_id
          AND rs.status_name <> 'cancelled'
          AND (NEW.repair_end IS NULL OR r.rent_pickup < NEW.repair_end)
          AND NEW.repair_start < r.rent_return
    ) THEN
        RAISE EXCEPTION 'R9 violation: repair for bicycle % overlaps a non-cancelled booking.', NEW.bike_id;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_check_repair_rules
    BEFORE INSERT OR UPDATE ON repair
    FOR EACH ROW
    EXECUTE FUNCTION fn_check_repair_rules();