import { useState } from 'react';
import FlowViewer from './FlowViewer';
import type { Figure } from '../types';

const url = (src: string) => `${import.meta.env.BASE_URL}${src}`;

/** Slide figures from the course PDFs. Click any one to open it in the zoom viewer. */
export default function Figures({ items }: { items: Figure[] }) {
  const [open, setOpen] = useState<Figure | null>(null);
  return (
    <div className={`figs${items.length > 1 ? ' is-grid' : ''}`}>
      {items.map((f) => (
        <figure key={f.src} className="fig">
          <button type="button" className="fig-open" onClick={() => setOpen(f)} aria-label={`Enlarge slide: ${f.caption}`}>
            <img src={url(f.src)} width={f.w} height={f.h} alt={f.caption} loading="lazy" decoding="async" />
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
