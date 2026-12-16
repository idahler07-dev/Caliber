import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const fixed = ["", "/colleges/explore", "/sat-prep", "/free-sat-test", "/tools/gpa-converter", "/tools/sat-target", "/tools/english-converter", "/tools/round-checker", "/tools/essay-grader", "/privacy", "/terms"].map((p) => ({ url: `${base}${p}` }));
  const colleges = await prisma.college.findMany({ select: { slug: true, updatedAt: true } }).catch(() => []);
  return [...fixed, ...colleges.map((c) => ({ url: `${base}/colleges/${c.slug}`, lastModified: c.updatedAt }))];
}
