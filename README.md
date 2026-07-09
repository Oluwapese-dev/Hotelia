# LuxeHost SaaS

LuxeHost is a modern, premium Property Management System (PMS) built for boutique hotels and hospitality businesses. It provides a comprehensive dashboard for managing reservations, rooms, guests, and housekeeping in a multi-tenant environment.

## 🚀 Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Monorepo**: [Turborepo](https://turbo.build/) + [pnpm](https://pnpm.io/) workspaces
- **Database & Auth**: [Supabase](https://supabase.com/) (PostgreSQL with Row Level Security)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) & [shadcn/ui](https://ui.shadcn.com/)
- **Language**: TypeScript

## ✨ Features

- **Multi-Tenant Architecture**: Robust PostgreSQL Row Level Security (RLS) ensures data isolation between different hotel organizations.
- **Authentication**: Secure login and signup flows managed by Supabase SSR.
- **Dashboard Analytics**: High-level KPIs tracking revenue, occupancy rates, and active guests.
- **Reservation Management**: Create and track bookings, assign guests to specific dates and rooms.
- **Calendar View**: A visual 14-day timeline grid to easily spot overlapping bookings and room availability.
- **Housekeeping Kanban Board**: Quickly manage room cleaning status (Clean, Dirty, Maintenance) with an interactive board.
- **Guest CRM**: Track guest profiles, contact information, and VIP status.

## 🛠️ Getting Started

### Prerequisites
- Node.js (v18+)
- `pnpm` (`npm install -g pnpm`)
- Docker (for local Supabase)

### 1. Database Setup
We use Supabase CLI for local database development. 

```bash
# Start the local Supabase containers
supabase start

# Apply the initial schema and seed data
supabase db reset
```
*(You can access the local database studio at `http://127.0.0.1:53323`)*

### 2. Environment Variables
Ensure you have a `.env` file in the root or in `apps/web` with your Supabase keys. For local development, these are typically provided by `supabase start`.
```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:53321
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Install & Run
```bash
# Install dependencies across the monorepo
pnpm install

# Start the development server
pnpm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).

## 📁 Project Structure

```
├── apps/
│   └── web/                 # Next.js Application
│       ├── src/app/         # Next.js App Router (Dashboard, Login, API)
│       └── src/components/  # shadcn/ui components
├── supabase/
│   ├── migrations/          # SQL migrations defining the schema and RLS
│   └── seed.sql             # Mock data for local testing
├── turbo.json               # Turborepo pipeline configuration
└── pnpm-workspace.yaml      # pnpm workspace definition
```

## 🔐 Database Schema & Security
All tables (except global configuration tables) include a `tenant_id` column. We use PostgreSQL Row Level Security policies to ensure users can only query, insert, update, or delete records belonging to their specific `tenant_id`. The tenant context is automatically derived from the authenticated user's session using the `current_user_tenant_id()` RPC function.
