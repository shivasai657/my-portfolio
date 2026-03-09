# 🚀 Siva Sai Pavan — Portfolio (Next.js + Supabase)

A full-stack dynamic portfolio with an admin panel to edit all content.

---

## ⚡ Setup in 5 Steps

### Step 1 — Create Supabase Project
1. Go to [supabase.com](https://supabase.com) → New Project
2. Choose a name, set a password, pick a region → **Create Project**
3. Go to **Settings → API** → copy:
   - `Project URL`
   - `anon public` key

### Step 2 — Set up Database
1. In Supabase, go to **SQL Editor**
2. Open the file `supabase-schema.sql` from this project
3. Paste the entire SQL → click **Run**
4. This creates all tables and seeds your data ✅

### Step 3 — Create Admin User
1. In Supabase → **Authentication → Users → Add User**
2. Enter your email + a secure password
3. This is what you'll use to log into `/admin`

### Step 4 — Configure Environment Variables
1. Copy `.env.local.example` → rename to `.env.local`
2. Fill in your values:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

### Step 5 — Deploy to Vercel
1. Push this folder to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import repo
3. In **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. **Framework Preset = Next.js** → Deploy ✅

---

## 🔧 Local Development
```bash
npm install
npm run dev
# Open http://localhost:3000
# Admin panel: http://localhost:3000/admin
```

---

## 📁 Project Structure
```
portfolio/
├── app/
│   ├── page.tsx          ← Public portfolio (fetches from Supabase)
│   ├── admin/
│   │   └── page.tsx      ← Admin panel (login required)
│   ├── globals.css
│   └── layout.tsx
├── components/
│   └── portfolio/
│       └── PortfolioClient.tsx  ← All animations + UI
├── lib/
│   └── supabase.ts       ← Supabase client + types
├── supabase-schema.sql   ← Run this in Supabase SQL Editor
├── .env.local.example    ← Copy → .env.local and fill in values
└── package.json
```

---

## ✏️ How to Edit Content (After Deploy)

1. Go to `your-domain.vercel.app/admin`
2. Login with your Supabase auth email + password
3. Edit Profile, Skills, Experience, or Projects
4. Click **Save Changes** → your live site updates instantly!

No code required. Ever.
