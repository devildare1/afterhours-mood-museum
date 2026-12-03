# Afterhours

**A museum for your moods.**

[Open the live demo](https://afterhours-mood-museum-nov14.heroh4364.chatgpt.site) · [GitHub repository](https://github.com/devildare1/afterhours-mood-museum)

Afterhours turns art discovery into a personal ritual. Find a work that matches your mood, spend a quiet minute looking, then place it in a room with a note about what it means to you. The result is a small, private museum that grows with you.

## What you can do

- Explore a curated collection of real, public-domain art from The Metropolitan Museum of Art.
- Follow five moods: Stillness, Wanderlust, Wonder, Melancholy, and Joy.
- Search The Met's live collection by artist, title, or subject.
- Open artwork details and visit the museum's original record.
- Use the 60-second slow-looking experience to spend more time with a piece.
- Sign in, create personal rooms, save artwork, and write curator notes.
- Edit room details and notes, remove individual works, or delete a room.

## Stack

| Layer        | Implementation                                              |
| ------------ | ----------------------------------------------------------- |
| Frontend     | React 19 and TypeScript, built with Vite through Vinext     |
| Server       | Vinext route handlers on Cloudflare Workers                 |
| Database     | Cloudflare D1, a SQLite database, accessed with Drizzle ORM |
| Hosted login | Platform-managed Sign in with ChatGPT (OAuth)               |
| External API | The Met Collection API                                      |

The backend stores rooms, saved artwork, and notes. Every room belongs to the authenticated user's stable ID; the API checks ownership before reading or changing it. Authentication is handled by the hosting platform, so this application does not collect or store passwords.

## Run locally

Requires **Node.js 22.13.0 or newer** and npm. No paid API key is needed. An internet connection is required to install dependencies and use live museum search; the curated artwork images are included in the project.

From the extracted project directory:

```sh
npm ci
npm run setup
```

Setup builds the app and applies the included migrations to your **local** D1 database. It records applied migrations, so you can safely run it again. It never changes hosted data.

Then start the development server:

```sh
npm run dev
```

Open the Local URL printed in the terminal, normally `http://localhost:5173`.

**Local login is a development simulation.** The portable starter signs loopback visitors in as a test user when they follow the app's sign-in link. This makes local room and note persistence easy to demonstrate. The simulation is excluded from production builds; the deployed app uses the platform's real OAuth flow. Local and hosted databases are separate.

If you change `db/schema.ts`, run `npm run db:generate`, inspect the new migration, then run `npm run setup` to rebuild and apply pending migrations locally. Keep the generated SQL and Drizzle metadata with the source.

## Useful commands

| Command               | Purpose                                                         |
| --------------------- | --------------------------------------------------------------- |
| `npm run setup`       | Build and apply pending local database migrations               |
| `npm run dev`         | Develop with hot reload and local D1 persistence                |
| `npm run build`       | Build the production client and Worker                          |
| `npm start`           | Preview the built Worker locally; this does not simulate login  |
| `npm run db:generate` | Generate migrations after a schema change                       |
| `npm run check`       | Check TypeScript types                                          |
| `npm run test:smoke`  | Run local API integration checks against the running dev server |

Local database files and runtime state live in ignored `.wrangler/` and `.sites-runtime/` directories. They are not part of the submission ZIP.

## Project map

```text
app/                 React interface, styles, auth helpers, and API routes
lib/                 Shared types, curated collection, and server helpers
public/art/          Bundled museum artwork and attribution records
db/                  Drizzle database access and schema
drizzle/             Versioned SQL migrations
worker/              Production Worker entry point
.openai/hosting.json Sites identity and storage binding declarations
```

## Hosting and submission

The project is prepared for Sites hosting with the `DB` D1 binding. Sites provisions the hosted database and applies migrations during deployment. The hosted site is **public**: anyone with the link can browse. Visitors sign in with their own ChatGPT account to create private rooms and notes.

GitHub Pages alone cannot run the Worker or SQLite backend. A public portfolio version can use a separate backend or Cloudflare Workers, but a standalone deployment must replace the Sites-managed identity integration with a configured OAuth provider. Do not trust browser-supplied identity headers on an unprotected server.

No GitHub repository is required to run this ZIP. See [SUBMISSION.md](SUBMISSION.md) for the requirements checklist and a short demo walkthrough.

## Art and API credits

Artwork, metadata, and original museum links come from The Metropolitan Museum of Art's [Open Access Collection API](https://metmuseum.github.io/). Bundled records are selected for public-domain images. Their original image sources and museum records are recorded in `public/art/credits.json` and the curated collection metadata.

The app uses the paginated `/public/collection/v1.1/search` endpoint for live search and `/public/collection/v1/objects/{objectID}` for individual records. The museum can revise metadata or remove images; live API failures are surfaced in the interface. Mood labels and curator prompts are Afterhours' editorial interpretation, rather than museum classifications.

## Verification

TypeScript checking and the production build pass. The included smoke test exercises sign-in simulation, anonymous access rejection, forged-header rejection, validation, room and artwork CRUD, duplicate prevention, persisted notes, and live Met requests. It removes only the temporary room it creates. Run it while the local development server is running:

```sh
npm run test:smoke
```

Bundled DM Sans and Instrument Serif fonts are distributed under the SIL Open Font License; license files are in `public/fonts/`.
