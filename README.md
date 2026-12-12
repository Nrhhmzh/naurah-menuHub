# Naurah's Kitchen

A personal recipe website built with React, Vite, and Supabase. Visitors can explore published recipes without an account. Guests can try recipe and category changes in their browser; those edits are temporary. The owner signs in on the same page, and owner changes are saved to Supabase.

## Run locally

```sh
npm install
npm run dev
```

## Pages

- `/` — recipe collection with category filters, ingredient search, and recipe/category management
- `/recipe/:recipeId` — recipe details, ingredients, tips, prep/cook time, servings, and cooking steps

## Supabase setup

For a new database, run [`supabase/schema.sql`](./supabase/schema.sql) and then [`supabase/save_recipe_function.sql`](./supabase/save_recipe_function.sql) once each in the SQL Editor.

For a database where the schema and recipe save function already exist, run [`supabase/add_recipe_tips.sql`](./supabase/add_recipe_tips.sql) once. It adds the optional tips column and updates the recipe save function. Do not rerun the original schema.

Disable public sign-ups and create your owner account in Supabase Authentication. Visitors can read published content; signed-in owners can change their own rows. Guest edits remain temporary. The app uses `.env.local` for the project URL and anon/publishable key; never put a service-role key in the frontend.

Copy `.env.example` to `.env.local`, fill in the project URL and anon/publishable key, then restart the Vite server.

Saved recipes are stored locally in each visitor's browser and shared between the recipe list and detail pages. They are not tied to an account or synced across devices.
