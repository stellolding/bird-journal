# Fun facts prompt

Use this whenever a bird is added to the journal (or when refreshing facts for an existing one).

---

Write **2 fun facts** about the **{bird name}** (*{scientific name}*) for a personal bird journal.

The reader is a casual birder who wants something to **remember this bird by**: the kind of thing you'd tell a friend while you're both watching it. Each fact should make the bird stick in their head.

**Good facts are one of these:**
- **Funny or a little absurd.** Something the bird does that makes you smile. *"It swallows fish whole, sometimes ones so big it chokes on them."*
- **An extreme number with a picture attached.** Only use a number if it's startling, and tie it to something familiar. *"Its heart can beat more than 1,200 times a minute."*
- **A name story.** Where the common or scientific name came from, when there's a real person or story behind it. *"Named after Anna Masséna, a 19th-century French duchess."*
- **Something you can see.** A habit or feature you could notice next time you spot it, so the fact helps you recognize the bird.

**Skip facts that are:**
- Dry measurements with nothing to picture (*"dives 5 to 25 feet"*).
- True of lots of birds (eats insects, builds a nest, migrates).
- About range, habitat or conservation status, unless there's a surprising twist.

**Style:**
- One sentence each, ideally under 25 words. Plain, warm, a little playful. No exclamation marks.
- Pick 2 facts from **different** categories above, and lead with the more memorable one.
- Only use well-established facts you could confirm on Cornell's All About Birds, Audubon or a similar source. If you're not sure, pick a different fact.

**Output** the facts as JSON for `data/journal.json`, on the bird's entry:

```json
"facts": ["First fact.", "Second fact."]
```
