import { useEffect, useRef, useState } from 'react';
import type { Mermaid as MermaidApi } from 'mermaid';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import site from '@site';
import FlowViewer from './FlowViewer';

let loader: Promise<MermaidApi> | null = null;
let counter = 0;
/** mermaid.render is not safe to run in parallel, so renders go through one chain. */
let chain: Promise<unknown> = Promise.resolve();
let pending = 0;
let refreshTimer: number | undefined;

/** Flowcharts change height after rendering; re-measure scroll-triggered reveals once things settle. */
function scheduleRefresh() {
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 250);
}

function getMermaid(): Promise<MermaidApi> {
  if (!loader) {
    loader = import('mermaid').then(({ default: mermaid }) => {
      const c = site.colors;
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        htmlLabels: false,
        theme: 'base',
        fontFamily: site.fonts.body,
        themeVariables: {
          darkMode: false,
          background: 'transparent',
          fontFamily: site.fonts.body,
          fontSize: '14px',
          primaryColor: c.surface,
          primaryTextColor: c.fg,
          primaryBorderColor: c.key,
          secondaryColor: c.keySoft,
          tertiaryColor: c.keySoft,
          lineColor: c.muted,
          textColor: c.fg,
          mainBkg: c.surface,
          nodeBorder: c.key,
          clusterBkg: c.keySoft,
          clusterBorder: c.line,
          edgeLabelBackground: c.surface,
          titleColor: c.fg
        },
        flowchart: { htmlLabels: false, curve: 'basis', padding: 12, nodeSpacing: 34, rankSpacing: 42 }
      });
      return mermaid;
    });
  }
  return loader;
}

/** A label that starts with "1. " (or "1) ") is parsed as a Markdown ordered list, and with htmlLabels:false
 *  mermaid then draws no text at all: tiny empty boxes. Swap the period for U+2024 (one-dot leader),
 *  which looks the same but isn't list syntax. */
const fixLabels = (code: string) => code.replace(/(["\[(|]|<br\s*\/?>)(\s*)(\d+)[.)]\s/g, '$1$2$3\u2024 ');

/** Renders a mermaid flowchart once it scrolls near the viewport. */
export default function Mermaid({ code, title }: { code: string; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    let started = false;
    const run = () => {
      if (started) return;
      started = true;
      io.disconnect();
      window.clearTimeout(fallback);
      chain = chain
        .then(() => getMermaid())
        .then((m) => m.render(`mmd-${++counter}`, fixLabels(code)))
        .then(({ svg }) => {
          if (!cancelled) {
            setSvg(svg);
            scheduleRefresh();
          }
        })
        .catch(() => {
          if (!cancelled) setFailed(true);
        });
    };
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && run(), { rootMargin: '900px 0px' });
    // Safety net: if the observer never fires (some mobile browsers inside reveal animations), render anyway, staggered.
    const fallback = window.setTimeout(run, 2500 + 400 * (pending++ % 30));
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      window.clearTimeout(fallback);
    };
  }, [code]);

  return (
    <div className="flow" ref={ref}>
      {svg ? (
        <>
          <button type="button" className="flow-open" onClick={() => setOpen(true)} aria-label={`Enlarge flowchart: ${title}`}>
            <span className="flow-hint" aria-hidden="true">⤢ Tap to enlarge</span>
            <div className="flow-svg" dangerouslySetInnerHTML={{ __html: svg }} />
          </button>
          <FlowViewer content={open ? { kind: 'svg', svg } : null} title={title} onClose={() => setOpen(false)} />
        </>
      ) : failed ? (
        <pre className="flow-fallback">{code}</pre>
      ) : (
        <div className="flow-loading" aria-label="Loading flowchart">
          <span />
          <span />
          <span />
        </div>
      )}
    </div>
  );
}
