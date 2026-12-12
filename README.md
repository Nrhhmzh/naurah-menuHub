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
