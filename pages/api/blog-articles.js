export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }
  const base = process.env.BLOG_SERVICE_URL;
  if (!base) return res.json([]);
  try {
    const response = await fetch(`${base.replace(/\/$/, "")}/api/articles?limit=50`, {
      signal: AbortSignal.timeout(2000),
    });
    if (!response.ok) return res.json([]);
    const articles = await response.json();
    const list = Array.isArray(articles)
      ? articles.map((article) => ({ title: article.title, slug: article.slug }))
      : [];
    return res.json(list);
  } catch (error) {
    return res.json([]);
  }
}
