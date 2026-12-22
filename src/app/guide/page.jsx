import {
  BookOpen,
  ClockCounterClockwise,
  Export as ExportIcon,
  ImageSquare,
  PencilSimple,
} from "@phosphor-icons/react/ssr";
import Link from "next/link";
import InfoLayout from "../components/InfoLayout.jsx";
import { groupGuideDocs, loadGuideDocs } from "../../../lib/guide-docs.js";

const REPO_URL = "https://github.com/EldrexDelosReyesBula/scripta";
const DESCRIPTION =
  "Short, focused guides for writing, formatting, images, diagrams, shortcuts, recovery, exports, and offline use in Scripta.";

const GROUP_ICONS = {
  "Start here": BookOpen,
  "Write and format": PencilSimple,
  "Content and media": ImageSquare,
  "Keep and recover": ClockCounterClockwise,
  "Share and continue": ExportIcon,
};

export const metadata = {
  title: "Using Scripta — Guide",
  description: DESCRIPTION,
  alternates: {
    canonical: "/guide",
  },
  openGraph: {
    title: "Using Scripta — Guide",
    description: DESCRIPTION,
    url: "/guide",
    type: "article",
  },
};

export default function GuidePage() {
  const groups = groupGuideDocs(loadGuideDocs());
  return (
    <InfoLayout
      eyebrow="SCRIPTA GUIDE"
      title="A small guide to the desk."
      description="Pick the part of Scripta you need right now. Each guide is short, focused, and stored as Markdown in the repository."
      source={{
        href: `${REPO_URL}/tree/main/docs/guide`,
        label: "Browse docs/guide on GitHub",
      }}
      previous={{ href: "/help", label: "Help & FAQ" }}
      next={{ href: "/guide/getting-started", label: "Getting started" }}
    >
      {groups.map(({ group, docs }) => {
        const Icon = GROUP_ICONS[group] || BookOpen;
        return (
          <section key={group}>
            <h2><Icon size={18} weight="duotone" /> {group}</h2>
            <div className="doc-grid">
              {docs.map((doc) => (
                <Link className="doc-card" href={`/guide/${doc.slug}`} key={doc.slug}>
                  <strong>{doc.title}</strong>
                  <span>{doc.description}</span>
                </Link>
              ))}
            </div>
          </section>
        );
      })}

      <aside className="guide-note">
        <strong>New here?</strong> Start with <Link href="/guide/getting-started">Getting started</Link>,
        then follow the Previous and Next links at the bottom of each guide page.
      </aside>
    </InfoLayout>
  );
}
