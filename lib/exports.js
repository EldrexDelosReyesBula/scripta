function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

export function safeFilename(title) {
  return (title || "scripta-document")
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, "-")
    .replace(/\s+/g, "-")
    .slice(0, 80) || "scripta-document";
}

export function createMarkdownExport(title, content) {
  const documentTitle = title?.trim() || "Scripta document";
  const firstLine = content.split(/\r?\n/).find((line) => line.trim());
  const existingHeading = firstLine?.match(/^#\s+(.+?)\s*#*\s*$/);
  if (
    existingHeading &&
    existingHeading[1].trim().toLocaleLowerCase() === documentTitle.toLocaleLowerCase()
  ) {
    return content;
  }
  return `# ${documentTitle}\n\n${content}`;
}

export function markdownBodyWithoutDuplicateTitle(title, content) {
  const documentTitle = title?.trim();
  if (!documentTitle) return content;

  const lines = content.split(/\r?\n/);
  const headingIndex = lines.findIndex((line) => line.trim());
  const heading = lines[headingIndex]?.match(/^#\s+(.+?)\s*#*\s*$/);
  if (
    !heading ||
    heading[1].trim().toLowerCase() !== documentTitle.toLowerCase()
  ) {
    return content;
  }

  lines.splice(headingIndex, 1);
  if (lines[headingIndex] === "") lines.splice(headingIndex, 1);
  return lines.join("\n");
}

export function createHtmlExport(title, bodyHtml) {
  const safeTitle = escapeHtml(title || "Scripta document");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="Scripta">
<title>${safeTitle}</title>
<style>
body{max-width:760px;margin:48px auto;padding:0 24px;color:#29344a;font:17px/1.8 Georgia,serif}
h1,h2,h3{line-height:1.3;margin:1.6em 0 .55em}
a{color:#2b5fb6;text-underline-offset:3px}
img{max-width:100%;height:auto}
table{border-collapse:collapse;display:block;max-width:100%;overflow-x:auto}
td,th{border:1px solid #ccd8eb;padding:8px 12px;text-align:left}
th{background:#f1f5fc}
pre{overflow:auto;background:#f1f5fc;padding:14px;border-radius:6px}
blockquote{border-left:3px solid #2f6fd8;padding-left:16px;color:#66748d;margin-left:0}
code{font-family:ui-monospace,Consolas,monospace}
math{font-family:"Cambria Math",serif}
math[display="block"]{display:block;text-align:center;margin:1em 0}
@media print{body{margin:0 auto;padding:0}}
</style>
</head>
<body>
<main>${bodyHtml}</main>
</body>
</html>`;
}

export function createWordExport(title, bodyHtml) {
  const safeTitle = escapeHtml(title || "Scripta document");
  return `<!doctype html>
<html lang="en" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
<head>
<meta charset="utf-8">
<meta name="ProgId" content="Word.Document">
<meta name="Generator" content="Scripta">
<title>${safeTitle}</title>
<style>
@page{size:8.5in 11in;margin:1in}
body{color:#29344a;font:12pt/1.6 Georgia,serif}
h1,h2,h3{font-family:Georgia,serif;line-height:1.25}
table{border-collapse:collapse}
td,th{border:1px solid #9aa8bb;padding:6pt 8pt}
pre,code{font-family:Consolas,monospace}
blockquote{border-left:2pt solid #2f6fd8;padding-left:12pt;color:#53627b}
img{max-width:100%;height:auto}
math{font-family:"Cambria Math",serif}
math[display="block"]{display:block;text-align:center;margin:1em 0}
</style>
<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->
</head>
<body>
<main>${bodyHtml}</main>
</body>
</html>`;
}
