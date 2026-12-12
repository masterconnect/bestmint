import {
  pgTable,
  pgEnum,
  serial,
  text,
  integer,
  numeric,
  boolean,
  timestamp,
  date,
  jsonb,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const skuCategoryEnum = pgEnum('sku_category', ['BODY', 'LENS']);
export const affiliateNetworkEnum = pgEnum('affiliate_network', [
  'impact',
  'avantlink',
  'ebay_epn',
  'amazon',
]);
export const bestmintGradeEnum = pgEnum('bestmint_grade', [
  'MINT_PLUS',
  'MINT',
  'NEAR_MINT',
]);

export const skus = pgTable(
  'skus',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull(),
    catalogNo: text('catalog_no').notNull(),
    refCode: text('ref_code').notNull(),
    brand: text('brand').notNull(),
    category: skuCategoryEnum('category').notNull(),
    mount: text('mount').notNull(),
    name: text('name').notNull(),
    subtitle: text('subtitle').notNull(),
    releaseDate: date('release_date').notNull(),
    msrpCents: integer('msrp_cents').notNull(),
    fmv90dCents: integer('fmv_90d_cents').notNull(),
    buybackFloorCents: integer('buyback_floor_cents').notNull(),
    retentionPct: numeric('retention_pct', { precision: 5, scale: 2 }).notNull(),
    specJson: jsonb('spec_json').$type<Record<string, string>>().notNull(),
    verdict: text('verdict').notNull(),
    checklistJson: jsonb('checklist_json').$type<string[]>().notNull(),
    faqsJson: jsonb('faqs_json')
      .$type<Array<{ q: string; a: string }>>()
      .notNull(),
    imageUrl: text('image_url').notNull(),
    seoKeyword: text('seo_keyword').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('skus_slug_uidx').on(table.slug),
    uniqueIndex('skus_ref_code_uidx').on(table.refCode),
    index('skus_brand_category_idx').on(table.brand, table.category),
  ]
);

export const retailers = pgTable(
  'retailers',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    affiliateNetwork: affiliateNetworkEnum('affiliate_network').notNull(),
    defaultWarrantyDays: integer('default_warranty_days').notNull(),
    defaultReturnDays: integer('default_return_days').notNull(),
    baseCommissionPct: numeric('base_commission_pct', {
      precision: 4,
      scale: 2,
    }).notNull(),
    trustRating: numeric('trust_rating', { precision: 3, scale: 1 })
      .default('4.8')
      .notNull(),
  },
  (table) => [uniqueIndex('retailers_slug_uidx').on(table.slug)]
);

export const gradeMappings = pgTable(
  'grade_mappings',
  {
    id: serial('id').primaryKey(),
    retailerId: integer('retailer_id')
      .notNull()
      .references(() => retailers.id, { onDelete: 'cascade' }),
    rawGrade: text('raw_grade').notNull(),
    bestmintGrade: bestmintGradeEnum('bestmint_grade').notNull(),
    summary: text('summary').notNull(),
  },
  (table) => [
    uniqueIndex('grade_mappings_retailer_raw_uidx').on(
      table.retailerId,
      table.rawGrade
    ),
  ]
);

export const listings = pgTable(
  'listings',
  {
    id: serial('id').primaryKey(),
    skuId: integer('sku_id')
      .notNull()
      .references(() => skus.id, { onDelete: 'cascade' }),
    retailerId: integer('retailer_id')
      .notNull()
      .references(() => retailers.id, { onDelete: 'cascade' }),
    externalSkuCode: text('external_sku_code').notNull(),
    rawGrade: text('raw_grade').notNull(),
    bestmintGrade: bestmintGradeEnum('bestmint_grade').notNull(),
    priceCents: integer('price_cents').notNull(),
    shippingCents: integer('shipping_cents').default(0).notNull(),
    warrantyDays: integer('warranty_days').notNull(),
    returnDays: integer('return_days').notNull(),
    unitNote: text('unit_note').notNull(),
    accessoriesNote: text('accessories_note').default('').notNull(),
    affiliateUrl: text('affiliate_url').notNull(),
    soldOut: boolean('sold_out').default(false).notNull(),
    soldAt: timestamp('sold_at', { withTimezone: true }),
    lastSyncedAt: timestamp('last_synced_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('listings_sku_grade_price_idx').on(
      table.skuId,
      table.bestmintGrade,
      table.priceCents
    ),
  ]
);

export const priceHistoryDaily = pgTable(
  'price_history_daily',
  {
    id: serial('id').primaryKey(),
    skuId: integer('sku_id')
      .notNull()
      .references(() => skus.id, { onDelete: 'cascade' }),
    recordedDate: date('recorded_date').notNull(),
    mintAvgCents: integer('mint_avg_cents').notNull(),
    nearMintAvgCents: integer('near_mint_avg_cents').notNull(),
    lowSeenCents: integer('low_seen_cents').notNull(),
    buybackFloorCents: integer('buyback_floor_cents').notNull(),
  },
  (table) => [
    uniqueIndex('price_history_sku_date_uidx').on(
      table.skuId,
      table.recordedDate
    ),
  ]
);

export const priceAlerts = pgTable(
  'price_alerts',
  {
    id: serial('id').primaryKey(),
    skuId: integer('sku_id')
      .notNull()
      .references(() => skus.id, { onDelete: 'cascade' }),
    minGrade: bestmintGradeEnum('min_grade').notNull(),
    targetPriceCents: integer('target_price_cents').notNull(),
    email: text('email').notNull(),
    active: boolean('active').default(true).notNull(),
    lastNotifiedAt: timestamp('last_notified_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index('price_alerts_sku_active_idx').on(table.skuId, table.active)]
);

export const outboundClicks = pgTable(
  'outbound_clicks',
  {
    id: serial('id').primaryKey(),
    listingId: integer('listing_id')
      .notNull()
      .references(() => listings.id, { onDelete: 'cascade' }),
    skuId: integer('sku_id')
      .notNull()
      .references(() => skus.id, { onDelete: 'cascade' }),
    retailerId: integer('retailer_id')
      .notNull()
      .references(() => retailers.id, { onDelete: 'cascade' }),
    sourceRoute: text('source_route').notNull(),
    clickedAt: timestamp('clicked_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index('outbound_clicks_sku_idx').on(table.skuId, table.clickedAt)]
);
