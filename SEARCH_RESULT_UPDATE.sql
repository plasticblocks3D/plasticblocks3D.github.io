-- PlasticBlocks3D: improve homepage search-result title, description and visible service copy.
-- Safe to run more than once. Only old default text is changed; custom edits are preserved.

begin;

update public.site_page_content
set field_value = 'PlasticBlocks3D | Custom 3D Printing & CAD Design'
where page_key = 'home'
  and field_key = 'browser_title'
  and field_value in (
    'PlasticBlocks3D | Custom 3D Design, CAD & 3D Printing',
    'PlasticBlocks3D | Custom 3D Design & Printing'
  );

update public.site_page_content
set field_value = 'Custom 3D printing and CAD design for replacement parts, functional prototypes, and one-off projects. Share an idea, sketch, or model to request a quote.'
where page_key = 'home'
  and field_key = 'seo_description'
  and field_value = 'PlasticBlocks3D offers custom CAD design, 3D printing, replacement parts, functional prototypes, and one-of-a-kind creations. Share an idea, sketch, or 3D model to request a project quote.';

update public.site_page_content
set field_value = 'Custom CAD design and 3D printing for replacement parts, functional prototypes, and one-of-a-kind projects. Start with an idea, sketch, photo, or existing 3D model.'
where page_key = 'home'
  and field_key = 'hero_description'
  and field_value = 'Custom-designed parts, prototypes, replacements, and creative projects built one layer at a time.';

update public.site_page_content
set field_value = 'Custom CAD models developed from an idea, sketch, measurements, or an existing part.'
where page_key = 'home'
  and field_key = 'home_service_1_text'
  and field_value = E'Custom 3D models created from ideas,\nsketches, or existing parts.';

update public.site_page_content
set field_value = 'Custom 3D printing for replacement parts, functional prototypes, and one-off creations.'
where page_key = 'home'
  and field_key = 'home_service_2_text'
  and field_value = E'Quality prints created from your designs\nor custom models.';

update public.site_page_content
set field_value = 'Recreate or improve hard-to-find parts with practical, custom-designed solutions.'
where page_key = 'home'
  and field_key = 'home_service_3_text'
  and field_value = E'Restore broken or unavailable parts\nwith custom solutions.';

commit;
