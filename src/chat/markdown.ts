/**
 * First-party, dependency-free Markdown → HTML renderer for vd3 (`VdMarkdown`
 * and chat text parts).
 *
 * Security posture: raw HTML in the source is ALWAYS escaped first — only tags
 * emitted by this renderer exist in the output, so the result is safe for
 * `v-html` with untrusted (assistant-generated) content. Links are restricted
 * to http/https/mailto after decoding; dangerous schemes, control characters,
 * entity obfuscation, backslashes, and protocol-relative URLs are rejected.
 *
 * Code fences are highlighted through the package's own `highlightCode`
 * (`vd-tk-*` spans). Streaming-safe: partial input never throws; an unclosed
 * fence renders as a code block up to the current end.
 */

import { highlightCode } from "../highlight";

export interface RenderMarkdownOptions {
  /**
   * Treat a single newline as a line break (chat-friendly). Default `true`.
   * When `false`, paragraphs follow strict GFM (newline = space).
   */
  breaks?: boolean;
}

function escapeHtml(value: unknown): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const LINK_RE = /\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;

/** Reject obfuscated schemes and network-path references before escaping. */
function isSafeLinkDestination(href: string): boolean {
  let decoded = href;
  for (let i = 0; i < 2; i += 1) {
    try {
      decoded = decodeURIComponent(decoded);
    } catch {
      return false;
    }
  }
  if (
    /[\p{Cc}\p{Cf}\\]/u.test(decoded) ||
    /&(?:#(?:x[0-9a-f]+|[0-9]+);?|(?:colon|tab|newline);)/i.test(decoded) ||
    decoded.startsWith("//")
  ) {
    return false;
  }
  const scheme = decoded.match(/^([a-z][a-z0-9+.-]*):/i);
  if (scheme) return /^https?$|^mailto$/i.test(scheme[1]);
  return !decoded.split(/[/?#]/, 1)[0].includes(":");
}

function formatLinksAndEscape(text: string): string {
  const segments: Array<
    { type: "t"; v: string } | { type: "a"; label: string; href: string }
  > = [];
  const re = new RegExp(LINK_RE.source, "g");
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last)
      segments.push({ type: "t", v: text.slice(last, m.index) });
    segments.push({ type: "a", label: m[1], href: m[2] });
    last = m.index + m[0].length;
  }
  if (last < text.length) segments.push({ type: "t", v: text.slice(last) });

  let out = "";
  for (const seg of segments) {
    if (seg.type === "a" && isSafeLinkDestination(seg.href)) {
      out +=
        '<a href="' +
        escapeHtml(seg.href) +
        '" rel="noopener noreferrer" target="_blank">' +
        formatInlineText(seg.label) +
        "</a>";
    } else if (seg.type === "a") {
      out += formatInlineText(seg.label);
    } else {
      out += escapeHtml(seg.v);
    }
  }
  return out;
}

/** Map an inline regex over text: matched runs via `render`, gaps via `plain`. */
function mapInline(
  text: string,
  re: RegExp,
  render: (m: RegExpExecArray) => string,
  plain: (s: string) => string,
): string {
  // Fresh instance per pass: render/plain may recurse into formatInlineText,
  // which would otherwise clobber a shared /g regex's lastIndex mid-loop.
  const local = new RegExp(re.source, re.flags);
  let html = "";
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = local.exec(text)) !== null) {
    if (m[0].length === 0) {
      local.lastIndex += 1;
      continue;
    }
    if (m.index > last) html += plain(text.slice(last, m.index));
    html += render(m);
    last = m.index + m[0].length;
  }
  if (last < text.length) html += plain(text.slice(last));
  return html;
}

const BOLD_RE = /\*\*([\s\S]+?)\*\*/g;
const STRIKE_RE = /~~([\s\S]+?)~~/g;
// italic: *text* anywhere, or _text_ not inside a word
const ITALIC_RE = /(^|[^*\w])\*([^*\n]+)\*(?!\w)|(^|\b)_([^_\n]+)_(?!\w)/g;

/**
 * Bold → strikethrough → italic on a run with no backtick code (code is split
 * out first). Bold runs also get links formatted, so `**[label](url)**` works;
 * later passes keep already-emitted tags intact.
 */
