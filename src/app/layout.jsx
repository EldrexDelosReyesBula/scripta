import "./globals.css";
import "./editor.css";
import "katex/dist/katex.min.css";

export const metadata = {
  metadataBase: new URL("https://escripta.vercel.app"),
  title: {
    default: "Scripta — A quiet place to write",
    template: "%s | Scripta",
  },
  description:
    "A local-first Markdown writing desk with side-by-side preview, Mermaid diagrams, inline change notes, local images, autosave, and recoverable revision history. Export as Markdown, HTML, Word-compatible documents, or PDF.",
  applicationName: "Scripta",
  category: "productivity",
  creator: "Scripta",
  publisher: "Scripta",
  keywords: [
    "Markdown editor",
    "local-first writing",
    "split preview",
    "inline change notes",
    "Mermaid diagrams",
    "writing autosave",
    "revision history",
  ],
  manifest: "/manifest.json",
  openGraph: {
    title: "Scripta — A quiet place to write",
    description:
      "A local-first Markdown writing desk with side-by-side preview, inline change notes, diagrams, images, and recoverable revision history.",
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
    title: "Scripta — A quiet place to write",
    description:
      "A local-first Markdown writing desk with side-by-side preview, inline change notes, diagrams, images, and recoverable revision history.",
    images: ["/icons/scripta-512.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/icons/scripta-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/scripta-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "Scripta",
    statusBarStyle: "black-translucent",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#2f6fd8" },
    { media: "(prefers-color-scheme: dark)", color: "#111728" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
