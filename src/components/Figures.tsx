import { useEffect, useRef, useState } from 'react';
import FlowViewer from './FlowViewer';
import type { Figure } from '../types';

const url = (src: string) => `${import.meta.env.BASE_URL}${src}`;

/* Native loading="lazy" never fired for most slides here (they sit inside scroll-reveal wrappers),
 * leaving blank white frames. So we load them ourselves: immediately when near the viewport, and
 * otherwise through a slow background queue so every image is fetched even if the observer never fires. */
const queue: (() => void)[] = [];
let pumping = false;
function pump() {
  if (pumping) return;
  pumping = true;
  const next = () => {
    const job = queue.shift();
    if (!job) { pumping = false; return; }
    job();
    setTimeout(next, 150);
  };
  next();
}
let pageReady = document.readyState === 'complete';
if (!pageReady) window.addEventListener('load', () => { pageReady = true; setTimeout(pump, 1200); }, { once: true });

function SlideImg({ f }: { f: Figure }) {
  const ref = useRef<HTMLImageElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [state, setState] = useState<'wait' | 'ok' | 'err'>('wait');
  const tries = useRef(0);

  useEffect(() => {
    let done = false;
    const start = () => { if (!done) { done = true; setSrc(url(f.src)); } };
    queue.push(start);
    if (pageReady) setTimeout(pump, 1200);
    const el = ref.current;
    let io: IntersectionObserver | undefined;
    if (el && 'IntersectionObserver' in window) {
      io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && start(), { rootMargin: '1200px 0px' });
      io.observe(el);
    }
    return () => { done = true; io?.disconnect(); const i = queue.indexOf(start); if (i >= 0) queue.splice(i, 1); };
  }, [f.src]);

  const onError = () => {
    if (tries.current < 2) {
      tries.current += 1;
      setTimeout(() => setSrc(`${url(f.src)}?r=${tries.current}`), 800 * tries.current);
    } else setState('err');
  };

  return (
    <span className={`fig-img is-${state}`} style={{ aspectRatio: `${f.w} / ${f.h}` }}>
      <img ref={ref} src={src ?? undefined} width={f.w} height={f.h} alt={f.caption} onLoad={() => setState('ok')} onError={onError} />
      {state !== 'ok' && <span className="fig-wait">{state === 'err' ? 'Image failed to load. Tap to open it.' : 'Loading slide…'}</span>}
    </span>
  );
}

/** Slide figures from the course PDFs. Click any one to open it in the zoom viewer. */
export default function Figures({ items }: { items: Figure[] }) {
  const [open, setOpen] = useState<Figure | null>(null);
  return (
    <div className={`figs${items.length > 1 ? ' is-grid' : ''}`}>
      {items.map((f) => (
        <figure key={f.src} className="fig">
          <button type="button" className="fig-open" onClick={() => setOpen(f)} aria-label={`Enlarge slide: ${f.caption}`}>
            <SlideImg f={f} />
            <span className="fig-zoom" aria-hidden="true">⤢</span>
          </button>
          <figcaption>
            <span className="fig-cap">{f.caption}</span>
            <span className="fig-src">{f.source}</span>
          </figcaption>
        </figure>
      ))}
      <FlowViewer
        content={open ? { kind: 'img', src: url(open.src), w: open.w, h: open.h } : null}
        title={open ? `${open.caption} (${open.source})` : ''}
        onClose={() => setOpen(null)}
      />
    </div>
  );
}
