# bestmint.com — Milestone Progress Log

## Design Direction Locked
- **Vertical Positioning:** Dedicated North America Mint & Open-Box Mirrorless Camera & Lens Specialist Site.
- **Visual System:** Chrono24-inspired **Navy & Gold** luxury marketplace & price index (`#141D2B` deep navy, `#B68A45` champagne gold, `#117A4B` verified deal green, `#B45309` above-MSRP scarcity amber).
- **Reference Prototype:** `docs/bestmint_chrono24_design.html`

---

## Milestone 1 — Full Chrono24-Style Marketplace & Affiliate-Approval MVP (Completed)

### Completed Pages & Routes
- `/` — Chrono24-style Marketplace Home (Luxury Hero Banner, MintPulse 90d ticker, Popular Brands strip, filterable Studio Cards, 4-step Buyer Confidence section)
- `/cameras` — Dedicated Mirrorless Camera Bodies Directory with left-sidebar filters (Brand, Mount, Condition Tier, Max Price, Sort, Tax toggle)
- `/lenses` — Dedicated Mirrorless Lenses Directory with left-sidebar filters
- `/brands/[brand]` — 5 static SEO Brand Hub pages (`/brands/sony`, `/brands/fujifilm`, `/brands/canon`, `/brands/nikon`, `/brands/leica`) with brand MintPulse index bars
- `/cameras/[slug]` (10 bodies) & `/lenses/[slug]` (5 lenses) — Complete SKU dossiers with Chrono24 Fair Market Price Gauge, multi-dealer comparison (with Mint+ / Mint headline prioritization & sold-out fallback), 90-day SVG price chart, 5-point inspection checklist, FAQs, and `Product` + `AggregateOffer` + `FAQPage` JSON-LD
- `/deals` — Daily Mint Deals & Above-MSRP Scarcity Watch radar
- `/compare` — Side-by-side 3-model valuation, retention, and Trade-In Floor comparison tool
- `/index` — MintPulse Market Index (ChronoPulse-style brand index chart + Retention & Buyback Spread table)
- `/guides` & `/guides/condition-crosswalk` — Photography Buyer's Guides Hub + 6-dealer Condition Crosswalk matrix
- `/watchlist` — Saved Watchlist & Price Drop Alerts manager backed by `/api/alerts`
- `/methodology`, `/disclosure`, `/sitemap.xml` — Valuation methodology, FTC Affiliate Disclosure, and dynamic XML sitemap

---

## Milestone 2 — Data Ingestion, Normalization & API Pipeline (Completed)

### Completed Ingestion Engine (`src/lib/ingestion/`)
- `types.ts` — Canonical `RawPartnerListing`, `NormalizedListing`, `ConnectorResult`, `SyncSummary` types
- `matcher.ts` — Canonical SKU matcher (MPN/refCode + brand/model token scoring), optics-first defect filter (`fungus`, `haze`, `for parts`, `cracked`, `sensor scratch`), and `BestMint Grade` normalizer
- `connectors/bestbuy.ts` — Official Best Buy Open-Box API connector (`BESTBUY_API_KEY`)
- `connectors/ebay.ts` — Official eBay Browse API OAuth connector (`EBAY_CLIENT_ID`, `EBAY_CLIENT_SECRET`)
- `connectors/impact-feed.ts` — Impact CSV/JSON feed parser for MPB, B&H Used, and Adorama Used (`IMPACT_*_FEED_URL`)
- `connectors/avantlink-keh.ts` — AvantLink KEH feed connector (`AVANTLINK_KEH_FEED_URL`)
- `pipeline.ts` — `runIngestionSync()` orchestrator with sold-out state detection, PostgreSQL `listings` & `price_history_daily` upserts, and `price_alerts` threshold evaluation (with optional Resend email)

### Completed Production API Routes & Cron
- `GET/POST /api/cron/sync` — Scheduled ingestion endpoint (`vercel.json` cron every 30 minutes, optional `CRON_SECRET` auth)
- `GET /api/listings` — Query normalized listings by `sku`, `brand`, `category`, `grade`
- `GET/POST/DELETE /api/alerts` — Price drop alerts CRUD (PostgreSQL + in-memory fallback)
- `GET /go/[code]` — Outbound affiliate attribution click logger (`outbound_clicks`) + 302 dealer redirect

---

## Next Up — Production Credentials & Scale (Milestone 3)
1. Provision PostgreSQL (`DATABASE_URL`) in Vercel/Neon/Supabase and run `npm run db:push && npm run db:seed`.
2. Add approved affiliate feed/API keys (`BESTBUY_API_KEY`, `EBAY_CLIENT_ID`/`SECRET`, `IMPACT_*_FEED_URL`, `AVANTLINK_KEH_FEED_URL`, `CRON_SECRET`, `RESEND_API_KEY`) in Vercel Environment Variables.
3. Expand canonical SKU dictionary from 15 to 300–500 mirrorless bodies & lenses.
