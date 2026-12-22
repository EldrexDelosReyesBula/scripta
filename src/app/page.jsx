import HomeClient from "./HomeClient.jsx";

const description =
  "A calm, local-first Markdown writing desk with side-by-side preview, inline change notes, Mermaid diagrams, images, autosave, and recoverable revision history.";

export const metadata = {
  title: "Scripta — Local-first Markdown, split preview, and revision history",
  description,
  keywords: [
    "Markdown writing app",
    "local-first writing",
    "split preview editor",
    "inline change notes",
    "Mermaid Markdown editor",
    "writing revision history",
    "autosave editor",
    "Markdown export",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Scripta — Local-first Markdown Writing",
    description,
    siteName: "Scripta",
    url: "/",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/icons/scripta-512.png",
        width: 512,
        height: 512,
        alt: "Scripta's blue-and-yellow writing mascot",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Scripta — Local-first Markdown Writing",
    description,
    images: ["/icons/scripta-512.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Scripta",
  applicationCategory: "ProductivityApplication",
  operatingSystem: "Web browser",
  description,
  url: "https://escripta.vercel.app/",
  featureList: [
    "Local-first Markdown editor with side-by-side preview",
    "Automatic saving and revision history",
    "Inline change notes with word-level diffs",
    "Mermaid diagrams, KaTeX math, tables, and limited safe HTML",
    "Local and remote images with size and alignment controls",
    "Markdown, HTML, Word-compatible, and PDF exports",
  ],
  isAccessibleForFree: true,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default async function HomePage({ searchParams }) {
  const params = searchParams ? await searchParams : {};
  const initialView =
    params.view === "editor" || params.view === "landing" ? params.view : "auto";

  return (
    <>
      <HomeClient initialView={initialView} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
    </>
  );
}
