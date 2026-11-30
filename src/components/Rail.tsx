import { motion, AnimatePresence } from 'motion/react';
import { useLayoutEffect, useRef, useState } from 'react';
import site from '@site';
import type { StageRef } from '../types';

interface Props {
  stage: StageRef;
  label: string;
  onJump: (stage: number) => void;
  show: boolean;
}

/** Vertical stage tracker (wide screens) + floating pill (narrow screens). */
export default function Rail({ stage, label, onJump, show }: Props) {
  const listRef = useRef<HTMLOListElement>(null);
  const [fill, setFill] = useState(0);
  const loop = site.loopRange;
  const activeIdx =
    stage === 'done' ? site.stages.length - 1 : stage === 'loop' ? (loop ? loop[1] : 0) : stage;

  useLayoutEffect(() => {
    const li = listRef.current?.children[activeIdx] as HTMLElement | undefined;
    if (li) setFill(li.offsetTop + 12);
  }, [activeIdx]);

  const stageName =
    stage === 'loop' ? 'Full flow' : stage === 'done' ? 'Revision' : site.stages[stage][0];

  return (
    <>
      <aside className={`rail${show ? ' is-on' : ''}`} aria-label="Topic tracker" aria-hidden={!show}>
        <p className="rail-title">{site.railTitle}</p>
        <div className="rail-track">
          <motion.div className="rail-fill" animate={{ height: fill }} transition={{ type: 'spring', stiffness: 160, damping: 24 }} />
          <ol ref={listRef}>
            {site.stages.map(([name, sub], i) => {
              const inLoop = stage === 'loop' && loop && i >= loop[0] && i <= loop[1];
              const passed = stage === 'done' || (typeof stage === 'number' ? i < stage : loop ? i < loop[0] : false);
              const active = typeof stage === 'number' && i === stage;
              return (
                <li key={name} className={[passed && 'passed', active && 'active', inLoop && 'loop'].filter(Boolean).join(' ')}>
                  <button type="button" onClick={() => onJump(i)} aria-current={active ? 'step' : undefined}>
                    <span className="dot">
                      {active && <motion.span className="dot-pulse" layoutId="rail-pulse" />}
                    </span>
                    <span className="rail-text">
                      <span className="nm">{name}</span>
                      <span className="sub">{sub}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="rail-now">
          <span>Now reading</span>
          <AnimatePresence mode="wait">
            <motion.div key={label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
              {label}
            </motion.div>
          </AnimatePresence>
        </div>
      </aside>
      <div className={`now-pill${show ? ' is-on' : ''}`} aria-live="polite">
        <i />
        <b>{stageName}</b>
        <span>{label}</span>
      </div>
    </>
  );
}
