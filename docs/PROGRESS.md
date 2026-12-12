# bestmint.com — Milestone Progress Log

## Design Direction Locked
- **Vertical Positioning:** Dedicated North America Mint & Open-Box Mirrorless Camera & Lens Specialist Site.
- **Visual System:** Chrono24-inspired **Navy & Gold** luxury marketplace & price index (`#141D2B` deep navy, `#B68A45` champagne gold, `#117A4B` verified deal green, `#B45309` above-MSRP scarcity amber).
- **Reference Prototype:** `docs/bestmint_chrono24_design.html`

---

## Milestone 1 — Production Skeleton & Affiliate-Approval MVP (Completed)

### Completed Architecture & Files
- **Framework:** Next.js 16 (App Router, TypeScript, Tailwind CSS) initialized in `bestmint-web`.
- **PostgreSQL Schema (`src/db/schema.ts`, `drizzle.config.ts`):**
  - `skus`, `retailers`, `grade_mappings`, `listings`, `price_history_daily`, `price_alerts`, `outbound_clicks`.
- **Seed Data & Utilities:**
  - `src/db/seed-data.ts` & `src/db/seed.ts`: 15 populated mirrorless camera bodies & lenses (the 5 flagship pilot SKUs + 10 core Sony/Fujifilm/Canon/Nikon/Leica bodies & lenses) across 6 authorized US dealers.
  - `src/lib/grades.ts`: `BestMint Grade` normalization (`MINT_PLUS` | `MINT` | `NEAR_MINT`), optics-first defect rejection filter (`fungus`, `haze`, `for parts`, `cracked`, `sensor scratch`), and landed US tax calculator (`+8.25%`).
  - `src/lib/jsonld.ts`: JSON-LD structured data generators (`Product` + `AggregateOffer` + `FAQPage`, `CollectionPage`, `WebApplication`).
- **Studio Assets (`public/images/`):**
  - Cohesive studio photography on `#ECECE8` warm matte light-gray cyclorama for hero banner + 5 flagship SKUs.

### Completed Routes
- `/` — Chrono24-style Marketplace Home (Luxury Hero Banner, MintPulse 90d ticker, Popular Brands strip, filterable Studio Cards, 4-step Buyer Confidence section)
- `/cameras/[slug]` — 10 statically generated mirrorless camera body dossiers (including Fair Market Price Gauge, multi-dealer comparison with sold-out fallback, 90-day SVG chart, 5-point inspection checklist, and FAQs)
- `/lenses/[slug]` — 5 statically generated mirrorless lens dossiers
- `/index` — MintPulse Market Index (ChronoPulse-style brand index chart + Retention & Buyback Spread table)
- `/guides/condition-crosswalk` — Full 6-dealer condition equivalence matrix + warranty/return comparison
- `/methodology` — Optics-first filtering, 90d FMV, and Trade-In Floor documentation
- `/disclosure` — FTC Affiliate Disclosure & Privacy Policy (Impact, AvantLink, eBay EPN ready)
- `/sitemap.xml` — Dynamic XML sitemap covering all static and SKU routes

---

## Next Up — Milestone 2 (Data Ingestion & Normalization Pipeline)
1. Provision PostgreSQL (`DATABASE_URL`) and run `npm run db:push && npm run db:seed`.
2. Build partner feed connectors (Impact API/CSV for MPB/B&H/Adorama, Best Buy Open-Box API, AvantLink KEH feed, eBay Browse API).
3. Implement scheduled 15–60m sync job + 00:00 UTC daily `price_history_daily` snapshot & `sold_out` detector.
