# Buyer planning content

The published site is static. These helpers update the room guide, P8 product,
commercial system, product directory and installation pages and their sitemap dates.

1. Use Python with `reportlab` to run `scripts/build-room-worksheet.py`.
   It writes the printable worksheet under `output/pdf/` and copies the same bytes
   into the website's `assets/` directory.
2. Use Python with `Pillow` and Poppler's `pdftoppm` on PATH to run
   `scripts/build-catalog-reference.py`. It checks the original catalog SHA256 and
   renders its complete Global Projects page without changing the photographs.
3. Run `node scripts/enhance-buyer-pages.mjs` after any other HTML generator.
4. Run `node scripts/enhance-system-buying-pages.mjs` to apply the P8 and commercial
   content, the directory price comparison and the two-bay installation example.
   The local full-site build invokes steps 3 and 4 in this order. Step 4 also runs
   finalize-buyer-flow.mjs to update the quote page, privacy copy, home price link
   and shared asset revisions. Re-run the finalizer after shared script or CSS edits.
5. Run `python scripts/prepare-inquiry-links.py . --tracked` after regenerating the
   pages so each quote link has its source label. Regenerate the guarded preview
   separately when available. Pages deploys the committed static HTML.

`pgm-catalog-facts.json` records the visually checked package prices and source
pages. The scanned source PDF has no extractable text. The owner confirmed on
2026-11-17 that all three prices are in US dollars (USD); the facts file records
this separately from the catalog review. The Product has three named Offer
entries matching the visible package table, not an AggregateOffer price range.
Do not invent availability, ratings, expiry dates or offer conditions. Reconfirm
with the owner before changing the currency or catalog amounts.

The catalog project photographs identify applications, not named customers,
countries, installation dates or business results. Exact computer and projector
models still need a separate supplied-equipment specification.

The 2026-11-17 competitor review informs the buying journey: package contents,
room suitability, project cost scope and an itemized quotation. Competitor traffic
is a Semrush estimate, not evidence of conversions. Competitor prices, warranties,
customers, installation services and product claims must not become PGM facts.
Research evidence stays under local verification and is excluded from Pages.

The system buying pass applies enhance-organic-planning.mjs before the final cache revision pass. It rebuilds the garage page using the guide shell, updates the sitemap and links, and renders catalog equipment prices. Keep solutions/garage-golf-simulator/index.html tracked before running prepare-inquiry-links.py. After changing the shared tool scripts or CSS run steps 4 and 5.

The organic planning step also builds the resource library and venue calculator in scripts/venue-pages.mjs. Track the two guide pages before running steps 4 and 5. Refresh assets/pgm-garage-survey.pdf from the garage print layout when that worksheet changes. The calculator accepts user inputs only and its analytics event carries no business figures.
