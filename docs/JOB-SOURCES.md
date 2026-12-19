# Job source coverage and rules

## Included connectors
- Adzuna API: configured server-side; sample country codes in the function are GB, US, IN, AU, CA and ZA. This is not all countries. Add countries supported by the provider after checking its current API documentation and account permissions.
- Jooble API: configured server-side; this starter uses a general biomedical engineer query. Confirm API access and terms for your account.

## LinkedIn
The app provides a direct LinkedIn Jobs search URL for the phrase “biomedical engineer”. It does not crawl, scrape, copy or mirror LinkedIn listings. Users open LinkedIn and apply under LinkedIn's own rules. If a specific listing URL is obtained through an authorized route, store it as `source_url`/`apply_url`.

## Other possible sources
Add official employer career pages, university/hospital vacancy feeds, government portals and job boards only where API/RSS/feed access or written permission allows collection and display. Respect robots rules, rate limits, attribution, retention and source terms. Do not assume a public webpage is permission to scrape it.

## Data quality
A provider's `created` or `updated` timestamp may not equal the employer's original posting date. Deadline and benefits are often absent. The UI must show “not provided” rather than inventing them. Deduplicate by `(source, external_id)`; cross-source duplicates may need a later canonicalization pass.
