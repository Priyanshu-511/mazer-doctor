// Wires everything together: static files + API + Socket.IO.
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { Server } from "socket.io";
import { createApiHandler } from "./api/routes.js";
import { createDisplayRegistry } from "./display/displayRegistry.js";
import { createNotifier } from "./display/notifyDisplays.js";

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };

export const createServer = ({ table, publicDir }) => {
  const httpServer = http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url, "http://localhost");
    if (await handleApi(req, res, pathname)) return;

    let file = path.join(publicDir, pathname);
    if (!file.startsWith(publicDir)) { res.writeHead(403); return res.end(); }
    if (pathname.endsWith("/")) file = path.join(file, "index.html");
    try {
      const data = await readFile(file);
      res.writeHead(200, { "Content-Type": MIME[path.extname(file)] ?? "application/octet-stream" });
      res.end(data);
    } catch { res.writeHead(404); res.end("Not found"); }
  });

  const io = new Server(httpServer);
  const displays = createDisplayRegistry(io);
  const handleApi = createApiHandler({ table, notify: createNotifier(io, table) });
  return { httpServer, io, displays };
};
