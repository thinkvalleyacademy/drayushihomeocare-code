import { describe, expect, it } from "vitest";
import { readingMinutes, renderMarkdown, slugify } from "../../src/lib/markdown";

describe("safe markdown", () => {
  it("escapes raw HTML and script tags", () => {
    const { html } = renderMarkdown('Hello <script>alert(1)</script>\n\n<img src=x onerror="alert(1)">');
    expect(html).not.toMatch(/<script|<img src=x|onerror="/);
    expect(html).toContain("&lt;script&gt;");
  });
  it("drops unsafe link schemes but keeps the text", () => {
    const { html } = renderMarkdown("[click](javascript:alert(1)) and [data](data:text/html,x)");
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("data:");
    expect(html).toContain("click");
  });
  it("marks external links noopener and keeps internal links plain", () => {
    const { html } = renderMarkdown("[book](/en/book) [ministry](https://www.ayush.gov.in)");
    expect(html).toContain('<a href="/en/book">book</a>');
    expect(html).toContain('href="https://www.ayush.gov.in" target="_blank" rel="noopener nofollow"');
  });
  it("only allows self-hosted images with alt text", () => {
    expect(renderMarkdown("![Clinic](/blog/a.webp)").html).toContain('<img src="/blog/a.webp" alt="Clinic" loading="lazy"');
    expect(renderMarkdown("![](/blog/a.webp)").html).not.toContain("<img");
    expect(renderMarkdown("![x](https://evil.example/a.png)").html).not.toContain("<img");
  });
  it("builds heading ids and a table of contents, demoting h1", () => {
    const { html, headings } = renderMarkdown("# Title\n\n## Before the call\n\n### Notes\n\n## Before the call");
    expect(html).toContain('<h2 id="title">');
    expect(headings.map((h) => h.id)).toEqual(["title", "before-the-call", "notes", "before-the-call-1"]);
  });
  it("keeps Devanagari vowel signs in heading ids", () => {
    expect(slugify("कॉल से पहले")).toBe("कॉल-से-पहले");
    expect(slugify("Café Notes")).toBe("cafe-notes");
  });
  it("estimates reading time", () => {
    expect(readingMinutes(50)).toBe(1);
    expect(readingMinutes(1000)).toBe(5);
  });
});
