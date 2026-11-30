import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import AnimatedContent from '../components/rb/AnimatedContent';
import SpotlightCard from '../components/rb/SpotlightCard';
import SplitText from '../components/rb/SplitText';
import ShinyText from '../components/rb/ShinyText';
import Mermaid from '../components/Mermaid';
import Rail from '../components/Rail';
import C from '../lib/content';
import site from '@site';
import type { Block, StageRef } from '../types';

interface Props {
  done: Record<string, boolean>;
  setDone: (id: string, v: boolean) => void;
}

interface Anchor {
  el: HTMLElement;
  stage: StageRef;
  label: string;
}

const chapterIds = new Set(C.CH.map((c) => c.id));

function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;
  return (
    <AnimatedContent distance={36} duration={0.8} ease="power3.out" blur={6} initialOpacity={0} threshold={0.12} delay={delay} once>
      {children}
    </AnimatedContent>
  );
}

function BlockView({ block }: { block: Block }) {
  const c = site.colors;
  if (block.type === 'flow') return <Mermaid code={block.code} />;
  if (block.type === 'think')
    return (
      <SpotlightCard
        className="think"
        spotlightColor={`${c.accent}26`}
        theme="light"
        spotlightSize={320}
        borderGlow={0.8}
        style={{ ['--spotlight-card-surface' as string]: c.accentSoft, ['--spotlight-card-border' as string]: `${c.accent}40`, ['--spotlight-card-shadow' as string]: 'none' }}
      >
        <span className="box-label">{block.label}</span>
        <div dangerouslySetInnerHTML={{ __html: block.html }} />
      </SpotlightCard>
    );
  if (block.type === 'trap')
    return (
      <div className="trap">
        <span className="box-label">{block.label}</span>
        <div dangerouslySetInnerHTML={{ __html: block.html }} />
      </div>
    );
  return <div className="prose" dangerouslySetInnerHTML={{ __html: block.html }} />;
}

export default function Study({ done, setDone }: Props) {
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const [now, setNow] = useState<{ stage: StageRef; label: string }>({ stage: 0, label: C.sections[0]?.title ?? '' });
  const [show, setShow] = useState(false);
  const anchors = useRef<Anchor[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);

  const collect = useCallback(() => {
    const list: Anchor[] = [];
    for (const sec of C.sections) {
      const el = document.getElementById(sec.id);
      const st = site.stageOf(sec.id, null);
      if (!el || st === null) continue;
      list.push({ el, stage: st, label: sec.title });
      el.querySelectorAll('h3').forEach((h) => {
        const t = (h.textContent ?? '').trim();
        const s = site.stageOf(sec.id, t);
        list.push({ el: h as HTMLElement, stage: s ?? st, label: `${sec.title} · ${t.replace(/^[0-9A-E]+\.\s*/, '')}` });
      });
    }
    anchors.current = list;
  }, []);

  useEffect(() => {
    collect();
    let key = '';
    let shown: boolean | null = null;
    const update = () => {
      const on = (rootRef.current?.getBoundingClientRect().top ?? 0) < window.innerHeight * 0.55;
      if (on !== shown) {
        shown = on;
        setShow(on);
      }
      const y = window.innerHeight * 0.32;
      let cur = anchors.current[0];
      for (const a of anchors.current) {
        if (a.el.getBoundingClientRect().top <= y) cur = a;
        else break;
      }
      if (!cur) return;
      const k = `${cur.stage}|${cur.label}`;
      if (k !== key) {
        key = k;
        setNow({ stage: cur.stage, label: cur.label });
      }
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [collect, closed]);

  const jump = (stage: number) => {
    const a = anchors.current.find((x) => x.stage === stage);
    a?.el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="study" ref={rootRef}>
      <Rail stage={now.stage} label={now.label} onJump={jump} show={show} />
      <nav className="toc" aria-label="Chapters">
        {C.toc.map((t) => (
          <a key={t.id} href={`#${t.id}`} className={done[t.id] ? 'is-done' : ''}>
            {t.label}
          </a>
        ))}
      </nav>
      {C.sections.map((sec) => {
        const isChapter = chapterIds.has(sec.id);
        const isClosed = !!closed[sec.id];
        return (
          <section key={sec.id} id={sec.id} className={`ch${done[sec.id] ? ' is-done' : ''}`}>
            <Reveal>
              <header className="ch-head">
                {sec.meta && <div className="meta">{sec.meta}</div>}
                <div className="ch-title-row">
                  <SplitText
                    text={sec.title}
                    tag="h2"
                    className="ch-title"
                    splitType="words"
                    delay={40}
                    duration={0.7}
                    from={{ opacity: 0, y: 28 }}
                    to={{ opacity: 1, y: 0 }}
                    textAlign="left"
                  />
                  {isChapter && (
                    <div className="ch-actions">
                      <label className="done-tog">
                        <input type="checkbox" checked={!!done[sec.id]} onChange={(e) => setDone(sec.id, e.target.checked)} />
                        <span>{done[sec.id] ? 'ate it ✓' : 'mark as ate'}</span>
                      </label>
                      <button type="button" className="ghost-btn" onClick={() => setClosed((p) => ({ ...p, [sec.id]: !isClosed }))}>
                        {isClosed ? 'expand' : 'collapse'}
                      </button>
                    </div>
                  )}
                </div>
              </header>
            </Reveal>
            {!isClosed && (
              <>
                {C.VIBE[sec.id] && (
                  <Reveal>
                    <div className="vibe">
                      <ShinyText text="VIBE CHECK" className="vibe-tag" color={site.colors.accent} shineColor={site.colors.fg} speed={3} />
                      <p>{C.VIBE[sec.id]}</p>
                    </div>
                  </Reveal>
                )}
                {sec.blocks.map((b, i) => (
                  <Reveal key={i}>
                    <BlockView block={b} />
                  </Reveal>
                ))}
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}
