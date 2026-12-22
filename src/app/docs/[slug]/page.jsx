import { readFileSync } from "node:fs";
import { join } from "node:path";
import { notFound } from "next/navigation";
import DocMarkdown from "../../components/DocMarkdown.jsx";
import InfoLayout from "../../components/InfoLayout.jsx";

const REPO_URL = "https://github.com/EldrexDelosReyesBula/scripta";

// Order here drives the Previous/Next pager on every rendered doc page.
const DOCS = {
  contributing: {
    file: "CONTRIBUTING.md",
    eyebrow: "CONTRIBUTING",
    title: "Contributing to Scripta",
    description: "Ways to help, local setup, project map, and how to send a change.",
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
    description: "Local setup, scripts, web docs updates, agent workflow, and deployment notes.",
  },
  standards: {
    file: "docs/STANDARDS.md",
    eyebrow: "DOCS · STANDARDS",
    title: "Engineering Standards and Principles",
    description:
      "Product principles, maintainability, code comments, SSR and hydration, SEO, accessibility, security, and review checklist.",
  },
  testing: {
    file: "docs/TESTING.md",
    eyebrow: "DOCS · TESTING",
    title: "Testing",
    description: "Automated tests, adding tests, and manual UI checks.",
  },
  "ai-transparency": {
    file: "docs/AI-TRANSPARENCY.md",
    eyebrow: "DOCS · AI TRANSPARENCY",
    title: "AI-Assisted Development Transparency",
    description:
      "How AI assistants help build Scripta, what is never shared with them, and how contributions are disclosed.",
  },
  roadmap: {
    file: "docs/ROADMAP.md",
    eyebrow: "DOCS · ROADMAP",
    title: "Roadmap and Ideas",
    description: "Directions where writers, designers, and developers can help.",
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
  license: {
    file: "LICENSE",
    eyebrow: "LICENSE",
    title: "MIT License",
    description: "Scripta is open source under the MIT License.",
  },
};

const DOC_SLUGS = Object.keys(DOCS);

export const dynamicParams = false;

export function generateStaticParams() {
  return DOC_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const doc = DOCS[slug];
  if (!doc) return {};
  const description = `${doc.description}. ${doc.file} for Scripta.`;
  return {
    title: {
      absolute: `${doc.title} — Scripta Docs`,
    },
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

  const index = DOC_SLUGS.indexOf(slug);
  const previousSlug = index > 0 ? DOC_SLUGS[index - 1] : null;
  const nextSlug = index < DOC_SLUGS.length - 1 ? DOC_SLUGS[index + 1] : null;
  const previous = previousSlug
    ? { href: `/docs/${previousSlug}`, label: DOCS[previousSlug].title }
    : { href: "/docs", label: "Documentation hub" };
  const next = nextSlug
    ? { href: `/docs/${nextSlug}`, label: DOCS[nextSlug].title }
    : { href: "/changelog", label: "Changelog" };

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
      previous={previous}
      next={next}
    >
      <DocMarkdown content={content} />
    </InfoLayout>
  );
}
