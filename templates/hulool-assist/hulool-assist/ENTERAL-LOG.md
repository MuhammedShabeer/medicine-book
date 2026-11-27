# Enteral Tube module — build and verification log (21 November 2026)

**What it answers:** "Can X be crushed?", "Can X tablets be split?", "Can X capsules be opened?", "Can X be given via NG/PEG/NJ tube?", by medicine or by brand.

**Answer layout:** current guidance first (when newer guidance differs) → direct verdict (Yes / No / Depends on the product / No product data) with each product grouped under its verdict → how to give it via the tube → feed, jejunal tube, other routes, caution → table of every product in the handbook (crush/open, split, note) → source line with handbook page.

## Data
- 344 medicines, 1,180 products, from *Handbook of Drug Administration via Enteral Feeding Tubes* (White & Bradnam, 1st edn, Pharmaceutical Press for BPNG, 2007; HGH copy). Every medicine shows its handbook page.
- Product rows were extracted from the handbook's product tables by page layout. Each row's verdict was then classified from the handbook text, and 156 rows were decided by hand where the text was conditional, contradictory or brand-dependent.
- The wording is a structured own-words summary (verdict codes and short notes), not a copy of the handbook text.
- Drug-level safety rules applied on top: where the handbook's health-and-safety section says not to crush (cytotoxics, teratogens, sensitisers), tablets are marked "Do not crush"; dispersible ones are shown as "disperse the whole tablet in a closed syringe".
- Split: only stated where the handbook says scored / may be halved (31 products) or must not be split (4). Elsewhere the card says "Not stated" and gives the general rule: do not split modified-release or enteric-coated tablets unless the product information allows it.
- Current-guidance overlay (46 medicines) from NHS SPS (2025–26), ASPEN (2017; 2026 practice tool), ISMP do-not-crush list, FDA (ranitidine 2020), EMA (rosiglitazone 2010). It is shown above the verdict and takes precedence.

## Checks
- Contradiction audit: no product marked crushable where its own text says do not crush (except where the manufacturer explicitly allows it if necessary: Cardicor; or "no theoretical reason why not": Arava, Sulpitil). No modified-release or enteric-coated tablet is marked crushable. Two flagged rows were corrected (Pentasa MR tablets: disperse, granules whole; Destolit: not modified release).
- `qa-enteral.js`: all 344 medicines × 3 questions (1,032) route to the Enteral module, match the right medicine, show a verdict, and the headline agrees with the product data. Follow-up ("can it be split?"), brand highlighting, overview tab, analytics (`assist_search`, module "enteral", topic = medicine) and phone layout are checked. Other modules' routing is unchanged.
- Every earlier suite passes.

## Limits
- Products are the UK products listed in 2007. Brands available at HMC differ: check the product you hold and its current product information.
- Licence: confirm with Pharmaceutical Press that the institution's licence covers handbook-derived summaries in an internal app.
- Clinical sign-off by HMC Pharmacy (nutrition / medication safety) is recommended before go-live.
