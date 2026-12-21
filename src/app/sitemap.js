const siteUrl = "https://escripta.vercel.app";

export default function sitemap() {
  const lastModified = new Date();
  return ["/", "/guide", "/privacy", "/terms"].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.5,
  }));
}
