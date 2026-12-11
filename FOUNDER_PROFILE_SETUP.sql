-- PlasticBlocks3D: editable Founder & Owner profile.
-- Run once in Supabase Dashboard > SQL Editor > New Query.
-- Requires public.site_page_content from PAGE_EDITORS_SETUP.sql.
-- Existing saved edits are preserved by ON CONFLICT DO NOTHING.

insert into public.site_page_content (page_key, field_key, field_value, field_type)
values
    ('about', 'founder_public_name', 'Joshua Brown', 'text'),
    ('about', 'founder_title', 'Founder & Owner', 'text'),
    ('about', 'founder_bio', 'Joshua Brown is the founder and owner of PlasticBlocks3D. He works on custom CAD design, practical problem-solving, prototyping, and 3D printing, with a focus on turning ideas and replacement-part needs into useful physical objects.', 'text'),
    ('about', 'founder_image_alt', 'Portrait of Joshua Brown, founder and owner of PlasticBlocks3D.', 'text'),
    ('about', 'founder_other_profile_label', 'Other profile', 'text')
on conflict (page_key, field_key) do nothing;
