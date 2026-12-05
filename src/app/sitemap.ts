import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const site =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://ihelpmaybe.github.io";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${site}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    {
      url: `${site}/questionnaires`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${site}/support/about-crypto`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${site}/policy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];
}
