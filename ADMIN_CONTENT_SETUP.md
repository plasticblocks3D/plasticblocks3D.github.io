# PlasticBlocks3D website content tools

This update adds:

- A **Delete Request** action to the request detail panel in the admin dashboard. It asks for confirmation, removes matching status-history records where permitted, and then deletes the quote request.
- A **Website Content** area in the admin dashboard.
- An **About Page** editor for adding, editing, reordering, and deleting sections, with an optional image per section.
- A **Works / Projects** editor for creating project cards, publishing or keeping drafts, adding a cover image, and uploading multiple photos to each project.
- Public project detail pages (`pages/work.html?slug=...`) linked from the Gallery / Works page.

## One-time Supabase setup

The site is static on GitHub Pages, so the editable content and images are stored in the existing Supabase project.

1. Open the PlasticBlocks3D project in Supabase.
2. Open **SQL Editor** and run the contents of `SUPABASE_SETUP.sql`.
3. Open **Authentication → Users** and copy the UUID for the account you use to sign in to the admin dashboard.
4. In SQL Editor, run this command with your real UUID in place of the placeholder:

   ```sql
   insert into public.site_admins (user_id)
   values ('YOUR-AUTH-USER-UUID');
   ```

   If the user is already listed, do not insert it a second time.

The SQL creates the About and Works tables, the public `site-media` image bucket, and admin-only write permissions. It also adds admin delete permissions for quote requests and their status history. It leaves the existing quote request submission and read/update policies alone.

## How to use it

1. Deploy the updated website files to the same GitHub Pages repository.
2. Sign in through the normal Admin Login page.
3. Open **Website Content** from the Project Management dashboard.
4. Use **About Page** to create/edit sections. A blank line in the text field separates paragraphs. Image uploads support JPG, PNG, WebP, and GIF up to 10 MB each.
5. Use **Works / Projects** to create a project. The title creates its page address automatically. Save the project first, then use **Project Photos** to upload multiple images. Published projects appear on the Gallery / Works page; drafts remain visible only in the admin editor.

## Image and content behavior

- The About page loads its sections from `about_sections`.
- The Gallery page loads published rows from `work_projects`.
- Each project detail page loads its photos from `work_images`.
- Images are stored in the public `site-media` bucket. Only the allow-listed admin user can upload or delete them.
- The original hard-coded About and Gallery content stays in the HTML as a fallback if the new Supabase tables are not yet available. Once the tables are configured and contain content, the dynamic content replaces the fallback.
