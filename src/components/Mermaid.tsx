import { useEffect, useRef, useState } from 'react';
import type { Mermaid as MermaidApi } from 'mermaid';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import site from '@site';

let loader: Promise<MermaidApi> | null = null;
let counter = 0;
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
        theme: 'base',
        fontFamily: site.fonts.body,
        themeVariables: {
          darkMode: true,
          background: 'transparent',
          fontFamily: site.fonts.body,
          fontSize: '14px',
          primaryColor: c.surface,
          primaryTextColor: c.fg,
          primaryBorderColor: c.accent,
          secondaryColor: c.keySoft,
          tertiaryColor: c.accentSoft,
          lineColor: c.muted,
          textColor: c.fg,
          mainBkg: c.surface,
          nodeBorder: c.accent,
          clusterBkg: c.accentSoft,
          clusterBorder: c.line,
          edgeLabelBackground: c.bg,
          titleColor: c.fg
        },
        flowchart: { htmlLabels: true, curve: 'basis', padding: 12, nodeSpacing: 34, rankSpacing: 42 }
      });
      return mermaid;
    });
  }
  return loader;
}

/** Renders a mermaid flowchart once it scrolls near the viewport. */
export default function Mermaid({ code }: { code: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        getMermaid()
          .then((m) => m.render(`mmd-${++counter}`, code))
          .then(({ svg }) => {
            if (!cancelled) {
              setSvg(svg);
              scheduleRefresh();
            }
          })
          .catch(() => {
            if (!cancelled) setFailed(true);
          });
      },
      { rootMargin: '600px 0px' }
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [code]);

  return (
    <div className="flow" ref={ref}>
      {svg ? (
        <div className="flow-svg" dangerouslySetInnerHTML={{ __html: svg }} />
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
