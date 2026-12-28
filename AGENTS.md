# BestMint maintenance rules

## Scope

- Work from the current GitHub main branch. Preserve the BestMint design, brand, static Python architecture and lightweight HTML, CSS and JavaScript. Keep public copy in US English.
- Change the source that owns a feature. Never patch generated HTML, search.js, sitemap.xml, robots.txt or SEO.csv by hand. Preserve the static assets under dist.
- Keep exactly five distinct recommendations per guide, except the temporary four-pick adjustable-dumbbells safety withdrawal and walking-pads exact-model verification withdrawal documented in expansion.json. Do not restore either fifth pick until an exact replacement is verified; do not make other exceptions. Lead with a concise recommendation, use cases, comparison, disclosure and clear price buttons. Follow with meaningful analysis, limitations, alternatives, buying advice and FAQs.
- Check published manufacturer specifications and trustworthy references for the exact US variant. Record evidence in sources.json or expansion.json. Never invent specifications, hands-on tests, ratings, prices or availability. Preserve the research, illustration and affiliate disclosures.

## Editing guides

1. Compare the proposed long-tail intent with SEO.csv. Give each article a distinct decision, title, description and H1. Keep established URLs stable.
2. Preserve positional joins. For original categories, catalog.py rows use `name|use|benefit|tradeoff`. Each category needs one topics.txt row and five matching insights.txt rows. The two trailing topics and ten special.txt rows follow the treadmill orders in build.py.
3. For a new standard category, append a category and five products with name and reference to expansion.json. Append one matching block to reviews.txt separated by one blank line. The header is `department|title|criteria|tip|q1|a1|q2|a2`. Each of five rows is `use|fact|benefit|limitation|analysis|alternative`. The alternative is a different rank from 1 to 5. Use a department from build.py. Check generated comparisons after any reorder.
4. Add the corresponding search-guides.txt row using `path|short title|summary|question|answer|related1,related2,related3`. Omit leading and trailing slashes. Choose three distinct relevant guides, link back from related content and review the two-click path from home. Avoid literal pipes in fields. Review escaping since some copy is inserted as HTML.
5. Supply optimized WebP illustrations at dist/products/<model-slug>.webp using build.py's slug function. Check both desktop and mobile layouts. Preserve lazy loading below the fold and on-demand search.

## Amazon US

- Maintain one amazon.json entry per exact model name across all guides. Match brand, model number, generation, US compatibility and bundle. Exclude lookalikes, accessories and refurbished substitutes. Record a public evidence URL and the 10-character ASIN. Never guess an ID or copy another publisher's tracking tag.
- Prefer the live Amazon US listing. If access fails, cross-check the exact US ASIN against public model metadata and record the limitation. Leave uncertain matches as null for tagged search. Investigate any loss of direct coverage.
- Generate both comparison and detail links centrally. Use `https://www.amazon.com/dp/<ASIN>?tag=bestmint-20`, button text **Check Current Price** and `rel="sponsored noopener"`. Confirm the destination and selected variant when possible. Local checks cannot validate a remote listing.

## Before committing

- Run `python build.py` then `python check.py` from the root after every update. Never disable assertions. Review the model coverage summary, git diff, generated pages and SEO.csv.
- Keep canonical and Open Graph URLs on https://www.bestmint.com with trailing slashes. Generate internal links, sitemap, robots directives, breadcrumbs and JSON-LD from the same routes. ItemList ranks must match visible products and anchors. Avoid unsupported review markup.
- For changed pages verify navigation, search, bookmarks, comparison jumps, both price buttons and related guides. Check that new content and assets appear in the intended places.
- Commit relevant source, documentation, assets and generated dist changes together. Include SEO.csv when changed. Exclude caches and credentials. Report checks, remaining unmatched models and any limits on live verification.
