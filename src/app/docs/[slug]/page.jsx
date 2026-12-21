import { readFileSync } from "node:fs";
import { join } from "node:path";
import { notFound } from "next/navigation";
import DocMarkdown from "../../components/DocMarkdown.jsx";
import InfoLayout from "../../components/InfoLayout.jsx";

const REPO_URL = "https://github.com/EldrexDelosReyesBula/scripta";

const DOCS = {
  contributing: {
    file: "CONTRIBUTING.md",
    eyebrow: "CONTRIBUTING",
    title: "Contributing to Scripta",
    description: "Ways to help, local setup, project map, and how to send a change.",
  },
  "code-of-conduct": {
    file: "CODE_OF_CONDUCT.md",
    eyebrow: "CODE OF CONDUCT",
    title: "Contributor Covenant Code of Conduct",
    description: "How we treat each other in issues, reviews, discussions, and contributions.",
  },
  security: {
    file: "SECURITY.md",
    eyebrow: "SECURITY",
    title: "Security Policy",
    description: "How to report a vulnerability privately and what is in scope.",
  },
  support: {
    file: "SUPPORT.md",
    eyebrow: "SUPPORT",
    title: "Getting Support",
    description: "Where writers and contributors can find help.",
  },
  architecture: {
    file: "docs/ARCHITECTURE.md",
    eyebrow: "DOCS · ARCHITECTURE",
    title: "Architecture",
    description: "How Scripta is organized, where data lives, and the design constraints.",
  },
  development: {
    file: "docs/DEVELOPMENT.md",
    eyebrow: "DOCS · DEVELOPMENT",
    title: "Development",
    description: "Local setup, scripts, web docs updates, and deployment notes.",
  },
  testing: {
    file: "docs/TESTING.md",
    eyebrow: "DOCS · TESTING",
    title: "Testing",
    description: "Automated tests, adding tests, and manual UI checks.",
  },
  roadmap: {
    file: "docs/ROADMAP.md",
    eyebrow: "DOCS · ROADMAP",
    title: "Roadmap and Ideas",
    description: "Directions where writers, designers, and developers can help.",
  },
  license: {
    file: "LICENSE",
    eyebrow: "LICENSE",
    title: "MIT License",
    description: "Scripta is open source under the MIT License.",
  },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(DOCS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const doc = DOCS[slug];
  if (!doc) return {};
  const description = `${doc.description}. ${doc.file} for Scripta.`;
  return {
    title: `${doc.title} — Scripta Docs`,
    description,
    alternates: {
      canonical: `/docs/${slug}`,
    },
    openGraph: {
      title: `${doc.title} — Scripta Docs`,
      description,
      url: `/docs/${slug}`,
      type: "article",
    },
  };
}

export default async function DocPage({ params }) {
  const { slug } = await params;
  const doc = DOCS[slug];
  if (!doc) notFound();

  const content = readFileSync(join(process.cwd(), doc.file), "utf8");
  return (
    <InfoLayout
      eyebrow={doc.eyebrow}
      title={doc.title}
      description={doc.description}
      source={{
        href: `${REPO_URL}/blob/main/${doc.file}`,
        label: `View ${doc.file} on GitHub`,
      }}
    >
      <DocMarkdown content={content} />
    </InfoLayout>
  );
}
