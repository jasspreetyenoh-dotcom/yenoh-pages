// The gate in front of every sample's files (Vercel Routing Middleware).
//
// Desk decides who may see a sample (on/off, PIN, expiry). When it says yes, it hands the
// viewer a short-lived pass signed with PAGES_SECRET. This file only checks that pass, so a
// sample that is switched off, expired or locked cannot be opened by guessing its file address.
//
// It also guards samples.json, the list of samples Desk reads to know what is on this site.

export const config = { matcher: ["/sites/:path*", "/samples.json"] };

const DEV_SECRET = "dev-only-secret-change-me";

function secret() {
  const s = globalThis.process?.env?.PAGES_SECRET;
  if (s) return s;
  return globalThis.process?.env?.VERCEL ? "" : DEV_SECRET; // online, no secret = nothing opens
}

const b64url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function sign(key, text) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(text)));
}

// A pass looks like "<slug>.<expires, unix seconds>.<signature>".
export async function passIsValid(pass, slug, key = secret()) {
  if (!key || !pass) return false;
  const parts = String(pass).split(".");
  if (parts.length !== 3 || parts[0] !== slug) return false;
  const exp = Number(parts[1]);
  if (!Number.isInteger(exp) || exp * 1000 < Date.now()) return false;
  const good = await sign(key, `${parts[0]}.${parts[1]}`);
  if (good.length !== parts[2].length) return false;
  let diff = 0;
  for (let i = 0; i < good.length; i++) diff |= good.charCodeAt(i) ^ parts[2].charCodeAt(i);
  return diff === 0;
}

function cookie(request, name) {
  const all = request.headers.get("cookie") || "";
  for (const part of all.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return "";
}

const blocked = (slug) =>
  new Response(
    `<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Open this sample from its link</title>
<body style="font-family:system-ui,sans-serif;background:#FAF9F6;color:#1E1E1E;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:24px">
<div><h1 style="font-size:22px">Open this sample from its link</h1>
<p style="color:#555">This page can only be viewed through the link Yenoh sent you.</p>
<p><a href="/${slug}" target="_top" style="color:#1E1E1E;font-weight:600">Open the sample</a></p></div>`,
    { status: 403, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } }
  );

export default async function middleware(request) {
  const url = new URL(request.url);

  if (url.pathname === "/samples.json") {
    const key = secret();
    if (key && request.headers.get("x-pages-secret") === key) return; // let it through
    return new Response("Not found", { status: 404 });
  }

  const slug = url.pathname.split("/")[2] || "";
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return new Response("Not found", { status: 404 });
  if (await passIsValid(cookie(request, "yp_" + slug), slug)) return; // let it through
  return blocked(slug);
}
