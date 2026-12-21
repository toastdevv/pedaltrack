# PedalTrack

PedalTrack is a bicycle rental platform for **Ifrane, Fes-Meknes, Morocco**, built with **Next.js 16** (App Router, React 19, TypeScript, Tailwind CSS v4) and **PostgreSQL** (using the [`postgres`](https://github.com/porsager/postgres) driver).

This guide walks through installing every prerequisite (**Node.js**, **npm**, and **PostgreSQL**), creating the database, loading the schema and sample data, and running the application on **Linux**, **macOS**, and **Windows**.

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

---

## Project Structure

```text
.
├── README.md                 # This setup guide
├── schema.sql                # PostgreSQL schema (tables, indexes, integrity triggers)
├── data.sql                  # Sample data (inserts, sequence resets, row-count checks)
├── netlify.toml              # Netlify build configuration (targets Node 22)
└── pedaltrack/               # Next.js 16 application
    ├── .env.example          # Committed template for local environment variables
    ├── .env                  # Your local env file (gitignored — created in step 5)
    ├── package.json          # Dependencies and npm scripts (app + database scripts)
    ├── app/                  # Next.js App Router pages and layouts
    ├── components/           # UI and 3D scene components
    ├── lib/
    │   └── db.ts             # Shared PostgreSQL client (`sql` tagged template export)
    └── scripts/
        └── seed.mjs          # Node.js runner for ../schema.sql and ../data.sql
```

---

## Prerequisites

| Tool | Required Version | Notes |
| --- | --- | --- |
| **Node.js** | `>= 20.11.0` (**22 LTS** recommended) | Matches `netlify.toml` (`NODE_VERSION = "22"`), Next.js 16 (`>= 20.9.0`), and `import.meta.dirname` in `pedaltrack/scripts/seed.mjs` (`>= 20.11.0`). |
| **npm** | Bundled with Node.js | Automatically installed alongside Node.js — no separate installation needed. |
| **PostgreSQL** | `>= 14` (latest stable recommended) | Local server listening on `localhost:5432`. |

If you already have all three installed and running, skip ahead to [Step 3: Create the `pedaltrack` Database](#3-create-the-pedaltrack-database).

---

## 1. Install Node.js and npm

`npm` ships inside Node.js, so installing Node.js gives you both `node` and `npm`.

### Linux

**Option A — Using `nvm` (recommended on any distro, avoids old OS packages):**

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
# Restart your shell, or reload your profile (e.g. source ~/.bashrc or ~/.zshrc), then:
nvm install 22
nvm use 22
```

**Option B — Distribution package manager:**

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

**Option A — Homebrew (recommended):**

If you don't have Homebrew yet, install it from [brew.sh](https://brew.sh/). Then run:

```bash
brew install node@22
brew link --force --overwrite node@22
```

*(Alternatively, `brew install node` installs the latest Node release.)*

**Option B — Official installer:**

Download and run the **LTS (v22.x)** `.pkg` installer from [nodejs.org](https://nodejs.org/).

**Option C — Using `nvm`:**

Same commands as the [Linux `nvm` option](#linux) above.

### Windows

**Option A — `winget` (recommended, run in PowerShell or Terminal):**

```powershell
winget install --id OpenJS.NodeJS.LTS -e
```

**Option B — Official installer:**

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

**Option A — Homebrew (recommended):**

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

**Option B — Postgres.app:**

Download and launch [Postgres.app](https://postgresapp.com/), click **Initialize** to start a local server on port `5432`, and optionally add its `bin` folder to `PATH` so `psql` works in your terminal.

### Windows

**Option A — Official EDB installer (recommended for beginners):**

1. Download the PostgreSQL installer for Windows from [postgresql.org/download/windows](https://www.postgresql.org/download/windows/).
2. Run the installer with default components (PostgreSQL Server, pgAdmin 4, Command Line Tools).
3. **Remember the password** you set for the `postgres` superuser — you will need it for `pedaltrack/.env`.
4. Keep the default port **`5432`**.
5. PostgreSQL starts automatically as a Windows service.

**Option B — `winget`:**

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

*(On Postgres.app, `postgres` is normally already created — just run `createdb pedaltrack` or create it in the GUI/CLI.)*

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

- **Option 1 (simplest — avoids URL-encoding special characters):**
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
  Make sure you copied `pedaltrack/.env.example` to `pedaltrack/.env` (not `.env.txt` on Windows — check file extensions in File Explorer or create it via terminal).

- **`node`, `npm`, or `psql` is not recognized (Windows)**
  Close and reopen your terminal after installation. If it still fails, verify that Node.js (`C:\Program Files\nodejs\`) and PostgreSQL (`C:\Program Files\PostgreSQL\17\bin\`) are listed in your **Path** environment variable.

- **`import.meta.dirname` error / `undefined` path in `scripts/seed.mjs`**
  Your Node.js version is older than `20.11.0`. Check `node -v` and upgrade to Node.js **22 LTS** (Step 1).

- **Port `3000` is already in use**
  Stop the other process using port `3000`, or run Next.js on a different port:
  ```bash
  npx next dev -p 3001
  ```