function formatInlineNoCode(text: string): string {
  const bolded = mapInline(
    text,
    BOLD_RE,
    (m) => "<strong>" + formatLinksAndEscape(m[1]) + "</strong>",
    formatLinksAndEscape,
  );
  const struck = mapInline(
    bolded,
    STRIKE_RE,
    (m) => "<s>" + m[1] + "</s>",
    (s) => s,
  );
  return mapInline(
    struck,
    ITALIC_RE,
    (m) =>
      m[2] !== undefined
        ? m[1] + "<em>" + m[2] + "</em>"
        : m[3] + "<em>" + m[4] + "</em>",
    (s) => s,
  );
}

/** `code`, then links / bold / strike / italic on the remaining runs. */
function formatInlineText(text: string): string {
  const parts: Array<{ t: "text"; v: string } | { t: "code"; v: string }> = [];
  const re = /`([^`]+)`/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push({ t: "text", v: text.slice(last, m.index) });
    parts.push({ t: "code", v: m[1] });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ t: "text", v: text.slice(last) });

  let out = "";
  for (const part of parts) {
    if (part.t === "code") out += "<code>" + escapeHtml(part.v) + "</code>";
    else out += formatInlineNoCode(part.v);
  }
  return out;
}

// ── Tables ────────────────────────────────────────────────────────────────

function isTableRow(line: string): boolean {
  const t = line.trim();
  return t.startsWith("|") && t.endsWith("|") && t.length > 1;
}

function splitTableRow(line: string): string[] {
  let t = line.trim();
  if (t.startsWith("|")) t = t.slice(1);
  if (t.endsWith("|")) t = t.slice(0, -1);
  return t.split("|").map((c) => c.trim());
}

function isTableSeparatorRow(line: string): boolean {
  const cells = splitTableRow(line);
  if (cells.length < 2) return false;
  return cells.every((c) => /^:?-{3,}:?$/.test(c));
}

function parseTable(
  lines: string[],
  start: number,
): { html: string; next: number } {
  const rows: string[] = [];
  let i = start;
  while (i < lines.length && isTableRow(lines[i])) {
    rows.push(lines[i]);
    i += 1;
  }
  if (rows.length < 2) return { html: "", next: start };
  const sepIdx = rows.findIndex((r, idx) => idx > 0 && isTableSeparatorRow(r));
  if (sepIdx < 1) return { html: "", next: start };

  const headerCells = splitTableRow(rows[0]);
  let h =
    '<div class="vd-table-responsive"><table class="vd-table vd-markdown-table"><thead><tr>';
  for (const cell of headerCells)
    h += "<th>" + formatInlineText(cell) + "</th>";
  h += "</tr></thead><tbody>";
  for (const row of rows.slice(sepIdx + 1)) {
    h += "<tr>";
    for (const cell of splitTableRow(row))
      h += "<td>" + formatInlineText(cell) + "</td>";
    h += "</tr>";
  }
  h += "</tbody></table></div>";
  return { html: h, next: i };
}

// ── Lists (indent-aware, 2 spaces per level) ──────────────────────────────

interface ListItem {
  indent: number;
  ordered: boolean;
  text: string;
}

/**
 * Indent-stack list parser: items are collected first, then rendered with one
 * `<ul>`/`<ol>` per indent level (2 spaces per level, tabs = 2 spaces).
 */
function parseList(
  lines: string[],
  start: number,
): { html: string; next: number } {
  const items: ListItem[] = [];
  let i = start;
  while (i < lines.length) {
    const m = lines[i].match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
    if (!m) break;
    items.push({
      indent: m[1].replace(/\t/g, "  ").length,
      ordered: /\d/.test(m[2][0]),
      text: m[3],
    });
    i += 1;
  }
  if (items.length === 0) return { html: "", next: start };

  const base = items[0].indent;
  // One stack entry per open list level; liOpen tracks that level's current <li>.
  const stack: Array<{ ordered: boolean; liOpen: boolean }> = [];
  const tagOf = (l: { ordered: boolean }): string => (l.ordered ? "ol" : "ul");
  let html = "";
  const closeLevel = (): void => {
    const l = stack.pop()!;
    if (l.liOpen) html += "</li>";
    html += `</${tagOf(l)}>`;
  };
  for (const item of items) {
    const level = Math.max(0, Math.floor((item.indent - base) / 2));
    while (stack.length > level + 1) closeLevel();
    if (stack.length === level + 1) {
      const top = stack[stack.length - 1];
      if (top.ordered !== item.ordered) {
        closeLevel();
        stack.push({ ordered: item.ordered, liOpen: false });
        html += `<${tagOf(item)}>`;
      } else if (top.liOpen) {
        html += "</li>";
        top.liOpen = false;
      }
    }
    // Open lists down to the item's level (a nested list lives inside the
    // parent <li>, which stays open until the nested list closes).
    while (stack.length < level + 1) {
      stack.push({ ordered: item.ordered, liOpen: false });
      html += `<${tagOf(item)}>`;
    }
    html += "<li>" + formatInlineText(item.text);
    stack[stack.length - 1].liOpen = true;
  }
  while (stack.length > 0) closeLevel();
  return { html, next: i };
}

// ── Block parsing ─────────────────────────────────────────────────────────

function flushParagraph(acc: string[], out: string[], breaks: boolean): void {
  if (acc.length === 0) return;
  const text = acc.join(breaks ? "\n" : " ").trim();
  if (text) {
    const body = breaks
      ? formatInlineText(text).replace(/\n/g, "<br>")
      : formatInlineText(text);
    out.push("<p>" + body + "</p>");
  }
  acc.length = 0;
}

function parseBlockLines(lines: string[], breaks: boolean): string {
  const out: string[] = [];
  const para: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph(para, out, breaks);
      i += 1;
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      flushParagraph(para, out, breaks);
      const tag = "h" + heading[1].length;
      out.push(
        "<" + tag + ">" + formatInlineText(heading[2]) + "</" + tag + ">",
      );
      i += 1;
      continue;
    }

    if (/^(---|\*\*\*|___)\s*$/.test(trimmed)) {
      flushParagraph(para, out, breaks);
      out.push("<hr>");
      i += 1;
      continue;
    }

    if (trimmed.startsWith(">")) {
      flushParagraph(para, out, breaks);
      const quote: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quote.push(lines[i].trim().slice(1).trim());
        i += 1;
      }
      out.push(
        "<blockquote>" + parseBlockLines(quote, breaks) + "</blockquote>",
      );
      continue;
    }

    if (isTableRow(trimmed)) {
      const { html, next } = parseTable(lines, i);
      if (next > i) {
        flushParagraph(para, out, breaks);
        out.push(html);
        i = next;
        continue;
      }
    }

    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const { html, next } = parseList(lines, i);
      if (next > i) {
        flushParagraph(para, out, breaks);
        out.push(html);
        i = next;
        continue;
      }
    }

    para.push(trimmed);
    i += 1;
  }

  flushParagraph(para, out, breaks);
  return out.join("\n");
}

/** Map common fence languages onto the first-party highlighter's keys. */
const FENCE_LANG_ALIASES: Record<string, string> = {
  ts: "js",
  typescript: "js",
  tsx: "js",
  jsx: "js",
  mjs: "js",
  cjs: "js",
  sh: "shell",
  bash: "shell",
  zsh: "shell",
  console: "shell",
};

function renderFence(lang: string, code: string): string {
  const safeLang = lang.replace(/[^a-z0-9+#-]/gi, "");
  const highlightLang = FENCE_LANG_ALIASES[safeLang] ?? safeLang;
  const highlighted = highlightLang
    ? highlightCode(code, highlightLang)
    : escapeHtml(code);
  const cls = safeLang ? ` class="language-${escapeHtml(safeLang)}"` : "";
  return `<pre class="vd-markdown-pre"><code${cls}>${highlighted}</code></pre>`;
}

function splitFences(md: string, breaks: boolean): string {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const chunks: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trimStart().startsWith("```")) {
      const lang = line.trimStart().slice(3).trim().toLowerCase();
      i += 1;
      const body: string[] = [];
      while (i < lines.length && !lines[i].trimStart().startsWith("```")) {
        body.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1; // consume closing fence (unclosed = stream end)
      chunks.push(renderFence(lang, body.join("\n")));
      continue;
    }
    const start = i;
    while (i < lines.length && !lines[i].trimStart().startsWith("```")) i += 1;
    if (i > start) chunks.push(parseBlockLines(lines.slice(start, i), breaks));
  }
  return chunks.join("\n");
}

/**
 * Convert a Markdown string to an HTML fragment (no wrapper element).
 * Safe for `v-html`: source HTML is escaped; only renderer tags are emitted.
 */
export function renderMarkdown(
  source: unknown,
  options: RenderMarkdownOptions = {},
): string {
  const breaks = options.breaks ?? true;
  const text = String(source ?? "");
  if (!text.trim()) return "";
  return splitFences(text, breaks);
}
