import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import {
  isAllowedImageDataUrl,
  isAllowedImageUrl,
  sanitizeInlineStyle,
  scriptaSanitizeSchema,
  scriptaUrlTransform,
} from "../lib/markdown-html.js";
import {
  preprocessSizedImages,
  rehypeScriptaBlocks,
  rehypeStyleSanitizer,
} from "../lib/markdown-plugins.js";
import { computeInlineChanges } from "../lib/inline-changes.js";

function render(markdown, { annotations = [] } = {}) {
  return renderToStaticMarkup(
    React.createElement(ReactMarkdown, {
      remarkPlugins: [remarkGfm],
      rehypePlugins: [
        [rehypeRaw],
        [rehypeSanitize, scriptaSanitizeSchema],
        [rehypeStyleSanitizer],
        [rehypeScriptaBlocks, { annotations }],
      ],
      urlTransform: scriptaUrlTransform,
    }, preprocessSizedImages(markdown)),
  );
}

test("keeps safe style declarations and strips unsafe CSS", () => {
  assert.equal(
    sanitizeInlineStyle("width: 320px; text-align: center; color: #b91c1c"),
    "width: 320px; text-align: center; color: #b91c1c",
  );
  assert.equal(sanitizeInlineStyle("background: url(https://evil.test/x.png)"), "");
  assert.equal(sanitizeInlineStyle("position: fixed; z-index: 99; width: 10px"), "width: 10px");
  assert.equal(sanitizeInlineStyle("width: expression(alert(1))"), "");
  assert.equal(sanitizeInlineStyle('font-family: "Georgia", serif'), 'font-family: "Georgia", serif');
  assert.equal(sanitizeInlineStyle("display: none; color: red"), "color: red");
  assert.equal(sanitizeInlineStyle("color: red; behavior: url(x)"), "color: red");
});

test("allows limited HTML for layout, alignment, tables and sized images", () => {
  const html = render(
    [
      '<div align="center" style="text-align: center; width: 500px">Centered <mark>note</mark></div>',
      "",
      '<table><tr><th colspan="2" align="center">Head</th></tr><tr><td style="text-align: right">1</td><td>2</td></tr></table>',
      "",
      '<img src="https://example.com/a.png" alt="A" width="240" height="120" align="center" style="display: block; margin-left: auto" />',
    ].join("\n"),
  );

  assert.match(html, /<div align="center" style="text-align:\s*center;\s*width:\s*500px">/);
  assert.match(html, /<mark>note<\/mark>/);
  assert.match(html, /<th colSpan="2" style="text-align:\s*center">Head<\/th>/);
  assert.match(html, /<td style="text-align:\s*right">1<\/td>/);
  assert.match(html, /<img src="https:\/\/example.com\/a.png" alt="A" width="240" height="120" align="center" style="display:\s*block;\s*margin-left:\s*auto"/);
});

test("strips scripts, event handlers, iframes and unsafe URLs", () => {
  const html = render(
    [
      "<script>alert('x')</script>",
      "",
      '<img src="x" onerror="alert(1)" />',
      "",
      '<a href="javascript:alert(1)">bad</a>',
      "",
      '<iframe src="https://example.com"></iframe>',
      "",
      '<div style="background: url(javascript:alert(1)); color: red" onclick="steal()">Safe text</div>',
    ].join("\n"),
  );

  assert.doesNotMatch(html, /<script/i);
  assert.doesNotMatch(html, /onerror/i);
  assert.doesNotMatch(html, /javascript:/i);
  assert.doesNotMatch(html, /<iframe/i);
  assert.doesNotMatch(html, /onclick/i);
  assert.match(html, /<div style="color:\s*red">Safe text<\/div>/);
});

test("renders local data-URL images and blocks unsafe data URLs", () => {
  const png = "data:image/png;base64,iVBORw0KGgo=";
  const html = render(`![Local](${png})`);
  assert.match(html, /<img src="data:image\/png;base64,iVBORw0KGgo=" alt="Local"\/>/);
  assert.equal(isAllowedImageDataUrl(png), true);
  assert.equal(isAllowedImageDataUrl("data:text/html,<script>"), false);
  assert.equal(isAllowedImageUrl("https://example.com/a.png"), true);
  assert.equal(isAllowedImageUrl("javascript:alert(1)"), false);
  assert.equal(scriptaUrlTransform("javascript:alert(1)"), "");
});

test("renders sized Markdown image syntax with width and height attributes", () => {
  const html = render("![Chart](chart.png =300x180)");
  assert.match(html, /<img src="chart.png" alt="Chart" width="300" height="180"\/>/);
  const widthOnly = render("![Chart](chart.png =300x)");
  assert.match(widthOnly, /width="300"/);
  assert.doesNotMatch(widthOnly, /height=/);
  const remote = render("![Remote](https://example.com/photo.jpg =360x180)");
  assert.match(remote, /<img src="https:\/\/example.com\/photo.jpg" alt="Remote" width="360" height="180"\/>/);
  const code = render("```\n![Chart](chart.png =300x180)\n```");
  assert.doesNotMatch(code, /<img/);
  assert.match(code, /!\[Chart\]\(chart\.png =300x180\)/);
});

test("tags rendered blocks with inline change annotations", () => {
  const content = "# Title\n\nFirst paragraph.\n\nSecond paragraph.";
  const annotations = computeInlineChanges(content, []);
  const html = render(content, { annotations });
  assert.match(html, /data-scripta-change="0"/);
  assert.match(html, /data-scripta-change="1"/);
  assert.match(html, /data-scripta-change="2"/);
  assert.match(html, /data-scripta-status="original"|data-scripta-status="unsaved-added"/);
});
