import assert from "node:assert/strict";
import { test } from "node:test";
import {
  analyzeMarkdown,
  applyDiagnosticFix,
} from "../lib/markdown-diagnostics.js";

function find(diagnostics, code) {
  return diagnostics.find((diagnostic) => diagnostic.code === code);
}

test("reports missing heading space and applies the quick fix", () => {
  const source = "#Heading\n\nText";
  const diagnostics = analyzeMarkdown(source);
  const issue = find(diagnostics, "heading-space");
  assert.ok(issue);
  assert.equal(issue.line, 1);
  const fixed = applyDiagnosticFix(source, issue);
  assert.equal(fixed.content, "# Heading\n\nText");
  assert.equal(fixed.selectionStart, 2);
});

test("reports and closes an unclosed code fence", () => {
  const source = "Intro\n\n```js\nconst a = 1;";
  const diagnostics = analyzeMarkdown(source);
  const issue = find(diagnostics, "unclosed-fence");
  assert.ok(issue);
  assert.equal(issue.severity, "error");
  const fixed = applyDiagnosticFix(source, issue);
  assert.equal(fixed.content, "Intro\n\n```js\nconst a = 1;\n```\n");
});

test("flags empty and mistyped Mermaid diagrams with starter fixes", () => {
  const empty = analyzeMarkdown("```mermaid\n```");
  const emptyIssue = find(empty, "empty-mermaid");
  assert.ok(emptyIssue);
  assert.match(
    applyDiagnosticFix("```mermaid\n```", emptyIssue).content,
    /graph TD/,
  );

  const mistyped = "```mermaid\nA --> B\n```";
  const mistypedIssue = find(analyzeMarkdown(mistyped), "mermaid-diagram-type");
  assert.ok(mistypedIssue);
  const fixed = applyDiagnosticFix(mistyped, mistypedIssue).content;
  assert.equal(fixed, "```mermaid\ngraph TD\n  A --> B\n```");
});

test("reports unclosed links and images and adds the closing parenthesis", () => {
  const source = "See [Scripta](https://example.com\nand ![Photo](cat.png";
  const diagnostics = analyzeMarkdown(source);
  const linkIssue = find(diagnostics, "unclosed-link");
  const imageIssue = find(diagnostics, "unclosed-image");
  assert.ok(linkIssue);
  assert.ok(imageIssue);
  assert.equal(
    applyDiagnosticFix("Read [docs](https://example.com", linkIssue).content,
    "Read [docs](https://example.com)",
  );
  assert.equal(
    applyDiagnosticFix("![Alt](cat.png", imageIssue).content,
    "![Alt](cat.png)",
  );
});

test("offers safe corrections for empty or unsafe links and empty image alt", () => {
  const source = "[Empty]() and [Bad](javascript:alert(1)) and ![](cat.png)";
  const diagnostics = analyzeMarkdown(source);
  const emptyLink = find(diagnostics, "empty-link-target");
  const unsafe = find(diagnostics, "unsafe-link-target");
  const emptyAlt = find(diagnostics, "empty-image-alt");
  assert.ok(emptyLink);
  assert.ok(unsafe);
  assert.ok(emptyAlt);

  assert.equal(
    applyDiagnosticFix(source, emptyLink).content,
    "Empty and [Bad](javascript:alert(1)) and ![](cat.png)",
  );
  const withoutUnsafe = applyDiagnosticFix(source, unsafe).content;
  assert.equal(withoutUnsafe, "[Empty]() and Bad and ![](cat.png)");
  const altSource = "![](cat.png)";
  const altFix = find(analyzeMarkdown(altSource), "empty-image-alt");
  assert.ok(emptyAlt);
  assert.equal(
    applyDiagnosticFix(altSource, altFix).content,
    "![image](cat.png)",
  );
});

test("reports unbalanced bold and highlight markers outside code", () => {
  const source = "This is **bold and ==marked\n`**not bold** ==not highlight==`\n==ok==";
  const diagnostics = analyzeMarkdown(source);
  const bold = find(diagnostics, "unclosed-bold");
  const highlight = find(diagnostics, "unclosed-highlight");
  assert.ok(bold);
  assert.ok(highlight);
  assert.equal(bold.line, 1);
  assert.equal(highlight.line, 1);
  assert.equal(
    applyDiagnosticFix("This is **bold", bold).content,
    "This is **bold**",
  );
  assert.equal(
    applyDiagnosticFix("This is ==marked", highlight).content,
    "This is ==marked==",
  );
});

test("reports unclosed inline code and HTML comments", () => {
  const code = analyzeMarkdown("Use `npm test to run");
  const codeIssue = find(code, "unclosed-inline-code");
  assert.ok(codeIssue);
  assert.equal(
    applyDiagnosticFix("Use `npm test to run", codeIssue).content,
    "Use `npm test to run`",
  );

  const comment = "Draft\n\n<!-- note";
  const commentIssue = find(analyzeMarkdown(comment), "unclosed-comment");
  assert.ok(commentIssue);
  assert.equal(
    applyDiagnosticFix(comment, commentIssue).content,
    "Draft\n\n<!-- note\n-->",
  );
});

test("suggests a valid callout type and matches table divider columns", () => {
  const callout = "> [!WARN]\n> Check this";
  const calloutIssue = find(analyzeMarkdown(callout), "unknown-callout");
  assert.ok(calloutIssue);
  assert.equal(
    applyDiagnosticFix(callout, calloutIssue).content,
    "> [!WARNING]\n> Check this",
  );

  const table = "| A | B | C |\n| --- | --- |";
  const tableIssue = find(analyzeMarkdown(table), "table-columns");
  assert.ok(tableIssue);
  assert.equal(
    applyDiagnosticFix(table, tableIssue).content,
    "| A | B | C |\n| --- | --- | --- |",
  );
});

test("ignores Markdown-like syntax inside fenced code blocks", () => {
  const source = "```markdown\n#NoSpace\n**unclosed\n```";
  assert.deepEqual(analyzeMarkdown(source), []);
});
