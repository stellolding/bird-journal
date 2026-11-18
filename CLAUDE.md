# Bird Journal

Static site (index.html + data/journal.json), deployed on Vercel from GitHub on every push to main.

## Adding a new species

When a bird is added to `birds` in `data/journal.json` for the first time, also give it a `facts` array of 2 fun facts written with [docs/fun-facts-prompt.md](docs/fun-facts-prompt.md). Check each fact against a reliable source (All About Birds, Audubon) before saving; if one can't be confirmed, pick a different fact. The facts show on the bird's detail page under "Remember it by".
