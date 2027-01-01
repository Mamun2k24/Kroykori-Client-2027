// Optional Vercel proxy for same-origin /sitemap.xml and /robots.txt.
export default async function handler(req, res) {
  if (!["GET", "HEAD"].includes(req.method)) return res.status(405).end();
  const file = req.query?.file;
  if (!["sitemap.xml", "robots.txt"].includes(file))
    return res.status(404).end();
  try {
    const origin = new URL(process.env.SEO_API_URL);
    if (
      !["http:", "https:"].includes(origin.protocol) ||
      origin.username ||
      origin.password ||
      origin.pathname !== "/" ||
      origin.search ||
      origin.hash
    )
      throw Error("Invalid API origin");
    const response = await fetch(origin.origin + "/api/seo/" + file, {
      signal: AbortSignal.timeout(8000),
      redirect: "error",
    });
    if (!response.ok) throw Error("SEO file unavailable");
    res.setHeader(
      "Content-Type",
      file === "sitemap.xml"
        ? "application/xml; charset=utf-8"
        : "text/plain; charset=utf-8",
    );
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60");
    return res
      .status(200)
      .send(req.method === "HEAD" ? "" : await response.text());
  } catch (e) {
    return res.status(503).send("SEO file temporarily unavailable.");
  }
}
