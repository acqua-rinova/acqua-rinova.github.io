# arinova.co.za

Static site for Acqua Rinova Group (Pty) Ltd. Plain HTML, CSS and JavaScript. No build step: every file deploys as-is from the repository root through GitHub Pages.

## Deploy to GitHub Pages
1. Settings > Pages > Deploy from branch > main, / (root).
2. The CNAME file sets the custom domain to arinova.co.za. At your DNS host, point the apex domain to GitHub Pages (A records 185.199.108.153, .109.153, .110.153, .111.153) and add a CNAME for www to acqua-rinova.github.io. Then tick "Enforce HTTPS".

## Brand
- Parent: Acqua Rinova Group. Divisions: Blue Core Solutions, Blue Harvest Projects, Rinova Nexus, Blue Transform. Overarching system: Water Risk Immune System (WRIS). Discovery tool: Roots and Rows. ("Acqua Nexus" and "GeoHarvest" are retired.)
- Tagline: From Water Risk to Water Certainty. Positioning line: Science. Data. Regeneration.
- British / South African English. Spell out every acronym on first use on each page.

## Settings you must fill in (all at the top of script.js)
- `GA4_MEASUREMENT_ID`: your Google Analytics 4 ID (G-...). Analytics loads only after a visitor clicks Accept.
- `FORM_ENDPOINT`: replace PORTAL_ID and FORM_GUID with the numbers from your HubSpot form (see HUBSPOT-SETUP.md in the update package).
- `RESPONSE_TIME`: set to 72 hours.
- Search Console: paste the verification code into the `google-site-verification` tag in index.html.

## Analytics events
generate_lead (form sent), briefing_click (any link with `data-track-briefing`), email_click (any mailto link; sends the mailbox name only), solution_view (solution pages, from `data-solution` on body), file_download (links with `data-track-download`). In GA4, turn off Enhanced measurement > File downloads to avoid counting downloads twice.

## Campaign links (UTM convention)
Use lower case, hyphens, no spaces. The form records utm_source, utm_medium and utm_campaign automatically.

| Channel | utm_source | utm_medium | utm_campaign example |
|---|---|---|---|
| LinkedIn posts | linkedin | social | elnino-2027-w03 |
| LinkedIn paid | linkedin | paid-social | blue-harvest-q1 |
| Engineering News | engineering-news | pr or display | mine-water-feature |
| Mining Weekly | mining-weekly | pr or display | mine-water-feature |
| Conferences | conference name, e.g. mining-indaba | event | mining-indaba-2027 |
| Podcasts | podcast name | podcast | episode-12 |
| QR codes | where the code is printed, e.g. brochure | qr | roots-and-rows-stand |
| Email signatures | email | signature | founders |

Example: https://arinova.co.za/solutions/blue-harvest/?utm_source=linkedin&utm_medium=social&utm_campaign=elnino-2027-w03

## Adding an article
Copy blog/post-template.html, follow the comment at the top, choose one category (Water risk, Mine water, Agriculture, Regulation, Podcast and events), add it to blog/index.html and sitemap.xml.

## Adding a gallery photograph
See the comment in gallery/index.html.

## Old links
/products/ redirects to /solutions/; old section links such as /products/#blue-core go to the matching solution page. Home anchors #values, #framework and #approach go to /about/.

## Dates on pages
Each page shows "Last updated" near the top, and case studies show "Published" and "Updated".
When you change a page's content, update its date in three places: the visible line, the
"dateModified" value in the page's structured data, and the page's <lastmod> in sitemap.xml.
