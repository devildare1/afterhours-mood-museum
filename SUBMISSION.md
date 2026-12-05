# Afterhours — A museum for your moods

Afterhours is a full-stack art discovery app with a personal twist: visitors collect art by how it makes them feel. Instead of a conventional favorites list, each user curates named rooms, saves real museum works, and adds private curator notes. A slow-looking experience encourages visitors to spend a full minute with a piece. Users can also create custom moods and upload their own artwork into private rooms.

## Assignment requirements

| Requirement          | Where Afterhours meets it                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Frontend             | React and TypeScript, built with Vite through Vinext; responsive artwork browsing, search, dialogs, and room views |
| API connection       | The Metropolitan Museum of Art Collection API provides real artwork records and live search                        |
| Backend              | Cloudflare Workers route handlers and a persistent D1 SQLite database through Drizzle ORM                          |
| Login                | Hosted OAuth with Sign in with ChatGPT; no password registration is needed for OAuth                               |
| Backend beyond login | User-owned rooms, saved artwork, curator notes, and create/read/update/delete operations                           |
| Turn-in artifact     | Complete source ZIP, with setup instructions and versioned database migrations                                     |

The local development sign-in is explicitly a test simulation; the deployed version uses platform-managed OAuth. Local data persists in a local SQLite-backed D1 database. Hosted data persists in a separate hosted D1 database.

## Demo walkthrough

1. Open **Discover** and choose a mood. Open a work and inspect the artist, date, medium, and original museum link.
2. Search for an artist or subject to demonstrate the live API connection.
3. Start a slow-looking session and explore the reflection prompt.
4. Sign in, create a room with a name and description, and save a work into it.
5. Add a curator note, reload the page, and reopen the room to demonstrate database persistence.
6. Add a custom mood, create a room with that mood, and upload a JPG, PNG, or WebP image. Reload to demonstrate persistent custom data.
7. Edit the note or room details, remove a work, and delete the room to demonstrate the remaining backend operations.

## Deliverables and access

- **Source:** the accompanying `afterhours-source.zip`.
- **Local setup:** follow [README.md](README.md); Node.js 22.13.0 or newer is required.
- **Live project:** [Afterhours](https://afterhours-mood-museum-nov14.heroh4364.chatgpt.site). Public browsing; sign in with ChatGPT to save your own rooms and notes.
- **GitHub repository:** [devildare1/afterhours-mood-museum](https://github.com/devildare1/afterhours-mood-museum). The accompanying ZIP is also a submission option.

The curated art is supplied by The Met's [Open Access program and Collection API](https://metmuseum.github.io/). Mood groupings and reflections are original editorial features of this app.
