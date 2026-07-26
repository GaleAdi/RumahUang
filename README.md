# RumahUang

Family finance management app to track expenses, set saving goals, and manage household finances together.

## Features

- **Dashboard** — Overview of spending, balance, recent transactions, and quick actions
- **Transactions** — Add, edit, and filter income/expense transactions by category
- **Categories** — Customizable expense categories with color and icon support
- **Saving Goals** — Set targets with deadlines and track progress
- **Reports** — Visual charts (trend, category breakdown, member breakdown, budget analysis) with CSV export
- **Gamification** — Achievements, streaks, weekly challenges, and family leaderboard
- **Family Management** — Invite members, assign roles (Owner/Parent/Child), and track spending per member
- **Authentication** — Email/password and Google OAuth via Supabase

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React, TypeScript, Tailwind CSS v4
- **Backend**: Next.js Server Actions, Prisma ORM
- **Database**: PostgreSQL (via Supabase)
- **Auth**: Supabase Auth (email + Google OAuth)
- **Charts**: Recharts

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (Supabase or local)
- Supabase project for auth

### Installation

```bash
# Clone the repository
git clone https://github.com/GaleAdi/RumahUang.git
cd RumahUang

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your Supabase and database credentials

# Run database migrations
npx prisma migrate dev

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
DATABASE_URL="postgresql://..."
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── app/               # Authenticated app routes (dashboard, transactions, etc.)
│   ├── auth/              # Auth callback
│   ├── join/              # Join family via invite
│   ├── login/             # Login page
│   └── signup/            # Signup page
├── components/
│   ├── auth/              # Auth components (forms, cards)
│   ├── category/          # Category components
│   ├── dashboard/         # Dashboard widgets
│   ├── family/            # Family management components
│   ├── gamification/      # Achievements, leaderboard, streaks
│   ├── goals/             # Saving goals components
│   ├── reports/           # Charts and export
│   ├── transaction/       # Transaction components
│   └── ui/                # Shared UI primitives
├── hooks/                 # Custom React hooks
├── lib/
│   ├── actions/           # Server Actions
│   ├── createBrowserClient.ts
│   ├── createRouteHandlerClient.ts
│   ├── createServerClient.ts
│   └── db.ts              # Prisma client
└── prisma/
    └── schema.prisma      # Database schema
```

## License

MIT
