import { loadGuideDocs } from "../../lib/guide-docs.js";

const siteUrl = "https://escripta.vercel.app";

const guideSlugs = loadGuideDocs().map((doc) => doc.slug);

const docSlugs = [
  "contributing",
  "architecture",
  "development",
  "standards",
  "testing",
  "ai-transparency",
  "roadmap",
  "code-of-conduct",
  "security",
  "support",
  "license",
];

export default function sitemap() {
  const lastModified = new Date();
  const paths = [
    "/",
    "/guide",
    ...guideSlugs.map((slug) => `/guide/${slug}`),
    "/help",
    "/docs",
    "/changelog",
    "/contributing",
    ...docSlugs.map((slug) => `/docs/${slug}`),
    "/privacy",
    "/terms",
  ];
  return paths.map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.6,
  }));
}
