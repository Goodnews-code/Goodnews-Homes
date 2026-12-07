# Goodnews Homes (SkyKey Direct)

A direct-to-owner real estate marketplace that eliminates expensive middleman agents by connecting verified property owners directly with house seekers.

**Live Demo:** [goodnews-homes.vercel.app](https://goodnews-homes.vercel.app)

## Key Features
- **Public Browsing:** Explore verified property galleries, lighting hours, water supply, distance to main road, and transparent annual pricing with **0% agent fees**.
- **Account-Gated Bidding:** Seekers create an account to submit direct bids and unlock owner contact details upon acceptance.
- **Owner Verification (C of O & Survey):** Landlords submit their Government ID, Certificate of Occupancy, and Survey Plan before publishing listings.
- **Admin Regulation Console:** Role-gated admin desk to approve owner documents, moderate listings, and oversee platform bids.

## Tech Stack
- **Frontend:** React, TypeScript, Vite, Bootstrap 5, Modern CSS
- **Backend:** Supabase (PostgreSQL, Auth, Storage, Realtime, RLS)

## Quick Start
```bash
npm install
cp .env.example .env   # Add your VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
npm run dev
```
Run `supabase/schema.sql` in your Supabase SQL Editor to provision the database tables and storage buckets.
