const siteUrl = "https://escripta.vercel.app";

export default function sitemap() {
  const lastModified = new Date();
  const paths = [
    "/",
    "/guide",
    "/help",
    "/docs",
    "/contributing",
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
