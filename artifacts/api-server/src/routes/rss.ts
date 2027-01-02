import { Router } from "express";

const router = Router();

router.get("/rss", (req, res) => {
  const baseUrl = `https://${req.headers.host}`;

  const posts = [
    {
      title: "10 Cozy Living Room Ideas That Will Transform Your Space",
      link: `${baseUrl}/sites/home-decor/cozy-living-room-ideas`,
      description: "Discover warm, inviting living room ideas that blend comfort with style.",
      pubDate: new Date("2024-03-15").toUTCString(),
    },
    {
      title: "The Minimalist Kitchen: Organization Tips That Actually Work",
      link: `${baseUrl}/sites/home-decor/minimalist-kitchen-organization`,
      description: "Clear the clutter and create a calm, functional kitchen.",
      pubDate: new Date("2024-03-08").toUTCString(),
    },
    {
      title: "How to Travel Europe on $50 a Day (And Actually Enjoy It)",
      link: `${baseUrl}/sites/budget-travel/europe-on-50-dollars-a-day`,
      description: "Backpacking Europe doesn't have to mean suffering.",
      pubDate: new Date("2024-03-20").toUTCString(),
    },
    {
      title: "Southeast Asia for First-Timers: A No-Nonsense Budget Guide",
      link: `${baseUrl}/sites/budget-travel/southeast-asia-first-timers`,
      description: "Planning your first trip to Southeast Asia?",
      pubDate: new Date("2024-03-12").toUTCString(),
    },
  ];

  const items = posts
    .map(
      (p) => `
    <item>
      <title><![CDATA[${p.title}]]></title>
      <link>${p.link}</link>
      <description><![CDATA[${p.description}]]></description>
      <pubDate>${p.pubDate}</pubDate>
      <guid>${p.link}</guid>
    </item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>The Daily Curator</title>
    <link>${baseUrl}</link>
    <description>Curated content for home decor lovers and budget travelers.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseUrl}/api/rss" rel="self" type="application/rss+xml" />
    ${items}
  </channel>
</rss>`;

  res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
  res.send(xml);
});

export default router;
