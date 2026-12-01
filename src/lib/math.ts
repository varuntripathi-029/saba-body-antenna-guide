import katex from 'katex';
import 'katex/dist/katex.min.css';

const cache = new Map<string, string>();

const decode = (s: string) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');

/**
 * Turn \( … \) (inline) and \[ … \] (display) TeX in content HTML into KaTeX markup,
 * so formulas read like the textbook: stacked fractions, root bars, real sub/superscripts.
 */
export function renderMath(html: string): string {
  if (!html.includes('\\(') && !html.includes('\\[')) return html;
  const hit = cache.get(html);
  if (hit) return hit;
  const out = html.replace(/\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g, (_, disp: string | undefined, inl: string | undefined) => {
    const tex = decode((disp ?? inl ?? '').trim());
    try {
      const m = katex.renderToString(tex, { displayMode: !!disp, throwOnError: true, strict: false, output: 'html' });
      return disp ? `<span class="math-block">${m}</span>` : `<span class="math">${m}</span>`;
    } catch {
      return `<code>${tex}</code>`;
    }
  });
  cache.set(html, out);
  return out;
}
