import { useEffect, useRef, useState } from 'react';
import FlowViewer from './FlowViewer';
import type { Figure } from '../types';

const url = (src: string) => `${import.meta.env.BASE_URL}${src}`;

/* Native loading="lazy" never fired for most slides here (they sit inside scroll-reveal wrappers),
 * leaving blank white frames. So we load them ourselves:
 *  - a slide near the viewport starts at once;
 *  - the rest trickle in through a background queue, 2 at a time, so a slow connection isn't flooded
 *    (flooding it stalled half the slides and the flowchart code);
 *  - a download that hangs is retried. */
type Job = { start: () => Promise<void>; started: boolean };
const queue: Job[] = [];
let active = 0;
let bgReady = false;
const SLOTS = 2;
function pump() {
  if (!bgReady) return;
  while (active < SLOTS) {
    const job = queue.shift();
    if (!job) return;
    if (job.started) continue;
    active += 1;
    job.start().finally(() => { active -= 1; pump(); });
  }
}
const armBg = () => setTimeout(() => { bgReady = true; pump(); }, 2500);
if (document.readyState === 'complete') armBg();
else window.addEventListener('load', armBg, { once: true });

function SlideImg({ f }: { f: Figure }) {
  const ref = useRef<HTMLImageElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [state, setState] = useState<'wait' | 'ok' | 'err'>('wait');
  const settle = useRef<(() => void) | null>(null);
  const tries = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  const load = (bust: number) => {
    window.clearTimeout(timer.current);
    setSrc(bust ? `${url(f.src)}?r=${bust}` : url(f.src));
    // if nothing arrives in 25 s, treat it as hung and retry
    timer.current = window.setTimeout(() => retry(), 25000);
  };
  const retry = () => {
    if (tries.current < 3) {
      tries.current += 1;
      load(tries.current);
    } else {
      setState('err');
      settle.current?.();
    }
  };

  useEffect(() => {
    let alive = true;
    const job: Job = {
      started: false,
      start: () => {
        job.started = true;
        return new Promise<void>((res) => {
          settle.current = res;
          if (alive) load(0);
          else res();
        });
      }
    };
    queue.push(job);
    pump();
    const el = ref.current;
    let io: IntersectionObserver | undefined;
    if (el && 'IntersectionObserver' in window) {
      io = new IntersectionObserver((es) => {
        if (es.some((e) => e.isIntersecting) && !job.started) {
          io?.disconnect();
          job.start(); // visible: skip the queue
        }
      }, { rootMargin: '800px 0px' });
      io.observe(el);
    }
    return () => {
      alive = false;
      io?.disconnect();
      window.clearTimeout(timer.current);
      settle.current?.();
      const i = queue.indexOf(job);
      if (i >= 0) queue.splice(i, 1);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f.src]);

  const onLoad = () => {
    window.clearTimeout(timer.current);
    setState('ok');
    settle.current?.();
  };
  const onError = () => {
    window.clearTimeout(timer.current);
    window.setTimeout(retry, 1000);
  };

  return (
    <span className={`fig-img is-${state}`} style={{ aspectRatio: `${f.w} / ${f.h}` }}>
      <img ref={ref} src={src ?? undefined} width={f.w} height={f.h} alt={f.caption} onLoad={onLoad} onError={onError} />
      {state !== 'ok' && <span className="fig-wait">{state === 'err' ? 'Slide failed to load. Tap to try in the viewer.' : 'Loading slide…'}</span>}
    </span>
  );
}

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
