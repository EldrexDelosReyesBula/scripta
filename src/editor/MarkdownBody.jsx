"use client";

import { useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import CodeBlock from "./CodeBlock.jsx";
import MermaidDiagram from "./MermaidDiagram.jsx";
import {
  preprocessSizedImages,
  rehypeScriptaBlocks,
  rehypeStyleSanitizer,
} from "../../lib/markdown-plugins.js";
import { scriptaSanitizeSchema, scriptaUrlTransform } from "../../lib/markdown-html.js";

const REMARK_PLUGINS = [remarkGfm, remarkMath];

function hastText(node) {
  if (!node) return "";
  if (node.type === "text") return node.value || "";
  if (Array.isArray(node.children)) return node.children.map(hastText).join("");
  return "";
}

function getClassName(properties) {
  const value = properties?.className;
  if (Array.isArray(value)) return value.join(" ");
  return typeof value === "string" ? value : "";
}

function PreBlock({ children, node, collapsible, ...props }) {
  const codeNode = node?.children?.find(
    (child) => child.type === "element" && child.tagName === "code",
  );
  const language = getClassName(codeNode?.properties);
  if (/\blanguage-mermaid\b/.test(language)) {
    return (
      <MermaidDiagram
        code={hastText(codeNode).replace(/\n$/, "")}
        {...props}
      />
    );
  }
  return (
    <CodeBlock
      code={hastText(codeNode).replace(/\n$/, "")}
      collapsible={collapsible}
      {...props}
    >
      {children}
    </CodeBlock>
  );
}

// Shared Markdown renderer for preview, split view and export.
export default function MarkdownBody({
  content,
  annotations = [],
  collapsible = true,
}) {
  const processedContent = useMemo(() => preprocessSizedImages(content), [content]);
  const rehypePlugins = useMemo(() => {
    const plugins = [
      [rehypeRaw],
      [rehypeSanitize, scriptaSanitizeSchema],
      rehypeStyleSanitizer,
      rehypeKatex,
    ];
    if (annotations.length) {
      plugins.push([rehypeScriptaBlocks, { annotations }]);
    }
    return plugins;
  }, [annotations]);
  const components = useMemo(
    () => ({
      pre: (props) => <PreBlock {...props} collapsible={collapsible} />,
    }),
    [collapsible],
  );

  return (
    <ReactMarkdown
      remarkPlugins={REMARK_PLUGINS}
      rehypePlugins={rehypePlugins}
      urlTransform={scriptaUrlTransform}
      components={components}
    >
      {processedContent || ""}
    </ReactMarkdown>
  );
}
