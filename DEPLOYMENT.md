# Renters Club — Deployment Guide

## Prerequisites
- Node.js 18+
- A [Supabase](https://supabase.com) account
- A [Vercel](https://vercel.com) account

---

## Step 1: Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Choose a strong database password and keep it safe.
3. Wait for the project to provision (~2 minutes).

### Run the Schema

1. In your Supabase dashboard, go to **SQL Editor**.
2. Paste the contents of `supabase/schema.sql`.
3. Click **Run**.

This creates:
- `properties` table with all fields
- Row Level Security policies
- `property-photos` storage bucket
- Storage policies

### Create the Admin User

1. Go to **Authentication > Users** in the Supabase dashboard.
2. Click **Invite user** (or **Add user** > **Create new user**).
3. Enter your admin email and a strong password.
4. Confirm the account via the email link (if email confirmation is enabled).

> To disable email confirmation for easier setup: go to **Authentication > Providers > Email** and toggle off "Confirm email".

### Get Your API Keys

1. Go to **Settings > API**.
2. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## Step 2: Configure Environment Variables

Copy the example file and fill in your values:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
NEXT_PUBLIC_WHATSAPP_NUMBER=919999999999
```

> **WhatsApp number format**: country code + number, no `+` or spaces.
> Example: `+91 98765 43210` → `919876543210`

---

## Step 3: Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Admin panel: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## Step 4: Deploy to Vercel

### Option A: Via Vercel CLI

```bash
npm install -g vercel
vercel
```

Follow the prompts. When asked about environment variables, add the three vars from `.env.local`.

### Option B: Via GitHub + Vercel Dashboard

1. Push this project to a GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new).
3. Import the repository.
4. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_WHATSAPP_NUMBER`
5. Click **Deploy**.

---

## Admin Usage

### Accessing the Admin Panel

1. Go to `your-domain.com/admin`
2. Sign in with the admin email/password you created in Supabase.

### Adding a Property

1. Click **Add Property** in the admin panel.
2. Fill in all required fields.
3. Upload photos (multiple supported; first photo = cover image).
4. Set availability status.
5. Click **Create Property**.

### Property ID Convention

Use a simple sequential format like `RC-001`, `RC-002`, etc.
This ID appears in the WhatsApp message when a visitor clicks "Schedule Visit".

### Marking a Property as Rented

1. Find the property in the admin list.
2. Click **Edit**.
3. Check **Mark as Rented**.
4. Click **Save Changes**.

The property stays in the database but is visually marked as rented on the public site.

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                          # Homepage
│   ├── properties/
│   │   ├── page.tsx                      # Listings with search & filters
│   │   └── [id]/page.tsx                 # Property detail
│   └── admin/
│       ├── login/page.tsx                # Admin login
│       ├── page.tsx                      # Admin dashboard
│       └── properties/
│           ├── page.tsx                  # Property list table
│           ├── new/page.tsx              # Add property form
│           └── [id]/edit/page.tsx        # Edit property form
├── components/
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   ├── AdminNav.tsx
│   ├── PropertyCard.tsx                  # Card used in listings
│   ├── PropertyForm.tsx                  # Shared add/edit form
│   ├── PropertyFilters.tsx               # Filter sidebar
│   ├── SearchBar.tsx
│   ├── WhatsAppButton.tsx
│   └── SaveButton.tsx
├── hooks/
│   └── useSavedProperties.ts             # localStorage shortlist
└── lib/
    ├── types.ts                          # TypeScript types & constants
    └── supabase/
        ├── client.ts                     # Browser Supabase client
        ├── server.ts                     # Server Supabase client
        └── storage.ts                    # Storage helpers
```

---

## Customisation

| What | Where |
|---|---|
| WhatsApp number | `NEXT_PUBLIC_WHATSAPP_NUMBER` env var |
| Location options | `src/lib/types.ts` → `APPROXIMATE_LOCATIONS` |
| Amenities list | `src/lib/types.ts` → `AMENITIES_LIST` |
| Brand colours | `tailwind.config.ts` → `theme.extend.colors.brand` |
| Homepage hero text | `src/app/page.tsx` |
| Properties per page | `src/app/properties/page.tsx` → `PAGE_SIZE` |
