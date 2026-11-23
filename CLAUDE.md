# Bird Journal

Static site (index.html + data/journal.json), deployed on Vercel from GitHub on every push to main.

## Field notes and editing the data

Each bird can have a `log` array of field notes, `[{"date": "YYYY-MM-DD", "text": "..."}]`, shown on its card under "Field notes" (only when there is at least one). Notes are added from chat: when the user shares an observation about a bird, append it to that bird's `log` in `data/journal.json`, keeping their wording (light cleanup only), then commit and push. Run `git pull` before editing the data, since other sessions also push to it.

## Adding a new species

When a bird is added to `birds` in `data/journal.json` for the first time, also give it a `facts` array of 2 fun facts written with [docs/fun-facts-prompt.md](docs/fun-facts-prompt.md). Check each fact against a reliable source (All About Birds, Audubon) before saving; if one can't be confirmed, pick a different fact. The facts show on the bird's detail page under "Remember it by".
