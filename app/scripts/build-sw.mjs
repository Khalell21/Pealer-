// Génère dist/sw.js après `expo export -p web`.
// Met en cache l'« coquille » de l'app (HTML, JS, polices, icônes) pour qu'Aide urgente
// et l'exercice de respiration marchent sans réseau.
// Ne touche JAMAIS aux requêtes vers un autre domaine (Supabase, IA) : aucune conversation,
// aucune donnée de compte n'est mise en cache.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const dist = process.argv[2] ?? "dist";
const SKIP = new Set(["sw.js", "metadata.json"]);

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const p = join(dir, name);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

const files = walk(dist)
  .map((p) => relative(dist, p).split(sep).join("/"))
  .filter((f) => !SKIP.has(f) && !f.endsWith(".map"))
  .sort();

const hash = createHash("sha256");
for (const f of files) hash.update(f).update(readFileSync(join(dist, f)));
const version = hash.digest("hex").slice(0, 12);
const precache = ["/", ...files.filter((f) => f !== "index.html").map((f) => `/${f}`)];

const sw = `// Généré par scripts/build-sw.mjs — ne pas modifier à la main.
const CACHE = "psygpt-${version}";
const PRECACHE = ${JSON.stringify(precache, null, 2)};

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("psygpt-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  // Autre domaine (Supabase, IA) ou autre méthode que GET : le navigateur s'en occupe, rien n'est caché.
  if (req.method !== "GET" || url.origin !== self.location.origin) return;

  // Pages : réseau d'abord (toujours la dernière version), coquille en cache si hors ligne.
  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(() => caches.match("/", { ignoreSearch: true })));
    return;
  }

  // Fichiers statiques (noms versionnés) : cache d'abord.
  event.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
`;

writeFileSync(join(dist, "sw.js"), sw);
console.log(`sw.js : ${precache.length} fichiers en cache, version ${version}`);
