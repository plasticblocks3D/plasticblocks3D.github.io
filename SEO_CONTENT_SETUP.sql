-- PlasticBlocks3D: seed editable SEO descriptions and About business overview.
-- Existing customized browser titles are preserved; only stock defaults are upgraded.
-- New SEO/About fields are inserted only when they do not already exist, preserving edits.

update public.site_page_content
set field_value = case page_key
  when 'home' then 'PlasticBlocks3D | Custom 3D Design, CAD & 3D Printing'
  when 'services' then 'Custom 3D Printing & CAD Design Services | PlasticBlocks3D'
  when 'works' then '3D Printing Projects & Prototypes | PlasticBlocks3D'
  when 'quote' then 'Request a Custom 3D Printing Quote | PlasticBlocks3D'
  when 'about' then 'About PlasticBlocks3D | Custom 3D Design & 3D Printing'
  when 'contact' then 'Contact PlasticBlocks3D | Custom 3D Design & Printing'
  else field_value
end
where field_key = 'browser_title'
  and (
    (page_key = 'home' and field_value = 'PlasticBlocks3D | Custom 3D Design & Printing')
    or (page_key = 'services' and field_value = 'Services | PlasticBlocks3D')
    or (page_key = 'works' and field_value = 'Gallery | PlasticBlocks3D')
    or (page_key = 'quote' and field_value = 'Request Quote | PlasticBlocks3D')
    or (page_key = 'about' and field_value = 'About | PlasticBlocks3D')
    or (page_key = 'contact' and field_value = 'Contact | PlasticBlocks3D')
  );

insert into public.site_page_content (page_key, field_key, field_value, field_type)
values
  ('home', 'seo_description', 'PlasticBlocks3D offers custom CAD design, 3D printing, replacement parts, functional prototypes, and one-of-a-kind creations. Share an idea, sketch, or 3D model to request a project quote.', 'text'),
  ('services', 'seo_description', 'Explore PlasticBlocks3D services: custom CAD design, 3D printing, replacement parts, prototype development, creative projects, and design improvements.', 'text'),
  ('works', 'seo_description', 'View PlasticBlocks3D project examples, including custom 3D printed creations, functional prototypes, and replacement parts.', 'text'),
  ('quote', 'seo_description', 'Request a custom 3D design or printing quote from PlasticBlocks3D. Share your idea, measurements, photos, drawings, or existing 3D model.', 'text'),
  ('about', 'seo_description', 'Learn about PlasticBlocks3D, a maker-led custom design and 3D printing service focused on useful parts, replacement components, prototypes, and original creations.', 'text'),
  ('contact', 'seo_description', 'Contact PlasticBlocks3D with questions about custom CAD design, 3D printing, replacement components, prototype development, or a project idea.', 'text'),
  ('about', 'about_business_overview_1', 'PlasticBlocks3D is a maker-led custom 3D design and printing service offering custom CAD design, 3D printing, replacement parts, prototype development, creative one-of-a-kind projects, and design improvements.', 'text'),
  ('about', 'about_business_overview_2', 'Projects can begin with an idea, sketch, existing component, measurements, photographs, or a customer-supplied 3D model. The goal is to turn those starting points into useful physical parts and prototypes through thoughtful design and 3D printing.', 'text'),
  ('about', 'about_business_overview_3', 'To get started, send a project request with the details you have available. PlasticBlocks3D can review the idea and follow up about the next steps.', 'text')
on conflict (page_key, field_key) do nothing;
