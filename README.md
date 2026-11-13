# Bird Journal

A small watercolor journal of the birds I've seen. It's a single static page (`index.html`) with no build step.

## Adding a sighting

Edit [`data/journal.json`](data/journal.json):

- **New sighting of a bird already in the journal:** add a line to `sightings`:
  ```json
  { "bird": "western-bluebird", "date": "2026-11-14", "place": "Backyard" }
  ```
  `place` is `Park`, `Backyard`, or anything else you type. Optional: `"count": 3`, `"note": "pair on the feeder"`.
- **New species:** add it to `birds` with the next `plate` number:
  ```json
  { "id": "house-finch", "name": "House Finch", "plate": 6, "firstSeen": "2026-11-14", "painting": "paintings/house-finch.jpg" }
  ```
  Put its watercolor in `paintings/` (jpg/png/webp, lowercase-hyphen name). Without a painting the page draws a simple code-painted bird instead.

Commit and push; Vercel redeploys automatically.

## Run locally

```bash
npx serve .
```

(Opening `index.html` straight from disk won't load the data, because browsers block `fetch` on `file://`.)
