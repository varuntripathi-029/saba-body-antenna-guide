import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import site from '@site';

/** What the viewer shows: a rendered flowchart (SVG markup) or a slide image. */
export type ViewerContent = { kind: 'svg'; svg: string } | { kind: 'img'; src: string; w: number; h: number };

interface Props {
  content: ViewerContent | null;
  title: string;
  onClose: () => void;
}

const MIN = 0.2;
const MAX = 8;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Natural size of a mermaid SVG, read from its viewBox. */
function svgSize(svg: string): { w: number; h: number } {
  const vb = svg.match(/viewBox="[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)"/);
  return vb ? { w: parseFloat(vb[1]), h: parseFloat(vb[2]) } : { w: 800, h: 500 };
}

/** Make the SVG a standalone file: fixed size, xmlns, and a paper background so it reads anywhere. */
function standalone(svg: string, scale = 1): { text: string; w: number; h: number } {
  const { w, h } = svgSize(svg);
  const W = Math.round(w * scale);
  const H = Math.round(h * scale);
  let s = svg
    .replace(/<svg([^>]*?)\swidth="[^"]*"/, '<svg$1')
    .replace(/<svg([^>]*?)\sheight="[^"]*"/, '<svg$1')
    .replace(/<svg([^>]*?)\sstyle="[^"]*"/, '<svg$1')
    .replace('<svg', `<svg width="${W}" height="${H}"`);
  if (!/xmlns="http:\/\/www.w3.org\/2000\/svg"/.test(s)) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  s = s.replace(/(<svg[^>]*>)/, `$1<rect x="-100000" y="-100000" width="200000" height="200000" fill="${site.colors.surface}"/>`);
  return { text: s, w: W, h: H };
}

