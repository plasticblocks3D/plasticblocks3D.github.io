-- PlasticBlocks3D: public page editors
-- Run once in Supabase Dashboard > SQL Editor > New Query.
-- This creates a small key/value content table. The website's existing HTML
-- remains the fallback until a page field is changed in the admin editor.

create table if not exists public.site_page_content (
    page_key text not null,
    field_key text not null,
    field_value text not null default '',
    field_type text not null default 'text'
        check (field_type in ('text', 'image')),
    updated_by uuid references auth.users(id) on delete set null,
    updated_at timestamptz not null default now(),
    primary key (page_key, field_key),
    constraint site_page_content_page_key_check
        check (page_key in ('global', 'home', 'services', 'works', 'quote', 'about', 'contact', 'track', 'thank-you'))
);

alter table public.site_page_content enable row level security;
grant select on public.site_page_content to anon, authenticated;
grant insert, update, delete on public.site_page_content to authenticated;

drop policy if exists "public can read site page content" on public.site_page_content;
create policy "public can read site page content"
    on public.site_page_content
    for select to anon, authenticated
    using (true);

drop policy if exists "site admins manage page content" on public.site_page_content;
create policy "site admins manage page content"
    on public.site_page_content
    for all to authenticated
    using (public.is_site_admin())
    with check (public.is_site_admin());

create index if not exists site_page_content_updated_idx
    on public.site_page_content (page_key, updated_at desc);
