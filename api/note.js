// POST /api/note  {bird, date: "YYYY-MM-DD", text}
// Appends a field note to that bird's `log` in data/journal.json by committing to GitHub,
// which triggers a Vercel redeploy. Sits behind the site's password gate (middleware.js).
// Needs GITHUB_TOKEN in Vercel: a fine-grained token with Contents read & write on this repo only.

const REPO = "stellolding/bird-journal";
const FILE = "data/journal.json";
const BRANCH = "main";
const MAX_TEXT = 1000;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export async function POST(request) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return json({ error: "not-configured" }, 503);
  if (!(request.headers.get("content-type") || "").includes("application/json")) return json({ error: "bad-request" }, 400);

  let body;
  try { body = await request.json(); } catch { return json({ error: "bad-json" }, 400); }
  const bird = String(body?.bird ?? "");
  const date = String(body?.date ?? "");
  const text = String(body?.text ?? "").replace(/\r\n?/g, "\n").trim();
  if (!/^[a-z0-9-]{1,80}$/.test(bird) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !text || text.length > MAX_TEXT) {
    return json({ error: "invalid" }, 400);
  }

  const api = `https://api.github.com/repos/${REPO}/contents/${FILE}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "bird-journal-site",
  };

  // Retry if the file changed between read and write (e.g. a sighting was pushed at the same moment).
  for (let attempt = 0; attempt < 3; attempt++) {
    const got = await fetch(`${api}?ref=${BRANCH}`, { headers, cache: "no-store" });
    if (!got.ok) return json({ error: "read-failed", status: got.status }, 502);
    const file = await got.json();
    const data = JSON.parse(Buffer.from(file.content, "base64").toString("utf8"));

    const entry = (data.birds || []).find((b) => b.id === bird);
    if (!entry) return json({ error: "unknown-bird" }, 404);
    entry.log = [...(Array.isArray(entry.log) ? entry.log : []), { date, text }];

    const put = await fetch(api, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        message: `Field note: ${entry.name}, ${date}`,
        content: Buffer.from(formatJournal(data), "utf8").toString("base64"),
        sha: file.sha,
        branch: BRANCH,
      }),
    });
    if (put.ok) return json({ ok: true, note: { date, text } });
    if (put.status !== 409 && put.status !== 422) return json({ error: "write-failed", status: put.status }, 502);
  }
  return json({ error: "conflict" }, 409);
}

// Keep journal.json in its hand-edited layout: one bird per line (facts/log on their own lines), one sighting per line.
export function formatJournal(data) {
  const inline = (v) =>
    Array.isArray(v) ? `[${v.map(inline).join(", ")}]`
    : v && typeof v === "object" ? `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${inline(x)}`).join(", ")}}`
    : JSON.stringify(v);
  const birdLine = (b) => {
    const { facts, log, ...rest } = b;
    const extras = [];
    if (facts !== undefined) extras.push(`"facts": ${inline(facts)}`);
    if (log !== undefined) extras.push(`"log": ${inline(log)}`);
    const head = inline(rest).slice(0, -1);
    return extras.length ? `    ${head},\n${extras.map((e) => "      " + e).join(",\n")}}` : `    ${head}}`;
  };
  const parts = Object.entries(data).map(([key, value]) => {
    if (key === "birds" && Array.isArray(value)) return `  "birds": [\n${value.map(birdLine).join(",\n")}\n  ]`;
    if (Array.isArray(value)) return `  ${JSON.stringify(key)}: [\n${value.map((v) => "    " + inline(v)).join(",\n")}\n  ]`;
    return `  ${JSON.stringify(key)}: ${inline(value)}`;
  });
  return `{\n${parts.join(",\n")}\n}\n`;
}
