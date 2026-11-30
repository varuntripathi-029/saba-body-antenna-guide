import { useRef, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import ClickSpark from './components/rb/ClickSpark';
import ScrollVelocity from './components/rb/ScrollVelocity';
import Hero from './components/Hero';
import ErrorBoundary from './components/ErrorBoundary';
import Study from './views/Study';
import Flashcards from './views/Flashcards';
import Quiz from './views/Quiz';
import Progress from './views/Progress';
import C, { totalHours } from './lib/content';
import { useStored } from './lib/store';
import site from '@site';

type Mode = 'study' | 'cards' | 'quiz' | 'progress';
const MODES: [Mode, string][] = [
  ['study', 'Study'],
  ['cards', 'Flashcards'],
  ['quiz', 'Quiz'],
  ['progress', 'Progress']
];

const DECODER: [string, string][] = [
  ['Giga chad / chad', 'the best option, the one that wins'],
  ['Mog / mogged', "beats it so hard it's not close"],
  ['Tuff', 'strong, impressive'],
  ['Cooked', 'done for, failed'],
  ['Aura (points)', 'respect / marks you earn'],
  ['Mid', 'average, meh'],
  ['W / L', 'win / loss'],
  ['Ate', 'did it perfectly'],
  ['Goated', 'greatest of all time'],
  ['Let him cook', "let it do its thing, it's working"],
  ['Crash out', 'lose control, go wild'],
  ['Rizz', 'charm, game'],
  ['Delulu', 'delusional'],
  ['NPC', 'boring, on repeat'],
  ['Unc', 'old-school, boomer energy'],
  ['No cap / fr', 'no lie / for real'],
  ['Sigma', 'lone-wolf grinder energy'],
  ["It's giving…", 'it has the vibe of…']
];

export default function App() {
  const [mode, setMode] = useState<Mode>('study');
  const [done, setDoneAll] = useStored<Record<string, boolean>>('done', {});
  const [best, setBestAll] = useStored<Record<string, number>>('best', {});
  const mainRef = useRef<HTMLDivElement>(null);

  const setDone = (id: string, v: boolean) => setDoneAll((p) => ({ ...p, [id]: v }));
  const setBest = (key: string, pct: number) => setBestAll((p) => ((p[key] ?? 0) >= pct ? p : { ...p, [key]: pct }));
  const got = C.CH.reduce((s, c) => s + (done[c.id] ? c.h : 0), 0);

  const go = (m: Mode) => {
    setMode(m);
    requestAnimationFrame(() => mainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  return (
    <ClickSpark sparkColor={[site.colors.accent, site.colors.key]} sparkSize={9} sparkRadius={22} sparkCount={9} duration={420}>
      <div className="app">
        <ErrorBoundary name="hero">
          <Hero onStudy={() => go('study')} onQuiz={() => go('quiz')} />
        </ErrorBoundary>

        <ErrorBoundary name="marquee">
          <div className="marquee" aria-hidden="true">
            <ScrollVelocity texts={site.marquee} velocity={36} className="marquee-text" numCopies={6} />
          </div>
        </ErrorBoundary>

        <div className="modebar">
          <div className="modebar-inner">
            <LayoutGroup>
              <div className="modes" role="tablist" aria-label="Mode">
                {MODES.map(([m, label]) => (
                  <button key={m} role="tab" aria-selected={mode === m} className={mode === m ? 'on' : ''} onClick={() => go(m)}>
                    {mode === m && <motion.span className="mode-pill" layoutId="mode-pill" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                    <span className="mode-label">{label}</span>
                  </button>
                ))}
              </div>
            </LayoutGroup>
            <div className="overall" title="Chapters marked as done">
              <span>{+got.toFixed(2)} / {totalHours} h</span>
              <div className="bar"><motion.i animate={{ width: `${(got / totalHours) * 100}%` }} /></div>
            </div>
          </div>
        </div>

        <main className="wrap" ref={mainRef}>
          <details className="decoder">
            <summary>Slang decoder (for the unc in you)</summary>
            <div className="tbl">
              <table>
                <tbody>
                  <tr><th>Word</th><th>Means here</th></tr>
                  {DECODER.map(([w, m]) => (
                    <tr key={w}><td>{w}</td><td>{m}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>

          <motion.div key={mode} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            {mode === 'study' && <Study done={done} setDone={setDone} />}
            {mode === 'cards' && <Flashcards />}
            {mode === 'quiz' && <Quiz best={best} setBest={setBest} />}
            {mode === 'progress' && <Progress done={done} setDone={setDone} best={best} reset={() => { setDoneAll({}); setBestAll({}); }} />}
          </motion.div>
        </main>

        <footer className="foot">
          <p>Built to make studying less painful. Go get that W.</p>
        </footer>
      </div>
    </ClickSpark>
  );
}
