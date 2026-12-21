const siteUrl = "https://escripta.vercel.app";

const docSlugs = [
  "contributing",
  "code-of-conduct",
  "security",
  "support",
  "architecture",
  "development",
  "testing",
  "roadmap",
  "license",
];

export default function sitemap() {
  const lastModified = new Date();
  const paths = [
    "/",
    "/guide",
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
