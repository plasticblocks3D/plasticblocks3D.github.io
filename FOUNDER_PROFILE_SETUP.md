# PlasticBlocks3D Founder & Owner Profile Update

This patch adds a public founder profile to the About page, connects the person to the Organization structured data, and makes all profile details editable in the existing admin Page Editors.

## Editable admin fields

In Admin Login > Website Content > Page Editors > About, the new fields are grouped under:

- Founder & owner profile: public name, title, biography
- Founder photo: optional portrait upload and alternative text
- Public profile links (optional): LinkedIn, GitHub, Instagram, and one custom link with editable label

Blank optional links remain hidden publicly and are not included in structured data. The portrait is optional.

## Install

1. Back up your GitHub repository.
2. Extract this ZIP.
3. Copy the package contents into the existing repository root, preserving folders. Replace the six matching files and add `FOUNDER_PROFILE_SETUP.sql`.
4. Commit the changes to GitHub.
5. In Supabase SQL Editor, run `FOUNDER_PROFILE_SETUP.sql` once.
6. After GitHub Pages publishes, refresh the About Page editor.

This is an additive update. It does not change existing Supabase tables, storage buckets, admin accounts, email functions, or Resend secrets. The migration inserts defaults only when the corresponding keys do not already exist.

## Defaults and editing

The package starts with the public name `Joshua Brown` and title `Founder & Owner`, based on the name already used in business materials. The biography is a neutral summary of the design, prototyping, and 3D-printing work described for PlasticBlocks3D. You can change all these fields in the About Page editor before or after publication.

Upload a genuine portrait if you want one displayed. Add only genuine public profile URLs. Do not add credentials, addresses, social profiles, or experience that are not accurate.

## How the identity markup works

The homepage Organization JSON-LD links both `founder` and `owner` to a Person entity. The About page includes the same Person entity. The page-content script reads editable founder values from the existing public `site_page_content` table and updates visible content and rendered JSON-LD.

Google documents that it can process JSON-LD dynamically injected into the rendered DOM, and recommends Organization structured data on the homepage or a page describing the organization:

- https://developers.google.com/search/docs/appearance/structured-data/generate-structured-data-with-javascript
- https://developers.google.com/search/docs/appearance/structured-data/organization

Google's ability to process this does not guarantee a Knowledge Panel or a particular search result. Other crawlers and AI systems may differ in how much JavaScript they render, so the visible founder profile on the About page remains important.

## Verify

- Visit https://plasticblocks3d.com/pages/about.html and check the Founder & Owner section.
- In the admin editor, change the name or bio, save, and refresh the About page.
- Visit the homepage, open DevTools Console, and inspect the `script[data-seo-schema="true"]` element. Its rendered JSON-LD should contain the Person entity and the Organization's `founder` and `owner` references.
- After publishing, use Google Search Console URL Inspection or the Rich Results Test to inspect the rendered page.
