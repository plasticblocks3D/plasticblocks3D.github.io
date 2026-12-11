-- ============================================================
-- PlasticBlocks3D: editable About + Works content and deletion
-- Run this in Supabase Dashboard > SQL Editor.
-- After running, add your existing admin user's Auth UID to
-- public.site_admins (instructions are in ADMIN_CONTENT_SETUP.md).
-- ============================================================

create extension if not exists pgcrypto;

-- Admin allow-list. Only user IDs inserted here can edit website
-- content, upload site images, or delete customer quote requests.
create table if not exists public.site_admins (
    user_id uuid primary key references auth.users(id) on delete cascade,
    created_at timestamptz not null default now()
);

alter table public.site_admins enable row level security;
grant select on public.site_admins to authenticated;
drop policy if exists "admins can read their own site admin entry" on public.site_admins;
create policy "admins can read their own site admin entry"
    on public.site_admins for select to authenticated
    using (user_id = auth.uid());

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select exists (
        select 1
        from public.site_admins
        where user_id = auth.uid()
    );
$$;

grant execute on function public.is_site_admin() to anon, authenticated;

-- ABOUT PAGE SECTIONS
create table if not exists public.about_sections (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    content text not null,
    image_url text,
    sort_order integer not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.about_sections enable row level security;
grant select on public.about_sections to anon, authenticated;
grant insert, update, delete on public.about_sections to authenticated;
drop policy if exists "about sections are public" on public.about_sections;
create policy "about sections are public"
    on public.about_sections for select to anon, authenticated
    using (true);
drop policy if exists "site admins manage about sections" on public.about_sections;
create policy "site admins manage about sections"
    on public.about_sections for all to authenticated
    using (public.is_site_admin())
    with check (public.is_site_admin());

-- Seed the current hard-coded About page so the page does not start empty.
insert into public.about_sections (title, content, sort_order)
select seed.title, seed.content, seed.sort_order
from (values
    (
        'My Story',
        E'PlasticBlocks3D started with a simple idea: create useful, creative, and custom-designed objects using modern 3D printing technology.\n\nFrom replacement parts to completely original creations, every project is approached with attention to detail and a focus on making something that works.',
        0
    ),
    (
        'What I Do',
        E'I specialize in:\n\nCustom CAD design\n3D printing\nReplacement parts\nPrototype development\nCreative one-of-a-kind projects',
        1
    ),
    (
        'My Approach',
        E'Every project begins with understanding the goal, designing a solution, and refining it until it is ready to become a physical object.\n\nWhether it is a small repair part or a completely new idea, I enjoy the challenge of bringing concepts into reality.',
        2
    )
) as seed(title, content, sort_order)
where not exists (select 1 from public.about_sections);

-- WORKS / PROJECTS: each project gets a public detail page by slug.
create table if not exists public.work_projects (
    id uuid primary key default gen_random_uuid(),
    slug text not null unique,
    title text not null,
    summary text not null default '',
    description text not null default '',
    cover_image_url text,
    published boolean not null default true,
    sort_order integer not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- Migrate the four project cards that were already hard-coded in Gallery.
-- Their existing images stay in the repository; additional photos can be
-- uploaded for each project from the new admin content manager.
insert into public.work_projects (slug, title, summary, description, cover_image_url, published, sort_order)
select seed.slug, seed.title, seed.summary, seed.description, seed.cover_image_url, true, seed.sort_order
from (values
    (
        'custom-project',
        'Custom Project',
        'A custom-designed and 3D printed creation.',
        'A custom-designed and 3D printed creation.',
        'https://plasticblocks3d.com/images/projects/project1.png',
        0
    ),
    (
        'prototype-design',
        'Prototype Design',
        'Turning ideas into functional objects.',
        'Turning ideas into functional objects.',
        'https://plasticblocks3d.com/images/projects/project2.png',
        1
    ),
    (
        'replacement-part',
        'Replacement Part',
        'A custom solution for a hard-to-find part.',
        'A custom solution for a hard-to-find part.',
        'https://plasticblocks3d.com/images/projects/project3.png',
        2
    ),
    (
        'creative-creation',
        'Creative Creation',
        'Unique designs built from imagination.',
        'Unique designs built from imagination.',
        'https://plasticblocks3d.com/images/projects/project4.png',
        3
    )
) as seed(slug, title, summary, description, cover_image_url, sort_order)
where not exists (select 1 from public.work_projects);

create index if not exists work_projects_published_sort_idx
    on public.work_projects (published, sort_order, created_at desc);

alter table public.work_projects enable row level security;
grant select on public.work_projects to anon, authenticated;
grant insert, update, delete on public.work_projects to authenticated;
drop policy if exists "published work projects are public" on public.work_projects;
create policy "published work projects are public"
    on public.work_projects for select to anon, authenticated
    using (published = true or public.is_site_admin());
drop policy if exists "site admins manage work projects" on public.work_projects;
create policy "site admins manage work projects"
    on public.work_projects for all to authenticated
    using (public.is_site_admin())
    with check (public.is_site_admin());

-- Multiple photos can be attached to each project detail page.
create table if not exists public.work_images (
    id uuid primary key default gen_random_uuid(),
    project_id uuid not null references public.work_projects(id) on delete cascade,
    image_url text not null,
    alt_text text not null default '',
    caption text not null default '',
    sort_order integer not null default 0,
    created_at timestamptz not null default now()
);

create index if not exists work_images_project_sort_idx
    on public.work_images (project_id, sort_order, created_at);

alter table public.work_images enable row level security;
grant select on public.work_images to anon, authenticated;
grant insert, update, delete on public.work_images to authenticated;
drop policy if exists "photos of public projects are public" on public.work_images;
create policy "photos of public projects are public"
    on public.work_images for select to anon, authenticated
    using (
        exists (
            select 1
            from public.work_projects p
            where p.id = work_images.project_id
              and (p.published = true or public.is_site_admin())
        )
    );
drop policy if exists "site admins manage work images" on public.work_images;
create policy "site admins manage work images"
    on public.work_images for all to authenticated
    using (public.is_site_admin())
    with check (public.is_site_admin());

-- Public image bucket. Writes/removals are restricted to site admins.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
    'site-media',
    'site-media',
    true,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public can view PlasticBlocks3D site media" on storage.objects;
create policy "public can view PlasticBlocks3D site media"
    on storage.objects for select to public
    using (bucket_id = 'site-media');

drop policy if exists "site admins upload PlasticBlocks3D site media" on storage.objects;
create policy "site admins upload PlasticBlocks3D site media"
    on storage.objects for insert to authenticated
    with check (bucket_id = 'site-media' and public.is_site_admin());

drop policy if exists "site admins update PlasticBlocks3D site media" on storage.objects;
create policy "site admins update PlasticBlocks3D site media"
    on storage.objects for update to authenticated
    using (bucket_id = 'site-media' and public.is_site_admin())
    with check (bucket_id = 'site-media' and public.is_site_admin());

drop policy if exists "site admins delete PlasticBlocks3D site media" on storage.objects;
create policy "site admins delete PlasticBlocks3D site media"
    on storage.objects for delete to authenticated
    using (bucket_id = 'site-media' and public.is_site_admin());

-- Also allow the admin to remove customer-uploaded attachments when a quote
-- request is permanently deleted. Existing customer upload/read policies
-- for the quote-files bucket are left unchanged.
drop policy if exists "site admins delete quote request attachments" on storage.objects;
create policy "site admins delete quote request attachments"
    on storage.objects for delete to authenticated
    using (bucket_id = 'quote-files' and public.is_site_admin());

-- Allow the allow-listed admin to permanently delete submitted requests
-- and their matching status history. Existing select/insert/update policies
-- for these tables are left unchanged.
do $$
begin
    if to_regclass('public.quote_requests') is not null then
        execute 'drop policy if exists "site admins can delete quote requests" on public.quote_requests';
        execute 'create policy "site admins can delete quote requests" on public.quote_requests for delete to authenticated using (public.is_site_admin())';
    end if;

    if to_regclass('public.quote_history') is not null then
        execute 'drop policy if exists "site admins can delete quote history" on public.quote_history';
        execute 'create policy "site admins can delete quote history" on public.quote_history for delete to authenticated using (public.is_site_admin())';
    end if;
end
$$;

-- ============================================================
-- IMPORTANT: add your admin user after running this script.
-- Find the user's UUID under Supabase > Authentication > Users,
-- then run the following separately, replacing the placeholder:
--
-- insert into public.site_admins (user_id)
-- values ('YOUR-AUTH-USER-UUID');
-- ============================================================
