import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const PORT = Number(process.env.PORT) || 3000;
const DIST_DIR = fileURLToPath(new URL("./dist", import.meta.url));

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".map": "application/json; charset=utf-8",
};

function serveFile(res, path) {
  const type = MIME[extname(path)] || "application/octet-stream";
  res.writeHead(200, { "Content-Type": type });
  createReadStream(path).pipe(res);
}

const server = createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split("?")[0]);
  const safePath = normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
  const candidate = join(DIST_DIR, safePath);

  if (
    candidate.startsWith(DIST_DIR) &&
    existsSync(candidate) &&
    statSync(candidate).isFile()
  ) {
    return serveFile(res, candidate);
  }

  // SPA fallback — all unknown paths serve index.html
  return serveFile(res, join(DIST_DIR, "index.html"));
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Serving ${DIST_DIR} on :${PORT}`);
});