function safeName(title: string) {
  return title.replace(/[^\w\s-]+/g, '').trim().replace(/\s+/g, '-').toLowerCase().slice(0, 100) || 'flowchart';
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function savePng(svg: string, title: string): Promise<'png' | 'svg'> {
  const { text, w, h } = standalone(svg, 3);
  const svgBlob = new Blob([text], { type: 'image/svg+xml;charset=utf-8' });
  try {
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.decoding = 'async';
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error('image load failed'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no canvas');
    ctx.fillStyle = site.colors.surface;
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    URL.revokeObjectURL(url);
    const png = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
    if (!png) throw new Error('toBlob failed');
    download(png, `${safeName(title)}.png`);
    return 'png';
  } catch {
    // Some browsers refuse to rasterise SVG text; a vector SVG still opens and zooms anywhere.
    download(svgBlob, `${safeName(title)}.svg`);
    return 'svg';
  }
}

export default function FlowViewer({ content, title, onClose }: Props) {
  const svg = content ? (content.kind === 'svg' ? content.svg : content.src) : null;
  const stageRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [view, setView] = useState({ s: 1, x: 0, y: 0 });
  const [saving, setSaving] = useState('');
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d: number; s: number; cx: number; cy: number; x: number; y: number } | null>(null);
  const drag = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);
  const size = !content ? { w: 1, h: 1 } : content.kind === 'svg' ? svgSize(content.svg) : { w: content.w, h: content.h };

  const fit = useCallback(() => {
    const st = stageRef.current;
    if (!st) return;
    const r = st.getBoundingClientRect();
    const s = clamp(Math.min((r.width - 48) / size.w, (r.height - 48) / size.h), MIN, 3);
    setView({ s, x: (r.width - size.w * s) / 2, y: (r.height - size.h * s) / 2 });
  }, [size.w, size.h]);

  // Open at a readable size: if fitting the whole chart would shrink it below ~75%, start at 100%
  // from the left edge instead (vertically centred) and let the reader drag along.
  useLayoutEffect(() => {
    if (!svg) return;
    const st = stageRef.current;
    if (!st) return;
    const r = st.getBoundingClientRect();
    const fitS = Math.min((r.width - 48) / size.w, (r.height - 48) / size.h);
    if (fitS >= 0.75) fit();
    else setView({ s: 1, x: 24, y: Math.max(24, (r.height - size.h) / 2) });
  }, [svg, fit, size.w, size.h]);

  // Zoom around a point (cx, cy) in stage coordinates.
  const zoomAt = useCallback((factor: number, cx: number, cy: number) => {
    setView((v) => {
      const s = clamp(v.s * factor, MIN, MAX);
      const k = s / v.s;
      return { s, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k };
    });
  }, []);

  const zoomCenter = (factor: number) => {
    const r = stageRef.current?.getBoundingClientRect();
    if (r) zoomAt(factor, r.width / 2, r.height / 2);
  };

  useEffect(() => {
    if (!svg) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === '+' || e.key === '=') zoomCenter(1.25);
      else if (e.key === '-' || e.key === '_') zoomCenter(0.8);
      else if (e.key === '0') fit();
    };
    window.addEventListener('keydown', onKey);
    const st = stageRef.current;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = st!.getBoundingClientRect();
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022));
      zoomAt(factor, e.clientX - r.left, e.clientY - r.top);
    };
    st?.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      st?.removeEventListener('wheel', onWheel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [svg]);

  const local = (e: React.PointerEvent) => {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const p = local(e);
    pointers.current.set(e.pointerId, p);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), s: view.s, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, x: view.x, y: view.y };
      drag.current = null;
    } else {
      drag.current = { x: p.x, y: p.y, vx: view.x, vy: view.y };
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    const p = local(e);
    pointers.current.set(e.pointerId, p);
    if (pinch.current && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const pc = pinch.current;
      const s = clamp((pc.s * Math.hypot(a.x - b.x, a.y - b.y)) / pc.d, MIN, MAX);
      const k = s / pc.s;
      const cx = (a.x + b.x) / 2;
      const cy = (a.y + b.y) / 2;
      setView({ s, x: cx - (pc.cx - pc.x) * k, y: cy - (pc.cy - pc.y) * k });
    } else if (drag.current) {
      const d = drag.current;
      setView((v) => ({ ...v, x: d.vx + (p.x - d.x), y: d.vy + (p.y - d.y) }));
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) drag.current = null;
    else {
      const [p] = [...pointers.current.values()];
      drag.current = { x: p.x, y: p.y, vx: view.x, vy: view.y };
    }
  };

  const onDouble = (e: React.MouseEvent) => {
    const r = stageRef.current!.getBoundingClientRect();
    zoomAt(view.s < 1.8 ? 2 : 0.5, e.clientX - r.left, e.clientY - r.top);
  };

  const save = async () => {
    if (!content) return;
    setSaving('Saving…');
    let label = 'Saved';
    if (content.kind === 'svg') {
      label = (await savePng(content.svg, title)) === 'png' ? 'Saved as PNG' : 'Saved as SVG';
    } else {
      try {
        const blob = await fetch(content.src).then((r) => r.blob());
        download(blob, `${safeName(title)}.jpg`);
        label = 'Saved as JPG';
      } catch {
        window.open(content.src, '_blank', 'noopener');
        label = 'Opened image';
      }
    }
    setSaving(label);
    setTimeout(() => setSaving(''), 2200);
  };

  return createPortal(
    <AnimatePresence>
      {svg && (
        <motion.div
          className="viewer"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="viewer-bar">
            <span className="viewer-title">{title}</span>
            <div className="viewer-tools">
              <button type="button" className="btn" onClick={() => zoomCenter(0.8)} aria-label="Zoom out">−</button>
              <span className="viewer-zoom" aria-live="polite">{Math.round(view.s * 100)}%</span>
              <button type="button" className="btn" onClick={() => zoomCenter(1.25)} aria-label="Zoom in">+</button>
              <button type="button" className="btn" onClick={fit}>Fit</button>
              <button type="button" className="btn" onClick={save}>{saving || 'Save image'}</button>
              <button type="button" className="btn primary" onClick={onClose} ref={closeRef}>Close</button>
            </div>
          </div>
          <div
            className="viewer-stage"
            ref={stageRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onDoubleClick={onDouble}
          >
            {content?.kind === 'img' ? (
              <motion.div
                className="viewer-canvas is-img"
                style={{ width: size.w, height: size.h, x: view.x, y: view.y, scale: view.s }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <img src={content.src} width={size.w} height={size.h} alt={title} draggable={false} />
              </motion.div>
            ) : (
              <motion.div
                className="viewer-canvas"
                style={{ width: size.w, height: size.h, x: view.x, y: view.y, scale: view.s }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                dangerouslySetInnerHTML={{ __html: svg ?? '' }}
              />
            )}
          </div>
          <p className="viewer-hint">Scroll or pinch to zoom · drag to move · double-click to zoom in · Esc to close</p>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
