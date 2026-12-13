# Naurah's Kitchen

A personal recipe collection and portfolio project. Visitors can browse recipes without an account, while the owner can manage recipes and categories from the same website.

## About the project

Naurah's Kitchen is a responsive recipe website for sharing recipes from a personal kitchen. Visitors can search and filter the collection, open detailed cooking instructions, and save recipes in their own browser. The owner signs in to create, edit, and delete recipes and categories.

The interface uses a soft pastel pink and purple palette, responsive layouts, breadcrumbs, and subtle motion. Recipe details can include ingredients, ordered cooking steps, timing, servings, difficulty, and an optional cooking tip.

## Features

- Browse, search, and filter published recipes by category
- Switch between light and dark themes; the preference is saved in the browser
- View full recipe details, ingredients, cooking steps, and tips
- Save favorites in the current browser and filter to saved recipes
- Add, edit, and delete recipes and categories
- Upload recipe photos directly from a device
- Validate recipe and category forms and confirm delete actions
- Let guests try edits locally without changing database records
- Persist owner changes to Supabase after sign-in

Guest edits are temporary and reset when the page is refreshed. Favorites are saved in local browser storage; they are not tied to an account or synced across devices.

## Tech stack

- **React 19** and **Vite 8**
- **React Router 7** for client-side routes
- **Supabase** for PostgreSQL, authentication, and row-level security
- **React Hook Form**, **Yup**, and **React Select** for validated forms
- **Tailwind CSS 4**, custom CSS, and **Lucide React**
- **Netlify** for hosting and continuous deployment

## Routes

- `/` — recipe collection, search, category filters, and recipe/category controls
- `/recipe/:recipeId` — recipe details

## Run locally

Use Node.js 22, then install dependencies and start Vite:

```sh
npm install
npm run dev
```

The app uses demo data if Supabase is not configured. To connect a project, copy `.env.example` to `.env.local`, fill in the project URL and anon/publishable key, then restart Vite:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
```

Never put a Supabase service-role key in the frontend or commit `.env.local`.

## Supabase database

For a new database, run [`supabase/schema.sql`](./supabase/schema.sql), followed by [`supabase/save_recipe_function.sql`](./supabase/save_recipe_function.sql), in the Supabase SQL Editor.

If the original schema and recipe save function are already installed, run [`supabase/add_recipe_tips.sql`](./supabase/add_recipe_tips.sql) to add the recipe tips field and update the save function. Do not rerun the original schema on an existing database.

To enable photo uploads, also run [`supabase/recipe_images_storage.sql`](./supabase/recipe_images_storage.sql) in the Supabase SQL Editor. It creates a public-read image bucket with a 5 MB limit; uploads are restricted to the signed-in owner's folder. Guest image previews remain temporary in the browser.

Disable public sign-ups and create the owner account in Supabase Authentication. Row-level security lets visitors read published recipes and restricts data changes to authenticated users acting on their own rows. Keep only the owner account in the project if the site is intended to have a single editor.

## Deploy to Netlify

Connect the repository to Netlify. [`netlify.toml`](./netlify.toml) configures the build command (`npm run build`), publish directory (`dist`), Node.js version, and fallback route for React Router.

Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the Netlify site environment variables before deploying. With Git-based deployment, pushing to the production branch triggers a new build and deploy. Running `npm run build` locally only creates `dist`; it does not update the live site.

## Useful commands

```sh
npm run dev
npm run lint
npm run build
npm run preview
```
