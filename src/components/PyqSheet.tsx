import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import type { Pyq } from '../types';
import { renderMath } from '../lib/math';

interface Props {
  data: Pyq;
  open: boolean;
  onClose: () => void;
}

/** Full-screen sheet with the past paper's questions and short model answers. */
export default function PyqSheet({ data, open, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const jump = (no: string) => document.getElementById(`pyq-${no}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="pyq-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            className="pyq-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Past paper answers"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            <header className="pyq-head">
              <div>
                <div className="meta">PYQ answer key</div>
                <h2>Past paper, answered</h2>
                <p className="pyq-paper" dangerouslySetInnerHTML={{ __html: data.paper }} />
              </div>
              <button ref={closeRef} type="button" className="btn" onClick={onClose} aria-label="Close">
                Close ✕
              </button>
            </header>
            <nav className="pyq-jump" aria-label="Questions">
              {data.qs.map((q) => (
                <button key={q.no} type="button" onClick={() => jump(q.no)}>
                  {q.no}
                </button>
              ))}
            </nav>
            <div className="pyq-body">
              {data.qs.map((q) => (
                <section key={q.no} id={`pyq-${q.no}`} className="pyq-q">
                  <h3>
                    {q.no} <span className="pyq-marks">({q.marks})</span>
                  </h3>
                  {q.parts.map(([question, marks, answer], i) => (
                    <div key={i} className="pyq-part">
                      <p className="pyq-ask">
                        <b>({String.fromCharCode(97 + i)})</b> {question} <span className="pyq-marks">[{marks}]</span>
                      </p>
                      <div className="pyq-ans prose" dangerouslySetInnerHTML={{ __html: renderMath(answer) }} />
                    </div>
                  ))}
                </section>
              ))}
              <p className="pyq-foot">Write the formula first, then numbers, then the unit. Draw every diagram they ask for, even a rough one.</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
