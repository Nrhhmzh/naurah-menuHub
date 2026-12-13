create table public.categories (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) > 0),
  icon text not null default '🍳',
  created_at timestamptz not null default pg_catalog.now(),
  constraint categories_id_owner_id_key unique (id, owner_id)
);

create unique index categories_owner_name_lower_key
  on public.categories (owner_id, lower(name));

create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid not null,
  name text not null check (char_length(btrim(name)) between 1 and 70),
  description text not null check (char_length(btrim(description)) between 1 and 180),
  tips text not null default '',
  prep_time integer not null check (prep_time >= 0),
  cook_time integer not null check (cook_time >= 0),
  servings integer not null check (servings >= 1),
  difficulty text not null check (difficulty in ('Easy', 'Intermediate', 'Project recipe')),
  tag text not null default '' check (char_length(tag) <= 32),
  image_url text not null default '',
  is_published boolean not null default true,
  color text not null default 'rose',
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint recipes_tips_length_check check (char_length(tips) <= 500),
  constraint recipes_category_owner_fkey
    foreign key (category_id, owner_id)
    references public.categories (id, owner_id)
    on delete restrict
);

create index recipes_owner_id_idx on public.recipes (owner_id);
create index recipes_category_id_idx on public.recipes (category_id);
create index recipes_published_idx on public.recipes (is_published) where is_published;

create table public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  amount text not null default '',
  name text not null check (char_length(btrim(name)) > 0),
  sort_order integer not null check (sort_order >= 0),
  constraint recipe_ingredients_recipe_order_key unique (recipe_id, sort_order)
);

create table public.recipe_steps (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  instruction text not null check (char_length(btrim(instruction)) > 0),
  sort_order integer not null check (sort_order >= 0),
  constraint recipe_steps_recipe_order_key unique (recipe_id, sort_order)
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

create trigger recipes_set_updated_at
before update on public.recipes
for each row execute function public.set_updated_at();

alter table public.categories enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.recipe_steps enable row level security;

grant select on public.categories, public.recipes, public.recipe_ingredients, public.recipe_steps
  to anon, authenticated;
grant insert, update, delete on public.categories, public.recipes, public.recipe_ingredients, public.recipe_steps
  to authenticated;

create policy "Owners and recipe visitors can read categories"
on public.categories for select to anon, authenticated
using (
  owner_id = (select auth.uid())
  or exists (
    select 1
    from public.recipes r
    where r.category_id = categories.id
      and r.owner_id = categories.owner_id
      and r.is_published
  )
);

create policy "Owners can create categories"
on public.categories for insert to authenticated
with check (owner_id = (select auth.uid()));

create policy "Owners can update categories"
on public.categories for update to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));

create policy "Owners can delete categories"
on public.categories for delete to authenticated
using (owner_id = (select auth.uid()));

create policy "Visitors can read published recipes and owners can read theirs"
on public.recipes for select to anon, authenticated
using (is_published or owner_id = (select auth.uid()));

create policy "Owners can create recipes"
on public.recipes for insert to authenticated
with check (owner_id = (select auth.uid()));

create policy "Owners can update recipes"
on public.recipes for update to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));

create policy "Owners can delete recipes"
on public.recipes for delete to authenticated
using (owner_id = (select auth.uid()));

create policy "Visitors can read ingredients for published recipes"
on public.recipe_ingredients for select to anon, authenticated
using (
  exists (
    select 1 from public.recipes r
    where r.id = recipe_ingredients.recipe_id
      and (r.is_published or r.owner_id = (select auth.uid()))
  )
);

create policy "Owners can add ingredients to their recipes"
on public.recipe_ingredients for insert to authenticated
with check (
  exists (
    select 1 from public.recipes r
    where r.id = recipe_ingredients.recipe_id
      and r.owner_id = (select auth.uid())
  )
);

create policy "Owners can update ingredients on their recipes"
on public.recipe_ingredients for update to authenticated
using (
  exists (
    select 1 from public.recipes r
    where r.id = recipe_ingredients.recipe_id
      and r.owner_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.recipes r
    where r.id = recipe_ingredients.recipe_id
      and r.owner_id = (select auth.uid())
  )
);

create policy "Owners can delete ingredients from their recipes"
on public.recipe_ingredients for delete to authenticated
using (
  exists (
    select 1 from public.recipes r
    where r.id = recipe_ingredients.recipe_id
      and r.owner_id = (select auth.uid())
  )
);

create policy "Visitors can read steps for published recipes"
on public.recipe_steps for select to anon, authenticated
using (
  exists (
    select 1 from public.recipes r
    where r.id = recipe_steps.recipe_id
      and (r.is_published or r.owner_id = (select auth.uid()))
  )
);

create policy "Owners can add steps to their recipes"
on public.recipe_steps for insert to authenticated
with check (
  exists (
    select 1 from public.recipes r
    where r.id = recipe_steps.recipe_id
      and r.owner_id = (select auth.uid())
  )
);

create policy "Owners can update steps on their recipes"
on public.recipe_steps for update to authenticated
using (
  exists (
    select 1 from public.recipes r
    where r.id = recipe_steps.recipe_id
      and r.owner_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.recipes r
    where r.id = recipe_steps.recipe_id
      and r.owner_id = (select auth.uid())
  )
);

create policy "Owners can delete steps from their recipes"
on public.recipe_steps for delete to authenticated
using (
  exists (
    select 1 from public.recipes r
    where r.id = recipe_steps.recipe_id
      and r.owner_id = (select auth.uid())
  )
);
