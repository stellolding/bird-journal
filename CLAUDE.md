# Bird Journal

Static site (index.html + data/journal.json), deployed on Vercel from GitHub on every push to main.

## Field notes and editing the data

Each bird can have a `log` array of field notes, `[{"date": "YYYY-MM-DD", "text": "..."}]`, shown on its card under "Field notes" (only when there is at least one). The site's "Add a field note" form saves through `api/note.js`, which commits straight to `data/journal.json` on GitHub, so **always `git pull` before editing the data** to pick up notes added from the phone. Notes asked for in chat go in the same `log` array.

## Adding a new species

When a bird is added to `birds` in `data/journal.json` for the first time, also give it a `facts` array of 2 fun facts written with [docs/fun-facts-prompt.md](docs/fun-facts-prompt.md). Check each fact against a reliable source (All About Birds, Audubon) before saving; if one can't be confirmed, pick a different fact. The facts show on the bird's detail page under "Remember it by".
