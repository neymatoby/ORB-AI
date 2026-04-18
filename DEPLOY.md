# SiteIntel AI — Deploy Guide

## 1. Prerequisites
- Node.js 18+
- npm 9+
- Supabase account (free tier works)
- Anthropic API key
- Vercel account (for deployment)

---

## 2. Supabase Setup

### Create project
1. Go to https://supabase.com → New Project
2. Name it `siteintel-ai`
3. Choose a strong database password
4. Copy your **Project URL** and **anon key** from Settings → API

### Run the schema
1. Open Supabase → SQL Editor
2. Paste the entire contents of `supabase/schema.sql`
3. Click **Run**

### Create storage bucket
1. Go to Storage → New Bucket
2. Name: `site-uploads`
3. Toggle **Public bucket** ON
4. Click Create

### Enable Auth
1. Authentication → Providers → Email: Enabled
2. Create your first user: Authentication → Users → Add user

---

## 3. Environment Variables

Rename `.env.local` with your real values:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
ANTHROPIC_API_KEY=sk-ant-api03-...
```

> The app works WITHOUT the Anthropic key using smart demo responses.
> Add the key to unlock full Claude AI intelligence.

---

## 4. Run Locally

```bash
cd siteintel-ai
npm install
npm run dev
```

Open http://localhost:3000 → Login → Dashboard

---

## 5. Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Or:
1. Push repo to GitHub
2. Go to https://vercel.com → Import Project
3. Add all 4 env vars in Vercel dashboard
4. Deploy

---

## 6. First Login

1. Create user in Supabase Auth dashboard
2. Open your deployed URL → Login
3. The 4 sites are pre-seeded
4. Start uploading drone images via Upload Center
5. Ask AI questions in the Chat page

---

## 7. User Roles

| Role | Access |
|------|--------|
| `admin` | Full control — users, sites, uploads |
| `management` | Ask AI, view reports and all sites |
| `viewer` | Limited read access |

Set role in Supabase → Table Editor → `profiles` table → edit `role` column.

---

## 8. Adding AI Intelligence (Claude)

The chat page works in demo mode without the API key. To enable full Claude:

1. Get key from https://console.anthropic.com
2. Add to `.env.local`: `ANTHROPIC_API_KEY=sk-ant-...`
3. Restart the dev server
4. All chat responses now go through Claude claude-3-5-haiku

---

## 9. Directory Structure

```
siteintel-ai/
├── src/
│   ├── app/
│   │   ├── (app)/              # Auth-protected pages
│   │   │   ├── dashboard/      # Main dashboard
│   │   │   ├── sites/          # Sites list + [id] detail
│   │   │   ├── upload/         # Upload center
│   │   │   ├── chat/           # AI chat interface
│   │   │   ├── reports/        # Report generator
│   │   │   └── settings/       # Platform settings
│   │   ├── api/chat/           # Claude API route
│   │   └── login/              # Auth page
│   ├── components/
│   │   ├── Sidebar.tsx         # Navigation
│   │   └── ui.tsx              # Shared components
│   └── lib/
│       ├── supabase/           # Client + server + middleware
│       ├── types.ts            # TypeScript types
│       └── utils.ts            # Helpers
├── supabase/
│   └── schema.sql              # Full DB schema + RLS
└── .env.local                  # Environment config
```

---

## 10. Next Steps (Phase 2)

- [ ] Connect uploads to Supabase Storage (replace demo with real files)
- [ ] Connect dashboard stats to live Supabase queries
- [ ] Add image gallery with real photos per site
- [ ] Chat history persistence to `chats` table
- [ ] Email notifications for stale sites
- [ ] Report PDF export
- [ ] Mobile PWA manifest
