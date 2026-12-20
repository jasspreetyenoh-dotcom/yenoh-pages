// Local preview that behaves like Vercel: the gate (middleware.js) runs in front of /sites,
// and /<sample-name> shows the viewer. Start it with: npm run dev
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import middleware from "../middleware.js";

const pub = path.resolve(import.meta.dirname, "..", "public");
const port = Number(process.env.PORT) || 4300;
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".svg": "image/svg+xml", ".ico": "image/x-icon", ".woff2": "font/woff2", ".mp4": "video/mp4", ".txt": "text/plain",
};

function send(res, file, status = 200) {
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { "content-type": "text/plain" });
      return res.end("Not found");
    }
    res.writeHead(status, { "content-type": types[path.extname(file).toLowerCase()] || "application/octet-stream", "x-robots-tag": "noindex" });
    res.end(data);
  });
}

http
  .createServer(async (req, res) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    } catch {
      res.writeHead(400);
      return res.end();
    }
    if (pathname.startsWith("/sites/") || pathname === "/samples.json") {
      const out = await middleware(new Request("http://localhost" + req.url, { headers: req.headers }));
      if (out) {
        res.writeHead(out.status, Object.fromEntries(out.headers));
        return res.end(Buffer.from(await out.arrayBuffer()));
      }
    }
    if (/^\/[a-z0-9-]+$/.test(pathname)) return send(res, path.join(pub, "viewer.html"));
    let file = path.resolve(pub, "." + pathname);
    if (!file.startsWith(pub)) {
      res.writeHead(403);
      return res.end();
    }
    if (pathname.endsWith("/")) file = path.join(file, "index.html");
    else if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      res.writeHead(308, { location: pathname + "/" });
      return res.end();
    }
    if (!fs.existsSync(file)) return send(res, path.join(pub, "404.html"), 404);
    send(res, file);
  })
  .listen(port, "127.0.0.1", () => console.log(`Yenoh Pages preview: http://localhost:${port}`));
