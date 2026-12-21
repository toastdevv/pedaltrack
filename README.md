# PedalTrack

PedalTrack is a bicycle rental platform for **Ifrane, Fes-Meknes, Morocco**, built with **Next.js 16** (App Router, React 19, TypeScript, Tailwind CSS v4) and **PostgreSQL** (using the [`postgres`](https://github.com/porsager/postgres) driver).

This guide walks through installing all prerequisites (**Node.js**, **npm**, and **PostgreSQL**), creating the database, loading the schema and sample data, and running the application on **Linux**, **macOS**, and **Windows**.

---

## Table of Contents

- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [1. Install Node.js and npm](#1-install-nodejs-and-npm)
  - [Linux](#linux)
  - [macOS](#macos)
  - [Windows](#windows)
  - [Verify Node.js and npm](#verify-nodejs-and-npm)
- [2. Install and Start PostgreSQL](#2-install-and-start-postgresql)
  - [Linux](#linux-1)
  - [macOS](#macos-1)
  - [Windows](#windows-1)
  - [Verify PostgreSQL](#verify-postgresql)
- [3. Create the `pedaltrack` Database](#3-create-the-pedaltrack-database)
  - [Linux](#linux-2)
  - [macOS](#macos-2)
  - [Windows](#windows-2)
- [4. Install Project Dependencies](#4-install-project-dependencies)
- [5. Configure Environment Variables](#5-configure-environment-variables)
  - [Create `.env` from `.env.example`](#create-env-from-envexample)
  - [If Your Local PostgreSQL Uses a Password](#if-your-local-postgresql-uses-a-password)
- [6. Set Up the Schema and Sample Data](#6-set-up-the-schema-and-sample-data)
  - [Using the npm Scripts (Recommended)](#using-the-npm-scripts-recommended)
  - [Expected Row Counts](#expected-row-counts)
  - [Alternative: Using `psql` Directly](#alternative-using-psql-directly)
- [7. Run the Application](#7-run-the-application)
  - [Development Mode](#development-mode)
  - [Production Build](#production-build)
  - [Linting and Type Checking](#linting-and-type-checking)
- [Available Scripts](#available-scripts)
- [Troubleshooting](#troubleshooting)
- [Screens & Database Tables](#screens--database-tables)
- [Application Screenshots](#application-screenshots)
- [Constraint Rejection Example](#constraint-rejection-example)
- [AI Tools Used](#ai-tools-used)

---

## Project Structure

```text
.
├── README.md                 # Setup guide, screen-to-table map, screenshots, AI disclosure
├── schema.sql                # PostgreSQL schema (tables, indexes, integrity triggers)
├── data.sql                  # Sample data (inserts, sequence resets, row-count checks)
├── netlify.toml              # Netlify build configuration (targets Node 22)
├── screenshots/              # Captured screenshots of every screen & constraint rejection
└── pedaltrack/               # Next.js 16 application
    ├── .env.example          # Committed template for local environment variables
    ├── .env                  # Your local env file (gitignored, created in step 5)
    ├── package.json          # Dependencies and npm scripts (app + database scripts)
    ├── app/                  # Next.js App Router pages, layouts, and explicit API routes
    │   ├── (site)/           # Public pages: `/`, `/models`, `/stations`, `/contact`
    │   └── api/              # REST API routes backed by PostgreSQL transactions
    ├── components/           # UI, modal, and 3D scene components
    ├── lib/
    │   ├── db.ts             # Shared PostgreSQL client (`sql` tagged template export)
    │   ├── catalog-media.ts  # Backend-only stock photo & spec enrichment registry
    │   ├── format.ts         # Currency, date, and dialog light-dismiss helpers
    │   └── types.ts          # Shared TypeScript interfaces
    └── scripts/
        └── seed.mjs          # Node.js runner for scripts/schema.sql and scripts/data.sql
```

---

## Prerequisites

| Tool | Required Version | Notes |
| --- | --- | --- |
| **Node.js** | `>= 20.11.0` (**22 LTS** recommended) | Matches `netlify.toml` (`NODE_VERSION = "22"`), Next.js 16 (`>= 20.9.0`), and `import.meta.dirname` in `pedaltrack/scripts/seed.mjs` (`>= 20.11.0`). |
| **npm** | Bundled with Node.js | Automatically installed alongside Node.js; no separate installation needed. |
| **PostgreSQL** | `>= 14` (latest stable recommended) | Local server listening on `localhost:5432`. |

If you already have all three installed and running, skip ahead to [Step 3: Create the `pedaltrack` Database](#3-create-the-pedaltrack-database).

---

## 1. Install Node.js and npm

`npm` ships inside Node.js, so installing Node.js gives you both `node` and `npm`.

### Linux

**Option A: Using `nvm` (recommended on any distro, avoids old OS packages):**

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
# Restart your shell, or reload your profile (e.g. source ~/.bashrc or ~/.zshrc), then:
nvm install 22
nvm use 22
```

**Option B: Distribution package manager:**

- **Ubuntu / Debian** (via NodeSource for Node 22):
  ```bash
  sudo apt-get update && sudo apt-get install -y curl
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y nodejs
  ```
- **Fedora:**
  ```bash
  sudo dnf install -y nodejs22
  ```
- **Arch Linux:**
  ```bash
  sudo pacman -S nodejs npm
  ```

### macOS

**Option A: Homebrew (recommended):**

If you don't have Homebrew yet, install it from [brew.sh](https://brew.sh/). Then run:

```bash
brew install node@22
brew link --force --overwrite node@22
```

*(Alternatively, `brew install node` installs the latest Node release.)*

**Option B: Official installer:**

Download and run the **LTS (v22.x)** `.pkg` installer from [nodejs.org](https://nodejs.org/).

**Option C: Using `nvm`:**

Same commands as the [Linux `nvm` option](#linux) above.

### Windows

**Option A: `winget` (recommended, run in PowerShell or Terminal):**

```powershell
winget install --id OpenJS.NodeJS.LTS -e
```

**Option B: Official installer:**

1. Download the **LTS (v22.x)** Windows `.msi` installer from [nodejs.org](https://nodejs.org/).
2. Run the installer with default options (make sure **"Add to PATH"** remains enabled).

> **Important:** After installing on Windows, **close and reopen** your terminal (PowerShell, Command Prompt, or VS Code terminal) so it picks up the updated `PATH`.

### Verify Node.js and npm

Run these commands on any OS:

```bash
node -v   # Should print v20.11+ (e.g. v22.x.x)
npm -v    # Should print 10.x or newer
```

---

## 2. Install and Start PostgreSQL

### Linux

- **Ubuntu / Debian:**
  ```bash
  sudo apt-get update
  sudo apt-get install -y postgresql postgresql-contrib
  sudo systemctl enable --now postgresql
  ```

- **Fedora:**
  ```bash
  sudo dnf install -y postgresql-server postgresql-contrib
  sudo postgresql-setup --initdb
  sudo systemctl enable --now postgresql
  ```

- **Arch Linux:**
  ```bash
  sudo pacman -S postgresql
  sudo -iu postgres initdb -D /var/lib/postgres/data
  sudo systemctl enable --now postgresql
  ```

> **Note on Linux auth:** By default, many Linux distros configure local TCP (`127.0.0.1`) connections to require a password (`scram-sha-256` or `md5`) while Unix socket (`sudo -u postgres psql`) uses `peer` auth. If `npm run db:reset` later reports a password authentication error, set a password for the `postgres` role (see [If Your Local PostgreSQL Uses a Password](#if-your-local-postgresql-uses-a-password)):
> ```bash
> sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD 'your_password';"
> ```

### macOS

**Option A: Homebrew (recommended):**

```bash
brew install postgresql@17
brew services start postgresql@17
```

Add the PostgreSQL binaries (`psql`, `createdb`, `pg_isready`) to your `PATH` if they aren't found automatically:

- Apple Silicon (M1–M4):
  ```bash
  echo 'export PATH="/opt/homebrew/opt/postgresql@17/bin:$PATH"' >> ~/.zshrc
  source ~/.zshrc
  ```
- Intel Mac:
  ```bash
  echo 'export PATH="/usr/local/opt/postgresql@17/bin:$PATH"' >> ~/.zshrc
  source ~/.zshrc
  ```

**Option B: Postgres.app:**

Download and launch [Postgres.app](https://postgresapp.com/), click **Initialize** to start a local server on port `5432`, and optionally add its `bin` folder to `PATH` so `psql` works in your terminal.

### Windows

**Option A: Official EDB installer (recommended for beginners):**

1. Download the PostgreSQL installer for Windows from [postgresql.org/download/windows](https://www.postgresql.org/download/windows/).
2. Run the installer with default components (PostgreSQL Server, pgAdmin 4, Command Line Tools).
3. **Remember the password** you set for the `postgres` superuser; you will need it for `pedaltrack/.env`.
4. Keep the default port **`5432`**.
5. PostgreSQL starts automatically as a Windows service.

**Option B: `winget`:**

```powershell
winget install --id PostgreSQL.PostgreSQL.17 -e
```

If `psql` is not found in your terminal after installing, add PostgreSQL's `bin` directory (typically `C:\Program Files\PostgreSQL\17\bin`) to your User/System **Path** environment variable, then reopen your terminal.

### Verify PostgreSQL

```bash
psql --version
pg_isready -h localhost -p 5432
```

`pg_isready` should output:

```text
localhost:5432 - accepting connections
```

*(If `pg_isready` is not installed/on `PATH`, you can skip straight to Step 3 and test with `psql` or the service manager.)*

---

## 3. Create the `pedaltrack` Database

Before running the schema and seed scripts, create an empty database named `pedaltrack`.

### Linux

```bash
sudo -u postgres createdb pedaltrack
```

*(If it already exists, you can continue directly to Step 4.)*

### macOS

On Homebrew PostgreSQL, the default superuser is usually your **macOS username** rather than `postgres`. Create both the `postgres` superuser role (so the default `.env.example` works out of the box) and the `pedaltrack` database:

```bash
# 1. Create the `postgres` role if it doesn't already exist
createuser -s postgres

# 2. Create the database owned by `postgres`
createdb -O postgres pedaltrack
```

*(On Postgres.app, `postgres` is normally already created; just run `createdb pedaltrack` or create it in the GUI/CLI.)*

### Windows

Open **SQL Shell (psql)** from the Start Menu (press Enter to accept defaults for Server, Database, Port, Username, then enter the password you chose during installation), and run:

```sql
CREATE DATABASE pedaltrack;
```

Or from PowerShell / Command Prompt (once `psql` is on `PATH`):

```powershell
psql -U postgres -h localhost -p 5432 -c "CREATE DATABASE pedaltrack;"
```

---

## 4. Install Project Dependencies

All app commands and database scripts run from inside the `pedaltrack/` directory:

```bash
cd pedaltrack
npm install
```

*(On Linux, macOS, and Windows PowerShell/CMD, the command is identical.)*

---

## 5. Configure Environment Variables

Next.js automatically loads environment variables from `pedaltrack/.env` on the server (and `pedaltrack/scripts/seed.mjs` loads the same file using `@next/env`).

`pedaltrack/.env` is **gitignored** so personal credentials are never committed. `pedaltrack/.env.example` is committed as a ready-to-copy template.

### Create `.env` from `.env.example`

From inside `pedaltrack/`:

- **Linux / macOS (Bash/Zsh):**
  ```bash
  cp .env.example .env
  ```
- **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```
- **Windows (Command Prompt):**
  ```cmd
  copy .env.example .env
  ```

Default contents of `pedaltrack/.env`:

```env
# PostgreSQL connection URL (no password needed for local trust/peer auth)
# With a password: postgresql://postgres:<password>@localhost:5432/pedaltrack
DATABASE_URL=postgresql://postgres@localhost:5432/pedaltrack

# Optional password override (read automatically by postgres.js and psql when set)
PGPASSWORD=
```

### If Your Local PostgreSQL Uses a Password

This is always the case for the Windows installer and often the case on Linux TCP connections. Update **either** `PGPASSWORD` **or** `DATABASE_URL` inside `pedaltrack/.env`:

- **Option 1 (simplest, avoids URL-encoding special characters):**
  ```env
  DATABASE_URL=postgresql://postgres@localhost:5432/pedaltrack
  PGPASSWORD=your_password_here
  ```
- **Option 2 (inline in the URL):**
  ```env
  DATABASE_URL=postgresql://postgres:your_password_here@localhost:5432/pedaltrack
  PGPASSWORD=
  ```
  > If using Option 2 and your password contains special URL characters (such as `@`, `:`, `/`, `#`, or `%`), percent-encode them first (e.g. `@` → `%40`). Option 1 does not need encoding.

---

## 6. Set Up the Schema and Sample Data

### Using the npm Scripts (Recommended)

From inside `pedaltrack/`, run:

```bash
npm run db:reset
```

This runs [`pedaltrack/scripts/seed.mjs`](pedaltrack/scripts/seed.mjs), which reads [`schema.sql`](schema.sql) and [`data.sql`](data.sql) from the repository root, executes each inside a PostgreSQL transaction, resets all `SERIAL` sequences, and prints a row-count summary table.

You can also run the two stages individually:

```bash
# 1. Drop and recreate all tables, indexes, and integrity triggers
npm run db:schema

# 2. Insert sample data and reset SERIAL sequences
npm run db:seed
```

> **Note:** `data.sql` inserts explicit primary key IDs, so running `npm run db:seed` twice in a row without resetting the schema will fail cleanly (and roll back) with a duplicate key error. Use `npm run db:reset` whenever you want a fresh database state.

### Expected Row Counts

After `npm run db:reset` (or `npm run db:seed`), the script outputs:

| Table | Rows |
| --- | ---: |
| `customer` | 15 |
| `category` | 10 |
| `model` | 15 |
| `bike_condition` | 3 |
| `pickup_site` | 10 |
| `rent_status` | 4 |
| `bike` | 30 |
| `rent` | 30 |
| `payment` | 30 |
| `repair` | 30 |

It also creates two integrity triggers: `trg_check_rent_overlaps` and `trg_check_repair_rules`.

### Alternative: Using `psql` Directly

If you prefer running the SQL files manually from the **repository root**:

- **Linux:**
  ```bash
  sudo -u postgres psql -d pedaltrack -f schema.sql
  sudo -u postgres psql -d pedaltrack -f data.sql
  ```
- **macOS / Windows:**
  ```bash
  psql -U postgres -h localhost -p 5432 -d pedaltrack -f schema.sql
  psql -U postgres -h localhost -p 5432 -d pedaltrack -f data.sql
  ```

---

## 7. Run the Application

All commands below are run from inside `pedaltrack/`.

### Development Mode

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Edits reload automatically.

### Production Build

```bash
npm run build
npm run start
```

Open [http://localhost:3000](http://localhost:3000).

### Linting and Type Checking

```bash
npm run lint
npx tsc --noEmit
```

---

## Available Scripts

Run inside `pedaltrack/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Next.js development server on `http://localhost:3000`. |
| `npm run build` | Builds the Next.js production bundle. |
| `npm run start` | Starts the production server after `npm run build`. |
| `npm run lint` | Runs ESLint across the project. |
| `npm run db:schema` | Executes `../schema.sql` inside a transaction (drops & recreates schema + triggers). |
| `npm run db:seed` | Executes `../data.sql` inside a transaction (inserts sample data, resets sequences, prints row counts). |
| `npm run db:reset` | Runs `db:schema` followed by `db:seed` for a clean database reset. |

---

## Troubleshooting

- **`ECONNREFUSED 127.0.0.1:5432`**
  PostgreSQL is not running or is listening on a different port.
  - **Linux:** `sudo systemctl start postgresql`
  - **macOS:** `brew services start postgresql@17` (or start Postgres.app)
  - **Windows:** Open **Services** (`services.msc`), find `postgresql-x64-*`, and click **Start**.

- **`password authentication failed for user "postgres"` (code `28P01`)**
  Your local PostgreSQL server requires a password, or `PGPASSWORD` / `DATABASE_URL` in `pedaltrack/.env` does not match it.
  - Set `PGPASSWORD=<your_password>` in `pedaltrack/.env` (see [Step 5](#if-your-local-postgresql-uses-a-password)).
  - On Linux, if you never set a password for `postgres`, run:
    ```bash
    sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD 'your_password';"
    ```

- **`role "postgres" does not exist` (common on macOS Homebrew)**
  Run `createuser -s postgres`, then `createdb -O postgres pedaltrack` (or update the username in `DATABASE_URL` to your macOS username).

- **`database "pedaltrack" does not exist` (code `3D000`)**
  Complete [Step 3: Create the `pedaltrack` Database](#3-create-the-pedaltrack-database) before running `npm run db:reset`.

- **`duplicate key value violates unique constraint` when running `npm run db:seed`**
  The database already contains seeded rows with explicit IDs. Run `npm run db:reset` to recreate the schema and seed cleanly.

- **`DATABASE_URL is not set. Check your pedaltrack/.env file.`**
  Make sure you copied `pedaltrack/.env.example` to `pedaltrack/.env` (not `.env.txt` on Windows; check file extensions in File Explorer or create it via terminal).

- **`node`, `npm`, or `psql` is not recognized (Windows)**
  Close and reopen your terminal after installation. If it still fails, verify that Node.js (`C:\Program Files\nodejs\`) and PostgreSQL (`C:\Program Files\PostgreSQL\17\bin\`) are listed in your **Path** environment variable.

- **`import.meta.dirname` error / `undefined` path in `scripts/seed.mjs`**
  Your Node.js version is older than `20.11.0`. Check `node -v` and upgrade to Node.js **22 LTS** (Step 1).

- **Port `3000` is already in use**
  Stop the other process using port `3000`, or run Next.js on a different port:
  ```bash
  npx next dev -p 3001
  ```

---

## Screens & Database Tables

All application data flows through explicit Next.js API routes under `pedaltrack/app/api/` using the `postgres` driver. Mutations run inside PostgreSQL transactions (`sql.begin(...)`), and every SQL query in the route handlers includes an adjacent `// Example query:` comment showing the concrete PostgreSQL statement.

| Screen / Modal | Route / Entry | API Endpoint(s) | Tables Read | Tables Written | Rules / Constraints Enforced |
| --- | --- | --- | --- | --- | --- |
| **Navbar: Models Bento Dropdown** | Hover over **Models** | `GET /api/models?featured=true` | `model`, `category`, `bike`, `bike_condition`, `pickup_site`, `repair`, `rent`, `rent_status` | — | R2, R3, R9, R10 (live availability across 4 featured models) |
| **Landing Page: Hero** | `/` | None (interactive 3D model & navigation) | — | — | — |
| **Landing Page: Gallery & Reflective Card Modal** | `/` (scrolled) | `GET /api/models?gallery=true` | `model`, `category`, `bike`, `bike_condition`, `pickup_site`, `repair`, `rent`, `rent_status` | — | R2, R3, R9, R10 (8 diverse models across 8 categories) |
| **Models Catalog & Filters** | `/models` | `GET /api/models` (with `category`, `model`, `site`, `minRate`, `maxRate`) | `model`, `category`, `bike`, `bike_condition`, `pickup_site`, `repair`, `rent`, `rent_status` | — | R2, R3, R5, R9, R10 (filters by model, category, pickup site, and rate range; shows unavailable units with badges) |
| **Model Info Sheet Modal** | `/models?model=<mod_id>` | Uses data from `GET /api/models` | `model`, `category`, `bike`, `bike_condition`, `pickup_site`, `repair`, `rent`, `rent_status` | — | R3, R9, R10 (per-unit station, condition, and active repair display; disables Rent when 0 units are rentable) |
| **2-Phase Reservation Modal** | **Rent** inside `/models?model=<mod_id>` | `POST /api/reservations` | `bike`, `bike_condition`, `pickup_site`, `model`, `repair`, `rent_status`, `rent` (via trigger) | `customer` (upsert by `cus_phone`), `rent` (`reserved`), `payment` (optional if **Pay Now**) | **R1** (`trg_check_rent_overlaps`), **R4**, **R6** (same-site pickup/return), **R7**, **R8** (`chk_rent_duration` ≥ 1h), **R9** (active/overlapping repair block), **R10** (damaged bike block) |
| **Reservation Success Modal ("Hooray!")** | Opens after `POST /api/reservations` returns `201` | None (displays returned `rent_id`) | — | — | Displays the generated `rent_id` confirmation code |
| **Stations Directory** | `/stations` | `GET /api/stations` | `pickup_site`, `bike`, `model`, `category`, `bike_condition`, `repair`, `rent`, `rent_status` | — | **R5** (displays `x / 15` capacity per site), R9, R10 |
| **Station Bikes Modal** | `/stations?station=<site_id>` | Uses data from `GET /api/stations` | `pickup_site`, `bike`, `model`, `category`, `bike_condition`, `repair`, `rent`, `rent_status` | — | R5, R6, R9, R10 (selects a rentable bike and routes to `/models?model=<mod_id>&site=<site_id>`) |
| **My Reservation Modal (Lookup, Pay, Cancel)** | Navbar → **My Reservation** | `POST /api/reservations/lookup`, `POST /api/reservations/[id]/payments`, `PATCH /api/reservations/[id]` | `rent`, `rent_status`, `customer`, `bike`, `model`, `category`, `bike_condition`, `pickup_site`, `payment` | `payment` (partial/full balance insert), `rent` (status update to `cancelled`) | **R4** (cancelling a `reserved` booking frees the bike), **R7** (zero, one, or multiple payments per booking) |
| **Contact Page** | `/contact` | None (static informational page) | — | — | Displays PedalTrack address, placeholder phone (`+212 0 00 00 00 00`), email, and AUI attribution |

---

## Application Screenshots

All screenshots below were captured against the running Next.js 16 production build connected to the seeded PostgreSQL database (`1440×900` dark theme).

### 1. Landing Page: Hero
Interactive 3D bicycle viewer, animated headline, and transparent top navigation bar with the **Models**, **Stations**, **Contact**, and **My Reservation** controls.

![Landing page hero section](screenshots/01-landing-hero.png)

### 2. Landing Page: Gallery & Bike Detail Modal
Scrolling down displays 8 diverse models fetched from `GET /api/models?gallery=true`. Clicking a gallery item opens the reflective card modal with live availability, stations, specs, and a **Rent this bike** link to `/models?model=<mod_id>`.

![Landing page gallery modal showing Trek Marlin 5](screenshots/02-landing-gallery-modal.png)

### 3. Models Catalog & Filters (`/models`)
Homogeneous grid of all 15 database models with filter controls for **Model**, **Category**, **Pickup Site**, and a double-thumb **Hourly Rate** range slider (`20 – 40 MAD/h` from live DB bounds).

![Models catalog page with filters](screenshots/03-models-catalog.png)

### 4. Model Info Sheet Modal (`/models?model=10`)
URL-synced modal showing the stationary bike photo on the left and curated specifications plus every physical fleet unit (`Unit #10` at University Residence in `good` condition, `Unit #25` at Dayet Aoua in `scuffed` condition) on the right.

![Model info sheet modal for Giant Explore E+](screenshots/04-model-info-modal.png)

### 5. Reservation Modal (Step 1: Reservation Details)
Clicking **Rent** slides into the 2-phase booking flow. Step 1 lets the rider choose a rentable pickup station/unit (showing any upcoming seeded bookings, e.g., `Booked: 10 Jan, 10:00 – 10 Jan, 13:00` on Unit `#10`), select pickup/return times, and preview the estimated MAD total.

![Reservation modal step 1 with existing booking notice](screenshots/05-reservation-step1.png)

### 6. Constraint Rejection During Insert (Business Rule 1)
Attempted reservation for **Bike `#10`** from `2027-01-10 11:00` to `2027-01-10 14:00`, which overlaps the existing seeded booking (`rent_id = 29`: `2027-01-10 10:00` to `13:00`). PostgreSQL trigger `trg_check_rent_overlaps` rejects the `INSERT INTO rent`, rolls back the transaction, and returns a clear `409 Conflict` alert in the UI. See [Constraint Rejection Example](#constraint-rejection-example) below for the exact SQL and database error message.

![Constraint rejection error when attempting overlapping booking](screenshots/06-constraint-rejection.png)

### 7. Reservation Success Modal ("Hooray!")
After adjusting the time window to a non-overlapping slot (`2027-01-12 10:00`–`12:00`) and confirming, the transaction commits and opens the confirmation modal with synchronized left/right confetti cannons and the generated `rent_id` reservation code (`#37` in this capture after earlier rolled-back test inserts incremented the sequence).

![Reservation success modal with code and confetti](screenshots/07-reservation-success.png)

### 8. Stations Directory (`/stations`)
Directory of all 10 registered Ifrane pickup sites showing current availability and Business Rule 5 capacity (`x / 15 bikes`).

![Stations directory page](screenshots/08-stations-directory.png)

### 9. Station Bikes Modal (`/stations?station=5`, Dayet Aoua)
Shows all bikes docked at the selected pickup site, including `good`, `scuffed`, and disabled `Under Repair` units (`Decathlon Riverside 500 #15`, demonstrating Business Rule 9). Selecting a rentable bike lights up the **Rent this bike** CTA button, routing directly to `/models?model=<mod_id>&site=<site_id>`.

![Station bikes modal for Dayet Aoua showing Under Repair bike](screenshots/09-station-bikes-modal.png)

### 10. My Reservation Modal (Lookup, Pay Balance, Cancel)
Look up a booking using both **Reservation Code** (`30`) and **Phone Number** (`0612345015`). Displays live booking status, pickup window, customer info, payment history, remaining balance, **Pay Balance** (Business Rule 7), and **Cancel Reservation** (Business Rule 4).

![My Reservation lookup modal showing seeded booking #30](screenshots/10-reservation-lookup-modal.png)

### 11. Contact Page (`/contact`)
Clean PedalTrack contact card echoing the footer metadata (`Avenue Hassan II, Ifrane 53000, Morocco`, placeholder phone `+212 0 00 00 00 00`, `hello@pedaltrack.ma`), Al Akhawayn University attribution, and quick links to **Browse Models** and **Explore Stations**.

![Contact page](screenshots/11-contact-page.png)

---

## Constraint Rejection Example

In **`screenshots/06-constraint-rejection.png`**, the application attempts to insert a reservation for **Unit `#10` (Giant Explore E+)** from `2027-01-10 11:00:00` to `2027-01-10 14:00:00`, colliding with seeded reservation `rent_id = 29` (`2027-01-10 10:00:00` to `13:00:00` on `bike_id = 10`).

**Rejected SQL statement inside the booking transaction:**
```sql
INSERT INTO rent (cus_id, bike_id, rent_date, rent_pickup, rent_return, rent_status)
VALUES (16, 10, CURRENT_DATE, TIMESTAMP '2027-01-10 11:00:00', TIMESTAMP '2027-01-10 14:00:00', 3);
```

**PostgreSQL trigger (`trg_check_rent_overlaps` → `fn_check_rent_overlaps()`) error:**
```text
ERROR: R1 violation: bicycle 10 has an overlapping booking in that time window.
```

**API response (`HTTP 409 Conflict`):**
```json
{
  "error": "This bicycle is already reserved during that time window. Please choose another time slot or unit."
}
```

Because the entire reservation runs inside `sql.begin(...)`, PostgreSQL rolls back the whole transaction (including the preceding customer upsert), so no partial or inconsistent row is ever persisted.

Other rejected-insert constraints enforced by the database and API routes (all verified by automated tests against `next start`):
- **R1 (customer overlap):** `ERROR: R1 violation: customer <id> has an overlapping booking in that time window.` (`HTTP 409`)
- **R8 (minimum 1h duration):** `CHECK` constraint `chk_rent_duration` rejects bookings shorter than 1 hour (`HTTP 400`).
- **R9 (active/overlapping repair):** Blocks renting bikes with an open (`repair_end IS NULL`) or overlapping maintenance record such as Bike `#15` (`HTTP 409`).
- **R10 (damaged bike):** Blocks renting bikes whose condition is `'damaged'` such as Bikes `#26–#30` (`HTTP 409`).

---

## AI Tools Used

**Google Antigravity (Gemini)**: Interactive requirements interview (`/grill-me`), building the Next.js 16 frontend pages and modals (`/models`, `/stations`, `/contact`, My Reservation lookup modal, navbar/footer/gallery updates), implementing explicit PostgreSQL API routes and transactions with `// Example query:` comments, sourcing and verifying Unsplash stock imagery URLs, running automated API/constraint tests, capturing headless Chromium screenshots of all screens, and updating this `README.md`.

All domain modeling, the 10 business rules, relational schema design, design and workflow decisions, manual testing, and final review were completed by the project team: **Ismail Hajji (178219), Rayane Benamre (182825), Aya Atif (152935), and Samia Baqqali Hassani (163271)**.
