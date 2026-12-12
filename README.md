# Naurah's Kitchen

A personal recipe website built with React and Vite. Visitors can explore recipes without an account and try recipe and category CRUD on the homepage. Owner preview sign-in keeps the visitor on that same page.

## Run locally

```sh
npm install
npm run dev
```

## Pages

- `/` — recipe collection with category filters, ingredient search, and recipe/category management
- `/recipe/:recipeId` — recipe details, ingredients, prep/cook time, servings, and cooking steps

Guest edits are held in memory, are visible only in that page session, and do not reach a database. Owner sign-in is currently simulated; Supabase authentication and persistence are not connected. Owner changes are also temporary until the backend is added. Do not connect public writes to persistent data; enforce owner access with authentication and database policies before production.

## Supabase setup

1. Run [`supabase/schema.sql`](./supabase/schema.sql) once in the project's SQL Editor. It creates recipe/category tables and row-level security policies.
2. Run [`supabase/save_recipe_function.sql`](./supabase/save_recipe_function.sql) once. It saves recipe details, ingredients, and steps together.
3. Disable public sign-ups and create your owner account in Supabase Authentication.
4. Copy `.env.example` to `.env.local` and add the project URL and anon/publishable key. Never use a service-role key in the frontend.

Visitors can read published content, and signed-in owners can change their own rows. Guest edits remain temporary in the browser. The app falls back to demo data until both environment variables are configured.
