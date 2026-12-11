"use strict";

const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const path = require("node:path");

const mount = "/Astra63/pixel-art-test/";
const port = Number(process.argv[2] || 8784);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".gif": "image/gif",
  ".webp": "image/webp",
};

createServer(async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  let url;
  try {
    url = new URL(req.url, "http://localhost");
  } catch {
    res.writeHead(400).end();
    return;
  }
  if (url.pathname === "/" || url.pathname === mount.slice(0, -1)) {
    res.writeHead(302, { Location: mount + url.search }).end();
    return;
  }
  const file = url.pathname.slice(mount.length) || "index.html";
  const publicFile = /^(index\.html|scene\.html|lab\.js|lab\.css|assets\/[a-z0-9-]+\.(png|webp|gif))$/;
  if (!url.pathname.startsWith(mount) || !publicFile.test(file)) {
    res.writeHead(404).end();
    return;
  }
  try {
    const payload = await readFile(path.join(__dirname, file));
    res.writeHead(200, {
      "Content-Type": types[path.extname(file)],
      "Content-Length": payload.length,
      "Cache-Control": "no-cache",
    });
    res.end(req.method === "HEAD" ? undefined : payload);
  } catch (error) {
    res.writeHead(error.code === "ENOENT" ? 404 : 500).end();
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`http://127.0.0.1:${port}${mount}`);
});
