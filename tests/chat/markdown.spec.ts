import { describe, expect, it } from "vitest";
import { renderMarkdown } from "../../src/chat/markdown";

describe("renderMarkdown security", () => {
  it("escapes raw HTML so no script element survives", () => {
    const html = renderMarkdown("<script>alert(1)</script>");
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("escapes img onerror payloads", () => {
    const html = renderMarkdown('<img src=x onerror="alert(1)">');
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;img");
  });

  it("neutralizes javascript: links but keeps the label as text", () => {
    const html = renderMarkdown("[click](javascript:alert(1))");
    expect(html).not.toContain("<a");
    expect(html).not.toContain("javascript:");
    expect(html).toContain("click");
  });

  it("rejects protocol-relative URLs", () => {
    const html = renderMarkdown("[x](//evil.example)");
    expect(html).not.toContain('href="//evil.example"');
  });

  it("rejects entity-obfuscated javascript schemes", () => {
    const html = renderMarkdown("[x](javascript&colon;alert(1))");
    expect(html).not.toContain("<a");
  });

  it("rejects backslash-obfuscated schemes", () => {
    const html = renderMarkdown("[x](java\\script:alert(1))");
    expect(html).not.toContain("<a");
  });

  it("keeps https links and adds rel/target", () => {
    const html = renderMarkdown("[docs](https://vd3.vanduo.dev)");
    expect(html).toContain('href="https://vd3.vanduo.dev"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('target="_blank"');
  });

  it("keeps mailto links", () => {
    const html = renderMarkdown("[mail](mailto:a@b.dev)");
    expect(html).toContain('href="mailto:a@b.dev"');
  });

  it("escapes quotes inside hrefs", () => {
    const html = renderMarkdown('[x](https://a.dev/"onmouseover="alert(1))');
    expect(html).not.toContain('"onmouseover="');
  });

  it("escapes code fence content", () => {
    const html = renderMarkdown("```html\n<b>bold</b>\n```");
    expect(html).not.toContain("<b>bold</b>");
    // escaped angle brackets survive (possibly split across highlight spans)
    expect(html).toContain("&lt;");
    expect(html).toContain("&gt;");
  });

  it("never throws on partial input (unclosed fence/markup)", () => {
    expect(() => renderMarkdown("```js\nconst a = 1;")).not.toThrow();
    expect(() => renderMarkdown("**unclosed")).not.toThrow();
    expect(() => renderMarkdown("[unclosed](https://a.dev")).not.toThrow();
    const partial = renderMarkdown("```js\nconst a = 1;");
    expect(partial).toContain("<pre");
    expect(partial).toContain("vd-tk-");
  });

  it("returns empty string for empty input", () => {
    expect(renderMarkdown("")).toBe("");
    expect(renderMarkdown("   ")).toBe("");
    expect(renderMarkdown(null)).toBe("");
  });
});

describe("renderMarkdown blocks", () => {
  it("renders ATX headings", () => {
    expect(renderMarkdown("# Title")).toContain("<h1>Title</h1>");
    expect(renderMarkdown("### Sub")).toContain("<h3>Sub</h3>");
  });

  it("renders paragraphs and single-newline breaks by default", () => {
    const html = renderMarkdown("line one\nline two");
    expect(html).toContain("<p>");
    expect(html).toContain("line one<br>line two");
  });

  it("joins newlines with a space when breaks=false", () => {
    const html = renderMarkdown("line one\nline two", { breaks: false });
    expect(html).not.toContain("<br>");
    expect(html).toContain("line one line two");
  });

  it("renders unordered and ordered lists", () => {
    expect(renderMarkdown("- a\n- b")).toBe("<ul><li>a</li><li>b</li></ul>");
    expect(renderMarkdown("1. a\n2. b")).toBe("<ol><li>a</li><li>b</li></ol>");
  });

  it("renders nested lists by indent", () => {
    const html = renderMarkdown("- a\n  - b\n- c");
    expect(html).toContain("<ul><li>a<ul><li>b</li></ul></li><li>c</li></ul>");
  });

  it("renders blockquotes and hr", () => {
    expect(renderMarkdown("> quoted")).toContain("<blockquote>");
    expect(renderMarkdown("---")).toContain("<hr>");
  });

  it("renders fenced code with highlighter spans for known languages", () => {
    const html = renderMarkdown("```js\nconst a = 1;\n```");
    expect(html).toContain("<pre");
    expect(html).toContain('class="language-js"');
    expect(html).toContain("vd-tk-");
  });

  it("maps ts fences onto the js highlighter", () => {
    const html = renderMarkdown("```ts\nconst a: number = 1;\n```");
    expect(html).toContain('class="language-ts"');
    expect(html).toContain("vd-tk-");
  });

  it("renders unknown-language fences as escaped plaintext", () => {
    const html = renderMarkdown("```python\nprint('<x>')\n```");
    expect(html).toContain("&lt;x&gt;");
    expect(html).not.toContain("vd-tk-");
  });

  it("renders GFM tables", () => {
    const html = renderMarkdown("| a | b |\n| --- | --- |\n| 1 | 2 |");
    expect(html).toContain("<table");
    expect(html).toContain("<th>a</th>");
    expect(html).toContain("<td>2</td>");
  });
});

describe("renderMarkdown inline", () => {
  it("renders bold, italic, strike, inline code", () => {
    expect(renderMarkdown("**b**")).toContain("<strong>b</strong>");
    expect(renderMarkdown("*i*")).toContain("<em>i</em>");
    expect(renderMarkdown("~~s~~")).toContain("<s>s</s>");
    expect(renderMarkdown("`c`")).toContain("<code>c</code>");
  });

  it("renders bold link labels", () => {
    const html = renderMarkdown("**[docs](https://a.dev)**");
    expect(html).toContain("<strong>");
    expect(html).toContain('href="https://a.dev"');
  });

  it("escapes inline code content", () => {
    expect(renderMarkdown("`<b>`")).toContain("<code>&lt;b&gt;</code>");
  });
});
