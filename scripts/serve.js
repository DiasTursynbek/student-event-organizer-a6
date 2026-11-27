// Minimal static file server (no dependencies): node scripts/serve.js [port]
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const headers = {
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'"
};

// Allow-list: "/" and "/index.html", and files directly under /src/ ending in .js.
function resolveAllowed(urlPath) {
  if (urlPath === "/" || urlPath === "/index.html") return join(root, "index.html");
  const m = /^\/src\/([^/\\]+\.js)$/.exec(urlPath);
  if (m && !m[1].startsWith(".")) return join(root, "src", m[1]);
  return null;
}

function send(res, status, body, type = "text/plain; charset=utf-8") {
  res.writeHead(status, { ...headers, "Content-Type": type }).end(body);
}

export function createAppServer() {
  return createServer(async (req, res) => {
    let urlPath;
    try {
      urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
    } catch {
      send(res, 400, "Bad request");
      return;
    }
    const file = resolveAllowed(urlPath);
    if (!file || urlPath.split("/").some((s) => s.startsWith("."))) { send(res, 404, "Not found"); return; }
    try {
      const body = await readFile(file);
      send(res, 200, body, file.endsWith(".html") ? "text/html; charset=utf-8" : "text/javascript; charset=utf-8");
    } catch {
      send(res, 404, "Not found");
    }
  });
}

// Start only when run as a CLI (not when imported by a test).
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] || 8080);
  createAppServer().listen(port, "127.0.0.1", () => console.log(`http://127.0.0.1:${port}`));
}
