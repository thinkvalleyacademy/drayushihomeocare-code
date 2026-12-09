/**
 * Safe Markdown for blog posts (LLD section 10): raw HTML is escaped, links and images are
 * restricted to safe schemes, external links get rel="noopener", images require alt text.
 */
import { Marked, type Tokens } from "marked";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const SAFE_LINK = /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i;
// Images must be self-hosted: the CSP allows img-src 'self' only.
const SAFE_IMG = /^\/(?!\/)/;

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{M}\p{N}\s-]/gu, "").trim().replace(/\s+/g, "-").slice(0, 60);

export type Heading = { id: string; text: string; depth: number };

export function renderMarkdown(md: string): { html: string; headings: Heading[]; words: number } {
  const headings: Heading[] = [];
  const used = new Set<string>();
  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      html: (t: Tokens.HTML | Tokens.Tag) => esc(t.text),
      heading(t: Tokens.Heading) {
        const text = this.parser.parseInline(t.tokens);
        const plain = t.text.replace(/[*_`~]/g, "");
        let id = slugify(plain) || `h-${headings.length + 1}`;
        while (used.has(id)) id += "-1";
        used.add(id);
        const depth = Math.min(Math.max(t.depth, 2), 4); // h1 is the post title
        if (depth <= 3) headings.push({ id, text: plain, depth });
        return `<h${depth} id="${esc(id)}">${text}</h${depth}>\n`;
      },
      link(t: Tokens.Link) {
        const text = this.parser.parseInline(t.tokens);
        if (!SAFE_LINK.test(t.href)) return text;
        const external = /^https?:\/\//i.test(t.href);
        return `<a href="${esc(t.href)}"${t.title ? ` title="${esc(t.title)}"` : ""}${external ? ' target="_blank" rel="noopener nofollow"' : ""}>${text}</a>`;
      },
      image(t: Tokens.Image) {
        if (!SAFE_IMG.test(t.href) || !t.text.trim()) return "";
        return `<img src="${esc(t.href)}" alt="${esc(t.text)}" loading="lazy" decoding="async" />`;
      },
    },
  });
  const html = marked.parse(md, { async: false }) as string;
  const words = md.replace(/[#*_>`\-[\]()!]/g, " ").split(/\s+/).filter(Boolean).length;
  return { html, headings, words };
}

/** Minutes to read: about 200 words per minute, at least 1. */
export const readingMinutes = (words: number) => Math.max(1, Math.round(words / 200));
