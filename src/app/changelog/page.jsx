import { readFileSync } from "node:fs";
import { join } from "node:path";
import DocMarkdown from "../components/DocMarkdown.jsx";
import InfoLayout from "../components/InfoLayout.jsx";

const REPO_URL = "https://github.com/EldrexDelosReyesBula/scripta";

export const metadata = {
  title: "Changelog",
  description: "Notable changes, fixes, and documentation updates in Scripta.",
  alternates: {
    canonical: "/changelog",
  },
  openGraph: {
    title: "Changelog — Scripta",
    description: "Notable changes, fixes, and documentation updates in Scripta.",
    url: "/changelog",
    type: "article",
  },
};

export default function ChangelogPage() {
  const changelog = readFileSync(join(process.cwd(), "CHANGELOG.md"), "utf8");
  return (
    <InfoLayout
      eyebrow="CHANGELOG"
      title="What has changed in Scripta."
      description="New features, fixes, and documentation updates. The source file lives in the repository."
      source={{
        href: `${REPO_URL}/blob/main/CHANGELOG.md`,
        label: "View CHANGELOG.md on GitHub",
      }}
      previous={{ href: "/docs/license", label: "MIT License" }}
      next={{ href: "/contributing", label: "Contributing overview" }}
    >
      <DocMarkdown content={changelog} />
    </InfoLayout>
  );
}
