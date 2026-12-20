// Runs on every deploy (and before local preview). Checks each sample folder and writes
// public/samples.json, the list Desk reads to show new samples on its Samples page.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..", "public", "sites");
const MAX_FILE = 50 * 1024 * 1024;
const problems = [];
const samples = [];

function walk(dir) {
  let files = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) files = files.concat(walk(p));
    else files.push(p);
  }
  return files;
}

for (const e of fs.readdirSync(root, { withFileTypes: true })) {
  if (!e.isDirectory()) continue;
  const slug = e.name;
  const dir = path.join(root, slug);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    problems.push(`"${slug}": folder names must be small letters, numbers and dashes, like sharma-dental`);
    continue;
  }
  const index = path.join(dir, "index.html");
  if (!fs.existsSync(index)) {
    problems.push(`"${slug}": there is no index.html. For React/Vite/Astro sites, put the built folder (dist or out) here, not the source code`);
    continue;
  }
  const files = walk(dir);
  let size = 0;
  let updated = 0;
  for (const f of files) {
    const st = fs.statSync(f);
    size += st.size;
    updated = Math.max(updated, st.mtimeMs);
    if (st.size > MAX_FILE) problems.push(`"${slug}": ${path.relative(dir, f)} is over 50 MB; host big videos on YouTube or Vimeo instead`);
  }
  // An optional sample.json can set a nicer title: { "title": "Sharma Dental" }
  let title = "";
  try {
    title = String(JSON.parse(fs.readFileSync(path.join(dir, "sample.json"), "utf8")).title || "");
  } catch {}
  if (!title) {
    const m = fs.readFileSync(index, "utf8").match(/<title>([^<]*)<\/title>/i);
    title = (m ? m[1] : slug).split(/\s[|·–-]\s/)[0].trim();
  }
  samples.push({ slug, title: title.slice(0, 120), files: files.length, bytes: size, updated: new Date(updated).toISOString() });
}

if (problems.length) {
  console.error("Some samples need fixing:\n - " + problems.join("\n - "));
  process.exit(1);
}
samples.sort((a, b) => a.slug.localeCompare(b.slug));
fs.writeFileSync(path.join(root, "..", "samples.json"), JSON.stringify({ built: new Date().toISOString(), samples }, null, 1));
console.log(`samples.json: ${samples.length} sample(s): ${samples.map((s) => s.slug).join(", ")}`);
