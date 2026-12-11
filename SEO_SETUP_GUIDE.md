# PlasticBlocks3D search visibility update

This patch adds a clearer public business description, structured data, page metadata, crawler instructions, a sitemap, and an optional `llms.txt` orientation file. It also carries your Ahrefs Web Analytics snippet from the homepage to the main public pages.

## Files to replace/add

Upload the contents of this package to the root of your existing GitHub repository, preserving folder paths. Replace files when prompted and add new files:

- Replace `index.html`.
- Replace `pages/about.html`, `pages/services.html`, `pages/gallery.html`, `pages/quote.html`, `pages/contact.html`, and `pages/work.html`.
- Replace `js/work.js`, `js/page-content.js`, and `js/page-editor-config.js`.
- Add `SEO_CONTENT_SETUP.sql` (run it once in Supabase SQL Editor). It upgrades only stock browser-title values, adds editable SEO descriptions to the Page Editors, and adds editable business-overview paragraphs to the About Page Editor. Existing customized values are preserved.
- Replace the private utility pages listed in the package so they include `noindex` instructions: admin, admin-content, analytics, login, and project tracking pages.
- Replace `thank-you.html` with its `noindex` setting.
- Add `robots.txt`, `sitemap.xml`, and `llms.txt` at the repository root.

The package intentionally does not include your CSS, Supabase credentials, database setup, or Edge Functions.

## What changed

- Added page-specific title and meta descriptions, canonical URLs, Open Graph metadata, and Twitter card metadata.
- Added Organization and WebSite JSON-LD on the homepage. The markup identifies PlasticBlocks3D as a maker-led custom 3D design and printing service and uses the existing public logo and contact email.
- Added a readable business overview to the About page.
- Added dynamic title, description, canonical URL, and CreativeWork structured data to individual Works project pages after the project content loads.
- Added `robots.txt` that allows normal crawling and explicitly allows `OAI-SearchBot`.
- Added `sitemap.xml` with the main public pages. Private admin, login, tracking, and thank-you pages are excluded.
- Added `llms.txt` as an optional plain-language guide for AI systems. This is an emerging convention, not an official Google or OpenAI ranking requirement and not a guarantee of inclusion.
- Added the same Ahrefs tracking snippet to the public pages in this package. Admin/login pages and quote-tracking pages are not given the analytics script.

## After GitHub publishes the changes

### 1. Run the SEO content migration

In Supabase SQL Editor, run `SEO_CONTENT_SETUP.sql` once. It updates only stock `browser_title` values, inserts search-description fields for the six main pages, and inserts three About overview fields. Existing customized titles or fields are preserved.

### 2. Check the public files

Open these URLs in a browser:

- https://plasticblocks3d.com/robots.txt
- https://plasticblocks3d.com/sitemap.xml
- https://plasticblocks3d.com/llms.txt

Check that the homepage and About page show the new description and that the page source includes the Ahrefs script.

### 3. Google Search Console

1. Open https://search.google.com/search-console.
2. Add a **Domain** property for `plasticblocks3d.com` (no protocol and no path).
3. Google will provide a DNS TXT verification value. Add that exact TXT record in your domain's DNS manager (Cloudflare, if that is where your DNS is hosted).
4. Return to Search Console and click Verify.
5. Open **Sitemaps**, submit `sitemap.xml`, and check for a successful read.
6. Use **URL Inspection** for the homepage, About, Services, and Gallery pages. Once each is live, you can request indexing.

Sitemap submission and a request for indexing are signals to Google, not guarantees of crawling, indexing, or ranking.

### 4. ChatGPT search visibility

The new robots file explicitly allows `OAI-SearchBot`, the crawler OpenAI documents for ChatGPT search. Search visibility is not guaranteed. OpenAI also says a site host/CDN/firewall must allow requests from its published SearchBot IP ranges. If you use Cloudflare bot or firewall protections and OAI-SearchBot still cannot reach pages, review security events and the current OpenAI crawler IP list at https://openai.com/searchbot.json.

OpenAI distinguishes OAI-SearchBot (search) from GPTBot (potential model-training crawl). This robots file does not add a GPTBot disallow rule; the general `User-agent: *` allow rule applies unless you later choose a separate GPTBot policy.

### 5. Ahrefs

The Ahrefs snippet shown in your setup screenshot has been carried over to the visitor-facing public pages (including the confirmation page). Admin/login and quote-tracking pages are excluded. After deployment, re-run **Verify installation** in Ahrefs and check a public page such as Services or About.

## Accuracy and limitations

- No street address, public storefront, phone number, service area, prices, or social profile URLs were invented or added to the structured data.
- Organization markup helps search engines understand and disambiguate the organization; it does not create a Knowledge Panel or guarantee a rich result.
- `llms.txt` is supplemental and unofficial. The main work is still accurate crawlable website content, accessible pages, consistent business information, and trustworthy mentions from other sites.
- This patch does not create or verify a Google Business Profile. Google Business Profile eligibility depends on real-world customer contact and business type.
