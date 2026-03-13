# TradeFlow

**AI-powered lead management platform for blue-collar businesses.**

Never miss a lead while you're on a job. TradeFlow gives trade business owners — plumbers, electricians, HVAC, contractors, landscapers — the same office capabilities as large corporations, all through one app.

## Features (MVP)

- **Lead Kanban Board** — Visual pipeline with 6 stages: New → Contacted → Qualified → Proposal Sent → Won/Lost
- **AI Lead Scoring** — Automatically score each lead 0–100 based on contact info, service type, source quality, and recency
- **AI-Powered Replies** — Generate professional SMS drafts with one click using Claude AI
- **SMS Lead Capture** — Inbound SMS via Twilio automatically creates a lead and sends an AI auto-reply
- **Streaming AI Assistant** — Chat with your business data: "How many new leads today?", "Which leads need follow-up?"
- **Multi-tenant** — Each business sees only their own data, scoped by `businessId` in every query
- **Role-based auth** — Owner, Admin, Technician, Office Staff

## Tech Stack

| | |
|---|---|
| Framework | Next.js 16 App Router + TypeScript |
| Styling | Tailwind CSS + custom components |
| Database | PostgreSQL (Neon) via Prisma ORM |
| Auth | NextAuth.js v5 (credentials + JWT) |
| AI | Anthropic Claude (`claude-sonnet-4-6`) |
| SMS | Twilio |

## Setup

### 1. Clone and install

```bash
git clone <repo>
cd tradeflow
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in:
- `DATABASE_URL` — Neon PostgreSQL connection string
- `NEXTAUTH_SECRET` — run `openssl rand -base64 32`
- `ANTHROPIC_API_KEY` — from console.anthropic.com
- `TWILIO_*` — from Twilio console (optional for SMS)

### 3. Set up the database

```bash
npx prisma db push
```

### 4. Run the app

```bash
npm run dev
```

Open http://localhost:3000 → Register your business → Start adding leads.

## Twilio SMS Setup

1. Buy a phone number in your Twilio console
2. Set the Messaging webhook URL to: `https://your-domain.com/api/twilio/incoming-sms`
3. In TradeFlow Settings, enter your Twilio phone number
4. Toggle "AI Auto-Reply" on
5. Any SMS to that number creates a lead and fires an AI reply instantly

## Deploy to Vercel

```bash
npx vercel --prod
```

Set all environment variables in your Vercel project dashboard.

## Roadmap

- [ ] Analytics dashboard (revenue, marketing ROI, lead source breakdown)
- [ ] Invoicing & Stripe payment processing
- [ ] Job scheduling & crew management
- [ ] Customer CRM with job history
- [ ] Web lead capture widget (embeddable JS)
