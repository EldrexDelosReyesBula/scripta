const SIGNAL_PATTERNS = [
  ["heading", /^[ \t]{0,3}#{1,6}[ \t]+\S/m],
  ["emphasis", /(?:^|[\s(])(?:\*\*|__)[^*_\n]+(?:\*\*|__)/m],
  ["italic", /(?:^|[\s(])[*_][^*_\s][^*_\n]*[*_](?=$|[\s).,!?:;])/m],
  ["list", /^[ \t]{0,3}(?:[-*+]|\d+[.)])[ \t]+\S/m],
  ["task", /^[ \t]{0,3}[-*+][ \t]+\[[ xX]\][ \t]+\S/m],
  ["quote", /^[ \t]{0,3}>[ \t]?\S/m],
  ["fence", /^[ \t]{0,3}(?:`{3,}|~{3,})/m],
  ["inlineCode", /`[^`\n]+`/],
  ["link", /!?\[[^\]\n]+\]\([^)\n]+\)/],
  ["table", /^[ \t]*\|?[ \t]*:?-{3,}:?[ \t]*\|/m],
  ["math", /\$\$[\s\S]+?\$\$|\$(?!\s)[^$\n]*?[^\s$]\$(?!\d)/],
  ["html", /<\/?[a-z][a-z0-9-]*(?:\s[^<>]*)?\/?>/i],
  ["highlight", /==[^=\n]+==/],
  ["strike", /~~[^~\n]+~~/],
  ["rule", /^[ \t]{0,3}(?:(?:-[ \t]*){3,}|(?:\*[ \t]*){3,}|(?:_[ \t]*){3,})$/m],
];

// Spot common Markdown markers so plain prose keeps a simpler writing surface
// and preview controls only appear when the document actually uses markup.
export function detectMarkdownUsage(content) {
  const source = String(content ?? "");
  const signals = [];
  for (const [name, pattern] of SIGNAL_PATTERNS) {
    if (pattern.test(source)) signals.push(name);
  }
  return {
    isMarkdown: signals.length > 0,
    signals,
    hasRichMarkup: signals.some((name) =>
      ["heading", "emphasis", "list", "link", "fence", "table", "math", "html", "highlight", "task"].includes(name),
    ),
  };
}

export function isPlainWriting(content) {
  return !detectMarkdownUsage(content).isMarkdown;
}
