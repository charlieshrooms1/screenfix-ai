import type { MetadataRoute } from "next";
import { EXAMPLES } from "@/lib/examples";

const base = process.env.NEXT_PUBLIC_APP_URL || "https://screenfix.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/pricing", "/examples", "/embed", "/signup", "/privacy", "/terms"].map(
    (path) => ({
      url: `${base}${path}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
    }),
  );
  const examples = EXAMPLES.map((ex) => ({
    url: `${base}/examples/${ex.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));
  return [...staticRoutes, ...examples];
}
