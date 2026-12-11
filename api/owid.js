// Vercel serverless proxy for Our World in Data CSVs (used only if the browser is blocked by CORS).
export default async function handler(req, res) {
  const slug = String(req.query.slug || "");
  if (!/^[a-z0-9-]+$/.test(slug)) return res.status(400).send("Bad slug");
  try {
    const r = await fetch(`https://ourworldindata.org/grapher/${slug}.csv?v=1&csvType=full&useColumnShortNames=true`, {
      headers: { "User-Agent": "Our World In Data data fetch/1.0" },
    });
    if (!r.ok) return res.status(r.status).send("Upstream error");
    res.setHeader("Cache-Control", "s-maxage=86400, stale-while-revalidate");
    res.setHeader("Content-Type", "text/csv");
    res.send(await r.text());
  } catch (e) {
    res.status(502).send("Proxy failed");
  }
}
