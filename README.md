# BestMint

[BestMint](https://www.bestmint.com/) publishes English buying guides for US shoppers. Each guide compares five products for a specific search intent. Organic search brings readers to the comparison and BestMint can earn Amazon Associates commissions on qualifying purchases. Rankings reflect editorial research. See [How we review](https://www.bestmint.com/how-we-review/) for the public methodology and disclosures.

## Build and check

Clone [masterconnect/bestmint](https://github.com/masterconnect/bestmint) on `main`. Run from the repository root with Python 3.10+ and the standard library. Keep assertions enabled.

```sh
python build.py
python check.py
python -m http.server 8000 --directory dist
```

The last command is optional. Open http://localhost:8000/ to exercise root-relative links, search and saved guides. Vercel serves the tracked `dist/` directory. Commit source changes together with generated output and any changes to `SEO.csv`.

**Keep the existing dist directory.** The build writes HTML, search.js, sitemap.xml and robots.txt. It relies on hand-maintained style.css, main.js, icons.svg and WebP assets already in dist. It does not remove old routes. When retiring a URL, review inbound links and redirects, then remove only the obsolete output.

## Content map

The initial inventory is 28 categories, 30 guides and 140 distinct models. Two extra treadmill guides reuse the same five models in different orders. The home page, category index, guide directory and review policy bring the total to 34 pages.

| Files | Role |
| --- | --- |
| catalog.py, topics.txt, insights.txt | Original eight categories, introductory copy and per-model analysis. sources.json holds research links for editorial review. |
| expansion.json, reviews.txt | Additional categories, product names and reference URLs paired by position with review blocks. |
| special.txt, build.py | Separate analyses and ranking orders for the two treadmill use cases. The last two topics.txt rows supply their introductions and FAQs. |
| search-guides.txt | One row per guide path with a short title, meta description, buying question, answer and three related guide paths. |
| amazon.json | Exact model names mapped to US ASINs and evidence URLs. A null entry marks a pending match. |
| build.py | Combines the inputs, renders shared templates and generates navigation, metadata, structured data, search records and crawl files. |
| dist/main.js | Loads search.js on demand and stores saved guide URLs locally under mint. |
| check.py, SEO.csv | Checks built files and exports the canonical URL, intent, headings, metadata, links and schema for each page. |

## Product links

For example, Sony WH-1000XM5 maps to [B09XS7JWHH](https://camelcamelcamel.com/product/B09XS7JWHH). Both buttons use `https://www.amazon.com/dp/B09XS7JWHH?tag=bestmint-20`. Pending matches retain a tagged model search. To list the remaining work, run

```sh
python -c "import json; print(*[k for k,v in json.load(open('amazon.json')).items() if v is None], sep='\\n')"
```

The initial matches use US catalog metadata from CamelCamelCamel and audio review links from SoundGuys. The first pass could not load Amazon detail pages directly (HTTP 503). These records establish model correspondence from public sources. They do not establish current stock, seller, price or redirect behavior. Check live US listings when accessible and follow [AGENTS.md](AGENTS.md) for future edits.
