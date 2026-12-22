import { notFound } from "next/navigation";
import DocMarkdown from "../../components/DocMarkdown.jsx";
import InfoLayout from "../../components/InfoLayout.jsx";
import { loadGuideDocs } from "../../../../lib/guide-docs.js";

const REPO_URL = "https://github.com/EldrexDelosReyesBula/scripta";

export const dynamicParams = false;

export function generateStaticParams() {
  return loadGuideDocs().map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const doc = loadGuideDocs().find((item) => item.slug === slug);
  if (!doc) return {};
  const description = `${doc.description} Scripta writer guide.`;
  return {
    title: {
      absolute: `${doc.title} — Scripta Guide`,
    },
    description,
    alternates: {
      canonical: `/guide/${slug}`,
    },
    openGraph: {
      title: `${doc.title} — Scripta Guide`,
      description,
      url: `/guide/${slug}`,
      type: "article",
    },
  };
}

export default async function GuideDocPage({ params }) {
  const { slug } = await params;
  const docs = loadGuideDocs();
  const index = docs.findIndex((item) => item.slug === slug);
  if (index === -1) notFound();

  const doc = docs[index];
  const previousDoc = index > 0 ? docs[index - 1] : null;
  const nextDoc = index < docs.length - 1 ? docs[index + 1] : null;
  const previous = previousDoc
    ? { href: `/guide/${previousDoc.slug}`, label: previousDoc.title }
    : { href: "/guide", label: "Guide home" };
  const next = nextDoc
    ? { href: `/guide/${nextDoc.slug}`, label: nextDoc.title }
    : { href: "/help", label: "Help & FAQ" };

  return (
    <InfoLayout
      eyebrow={`GUIDE · ${doc.group.toUpperCase()}`}
      title={doc.title}
      description={doc.description}
      source={{
        href: `${REPO_URL}/blob/main/${doc.file}`,
        label: `View ${doc.file} on GitHub`,
      }}
      previous={previous}
      next={next}
    >
      <DocMarkdown content={doc.content} />
    </InfoLayout>
  );
}
