// Password gate for the whole site (Vercel Routing Middleware).
// The password is the SITE_PASSWORD environment variable in Vercel; it is never stored in this repo.
// After a correct password, a cookie keeps the browser signed in for a year.

export const config = {
  // Everything except the home-screen icons and manifest, so "Add to Home Screen" still gets the icon.
  matcher: ["/((?!icons/|manifest\\.webmanifest).*)"],
};

const COOKIE = "bj_auth";
const YEAR = 60 * 60 * 24 * 365;

async function tokenFor(password) {
  const data = new TextEncoder().encode("bird-journal:" + password);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function readCookie(request, name) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return null;
}

// Same as `next()` from @vercel/functions: let the request through to the static file.
const pass = () => new Response(null, { headers: { "x-middleware-next": "1" } });

const redirect = (location, cookie) =>
  new Response(null, { status: 303, headers: { Location: location, ...(cookie ? { "Set-Cookie": cookie } : {}) } });

export default async function middleware(request) {
  const password = process.env.SITE_PASSWORD;
  if (!password) return loginPage("The journal's password hasn't been set up yet.", 503, false);

  const url = new URL(request.url);
  const expected = await tokenFor(password);
  const signedIn = readCookie(request, COOKIE) === expected;

  if (url.pathname === "/login") {
    if (request.method === "POST") {
      const form = await request.formData();
      const given = String(form.get("password") || "");
      if (given && (await tokenFor(given)) === expected) {
        return redirect("/", `${COOKIE}=${expected}; Path=/; Max-Age=${YEAR}; HttpOnly; Secure; SameSite=Lax`);
      }
      return loginPage("That password didn't match. Try again.", 401);
    }
    return signedIn ? redirect("/") : loginPage("", 401);
  }

  return signedIn ? pass() : loginPage("", 401);
}

function loginPage(message, status, showForm = true) {
  const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bird Journal</title>
<meta name="theme-color" content="#eff0e9">
<meta name="robots" content="noindex">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<link href="https://fonts.googleapis.com/css2?family=Zen+Antique+Soft&family=Kanchenjunga:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{--paper:#eff0e9;--card:#fafaf6;--ink:#22302c;--muted:#6a7570;--rule:#d9dcd1;--accent:#3d6b5c}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--paper);color:var(--ink);font-family:Kanchenjunga,"Helvetica Neue",Arial,sans-serif;padding:24px 16px}
.card{width:100%;max-width:360px;background:var(--card);border:1px solid var(--rule);border-radius:6px;padding:28px 24px;text-align:center}
img{width:96px;height:96px;border-radius:22px;display:block;margin:0 auto 14px}
h1{font-family:"Zen Antique Soft",Georgia,serif;font-weight:400;font-size:34px;margin:0 0 4px}
p{color:var(--muted);font-size:14px;margin:0 0 18px}
.err{color:#9a3b30}
input{width:100%;font:inherit;font-size:16px;padding:12px 14px;border:1px solid var(--rule);border-radius:4px;background:#fff;color:var(--ink)}
input:focus{outline:2px solid var(--accent);outline-offset:1px}
button{width:100%;margin-top:12px;font:inherit;font-size:16px;padding:12px;border:0;border-radius:4px;background:var(--accent);color:#fff;cursor:pointer}
</style></head><body>
<main class="card">
  <img src="/icons/icon-192.png" alt="">
  <h1>Bird Journal</h1>
  <p class="${message ? "err" : ""}">${message || "Enter the password to open the journal."}</p>
  ${showForm ? `<form method="post" action="/login">
    <input type="password" name="password" autocomplete="current-password" aria-label="Password" placeholder="Password" required autofocus>
    <button type="submit">Open journal</button>
  </form>` : ""}
</main>
</body></html>`;
  return new Response(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}
