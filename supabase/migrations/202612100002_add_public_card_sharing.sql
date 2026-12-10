alter table public.card_projects
  add column if not exists public_slug text unique,
  add column if not exists is_public boolean not null default false;

create index if not exists card_projects_public_slug_idx
  on public.card_projects(public_slug)
  where is_public = true;

create policy "Anyone can view published card projects"
  on public.card_projects for select
  using (is_public = true);
