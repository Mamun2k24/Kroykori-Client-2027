// Optional Vercel Node function (Vite storefront). Same generated head for
// crawlers and customers; the React body and existing navigation remain unchanged.
import { injectHead, routePath, privatePath } from "../seo-server/head.mjs";
function origin(name) {
  const raw = process.env[name];
  if (!raw) throw Error(name + " is required.");
  const u = new URL(raw);
  if (
    !["http:", "https:"].includes(u.protocol) ||
    u.username ||
    u.password ||
    u.pathname !== "/" ||
    u.search ||
    u.hash
  )
    throw Error("Invalid " + name);
  return u.origin;
}
export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD")
    return res.status(405).end();
  const path = routePath(req.query?.path || "/");
  if (!path) return res.status(400).end("Invalid path");
  res.setHeader("Cache-Control", "no-store");
  try {
    const site = origin("SEO_SITE_URL"),
      api = origin("SEO_API_URL");
    // Dedicated built copy avoids a recursive request to the rewritten homepage.
    const shellRequest = fetch(site + "/__seo-shell.html", {
      signal: AbortSignal.timeout(7000),
      redirect: "error",
    });
    const seoRequest = privatePath(path)
      ? Promise.resolve({
          status: 200,
          data: {
            metaTitle: process.env.SEO_SITE_NAME || "Kroykori",
            robots: "noindex, follow",
          },
        })
      : fetch(api + "/api/seo?path=" + encodeURIComponent(path), {
          signal: AbortSignal.timeout(4500),
          redirect: "error",
        })
          .then(async (r) => ({
            status: r.status,
            data: (await r.json()).data,
          }))
          .catch(() => null);
    const [shell, seo] = await Promise.all([shellRequest, seoRequest]);
    if (!shell.ok) throw Error("SEO shell unavailable");
    const template = await shell.text();
    let body = template,
      status = 200;
    if (seo?.data && [200, 404].includes(seo.status)) {
      body = injectHead(template, seo.data);
      status = seo.status;
    } else if (seo?.status === 404) {
      body = injectHead(template, {
        metaTitle: "Page not found",
        robots: "noindex, follow",
      });
      status = 404;
    }
    // Fail open for temporary SEO API issues: the original storefront still loads.
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(status).send(req.method === "HEAD" ? "" : body);
  } catch (e) {
    console.error("SEO head gateway:", e.message);
    return res.status(503).send("Storefront temporarily unavailable.");
  }
}
