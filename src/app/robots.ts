import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return {
    rules: [{ userAgent: "*", allow: ["/", "/colleges", "/sat-prep", "/free-sat-test", "/tools"], disallow: ["/api/", "/parent/", "/home", "/settings", "/manage"] }],
    sitemap: `${base}/sitemap.xml`,
  };
}
