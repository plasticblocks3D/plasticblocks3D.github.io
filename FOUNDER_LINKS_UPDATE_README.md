# PlasticBlocks3D — Editable Founder Profile Links

This patch changes the Founder & Owner public profile links from four fixed slots (LinkedIn, GitHub, Instagram, and one custom link) into a repeatable list.

## What changes

- Admin > Website Content > Page Editors > About now has a Founder links editor.
- Use **+ Add link** to create as many links as needed.
- Every row has a custom label and URL.
- **Remove** deletes a row from the next saved list.
- The public About page renders the exact labels you set as clickable links.
- The Person JSON-LD `sameAs` property is generated from all valid saved links.
- Existing fixed LinkedIn, GitHub, Instagram, and custom profile values are shown in the new editor the first time it loads, so they can be retained or changed.
- On the first save of the new link list, legacy fixed fields are removed so removed links do not reappear.

## Install

Back up your repository. Extract this patch and copy its contents into the existing GitHub repository, preserving folders. Replace these five files:

- `js/admin-content.js`
- `js/page-content.js`
- `js/page-editor-config.js`
- `pages/about.html`
- `css/style.css`

Commit the changes. No Supabase SQL migration is required; the existing `site_page_content` table stores the list as JSON text in its existing `field_value` column.

## Use

1. Open Admin Login.
2. Open Website Content.
3. Select Page Editors.
4. Select About Page.
5. Scroll to **Public profile links (optional)**.
6. Add, label, edit, or remove links.
7. Click **Save Page Changes**.
8. Refresh the public About page to see the updated links.

Use full public HTTPS profile URLs. Links with a blank label or URL are ignored only when both fields are blank; a partially completed row prevents saving and shows an error.

## Compatibility

The renderer continues to recognize any previously saved fixed profile fields until the new link-list record is first saved. Saving the new list (including an empty list) makes it authoritative and removes the older fixed fields. The existing About profile name, title, biography, portrait, SEO settings, Organization schema, Supabase auth, storage, and email functions are unchanged.
