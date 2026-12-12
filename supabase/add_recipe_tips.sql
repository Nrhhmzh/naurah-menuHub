alter table public.recipes
  add column if not exists tips text not null default '';

do $$
begin
  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conname = 'recipes_tips_length_check'
      and conrelid = 'public.recipes'::pg_catalog.regclass
  ) then
    alter table public.recipes
      add constraint recipes_tips_length_check check (char_length(tips) <= 500);
  end if;
end;
$$;

drop function if exists public.save_recipe(uuid, uuid, text, text, integer, integer, integer, text, text, text, boolean, text, jsonb, jsonb);

create or replace function public.save_recipe(
  p_recipe_id uuid,
  p_category_id uuid,
  p_name text,
  p_description text,
  p_tips text,
  p_prep_time integer,
  p_cook_time integer,
  p_servings integer,
  p_difficulty text,
  p_tag text,
  p_image_url text,
  p_is_published boolean,
  p_color text,
  p_ingredients jsonb,
  p_instructions jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  saved_recipe_id uuid;
begin
  if auth.uid() is null then
    raise exception 'You must be signed in to save recipes.'
      using errcode = '42501';
  end if;

  if p_recipe_id is null then
    insert into public.recipes (
      owner_id, category_id, name, description, tips, prep_time, cook_time,
      servings, difficulty, tag, image_url, is_published, color
    )
    values (
      auth.uid(), p_category_id, p_name, p_description, coalesce(p_tips, ''),
      p_prep_time, p_cook_time, p_servings, p_difficulty, coalesce(p_tag, ''),
      coalesce(p_image_url, ''), p_is_published, coalesce(p_color, 'rose')
    )
    returning id into saved_recipe_id;
  else
    update public.recipes
    set category_id = p_category_id,
        name = p_name,
        description = p_description,
        tips = coalesce(p_tips, ''),
        prep_time = p_prep_time,
        cook_time = p_cook_time,
        servings = p_servings,
        difficulty = p_difficulty,
        tag = coalesce(p_tag, ''),
        image_url = coalesce(p_image_url, ''),
        is_published = p_is_published,
        color = coalesce(p_color, 'rose')
    where id = p_recipe_id
      and owner_id = auth.uid()
    returning id into saved_recipe_id;

    if saved_recipe_id is null then
      raise exception 'Recipe was not found or you do not have permission to edit it.'
        using errcode = '42501';
    end if;
  end if;

  delete from public.recipe_ingredients where recipe_id = saved_recipe_id;
  delete from public.recipe_steps where recipe_id = saved_recipe_id;

  insert into public.recipe_ingredients (recipe_id, amount, name, sort_order)
  select saved_recipe_id,
         coalesce(ingredient.value ->> 'amount', ''),
         ingredient.value ->> 'name',
         (ingredient.ordinality - 1)::integer
  from pg_catalog.jsonb_array_elements(coalesce(p_ingredients, '[]'::jsonb))
    with ordinality as ingredient(value, ordinality);

  insert into public.recipe_steps (recipe_id, instruction, sort_order)
  select saved_recipe_id,
         step.value #>> '{}',
         (step.ordinality - 1)::integer
  from pg_catalog.jsonb_array_elements(coalesce(p_instructions, '[]'::jsonb))
    with ordinality as step(value, ordinality);

  return saved_recipe_id;
end;
$$;

revoke all on function public.save_recipe(uuid, uuid, text, text, text, integer, integer, integer, text, text, text, boolean, text, jsonb, jsonb)
  from public, anon;
grant execute on function public.save_recipe(uuid, uuid, text, text, text, integer, integer, integer, text, text, text, boolean, text, jsonb, jsonb)
  to authenticated;

notify pgrst, 'reload schema';
