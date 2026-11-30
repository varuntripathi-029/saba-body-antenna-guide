import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import GradientText from '../components/rb/GradientText';
import CountUp from '../components/rb/CountUp';
import ChapterSelect from '../components/ChapterSelect';
import C, { chapterName } from '../lib/content';
import { pick, shuffle } from '../lib/store';
import site from '@site';
import type { Question } from '../types';

interface Props {
  best: Record<string, number>;
  setBest: (key: string, pct: number) => void;
}

export default function Quiz({ best, setBest }: Props) {
  const [ch, setCh] = useState('all');
  const [qs, setQs] = useState<Question[] | null>(null);
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<Question[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [verdict, setVerdict] = useState('');

  const start = (list?: Question[]) => {
    setQs(shuffle(list ?? C.QZ.filter((q) => ch === 'all' || q[0] === ch)));
    setQi(0);
    setScore(0);
    setWrong([]);
    setPicked(null);
  };

  const answer = (i: number) => {
    if (!qs || picked !== null) return;
    const q = qs[qi];
    setPicked(i);
    if (i === q[3]) {
      setScore((s) => s + 1);
      setVerdict(pick(C.WINS));
    } else {
      setWrong((w) => [...w, q]);
      setVerdict(pick(C.LS));
    }
  };

  const next = () => {
    if (!qs) return;
    if (qi + 1 >= qs.length) {
      const pct = Math.round((score / qs.length) * 100);
      if (qs.length >= 3) setBest(ch, pct);
    }
    setQi((x) => x + 1);
    setPicked(null);
  };

  const finished = qs && qi >= qs.length;
  const pct = qs && qs.length ? Math.round((score / qs.length) * 100) : 0;
  const q = qs && !finished ? qs[qi] : null;
  const c = site.colors;

  return (
    <div className="view">
      <h2 className="view-title">Quiz</h2>
      <p className="lead">Multiple choice from the slides. Every answer explains <b>why</b>, which is the part that sticks. W's farm aura, L's teach you something.</p>
      <div className="row">
        <ChapterSelect id="qz-ch" value={ch} onChange={setCh} bank={C.QZ} />
        <button type="button" className="btn primary" onClick={() => start()}>Start quiz</button>
        {q && qs && <span className="counter">Question {qi + 1} of {qs.length} · score {score}</span>}
        {best[ch] != null && !q && <span className="counter">best: {best[ch]}%</span>}
      </div>

      <AnimatePresence mode="wait">
        {!qs && (
          <motion.div key="intro" className="qbox" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <p>Pick a chapter and press <b>Start quiz</b>. {C.QZ.length} questions in total.</p>
          </motion.div>
        )}
        {q && (
          <motion.div
            key={`q${qi}-${q[1]}`}
            className="qbox"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          >
            <div className="meta">{chapterName(q[0])}</div>
            <h3>{q[1]}</h3>
            <div className="opts">
              {q[2].map((o, i) => {
                const cls = picked === null ? '' : i === q[3] ? 'right' : i === picked ? 'wrong' : 'dim';
                return (
                  <motion.button
                    key={i}
                    type="button"
                    className={`opt ${cls}`}
                    disabled={picked !== null}
                    onClick={() => answer(i)}
                    whileHover={picked === null ? { x: 4 } : undefined}
                    whileTap={picked === null ? { scale: 0.98 } : undefined}
                    animate={cls === 'wrong' ? { x: [0, -8, 8, -5, 5, 0] } : cls === 'right' ? { scale: [1, 1.03, 1] } : {}}
                    transition={{ duration: 0.4 }}
                  >
                    <span className="opt-key">{String.fromCharCode(65 + i)}</span>
                    {o}
                  </motion.button>
                );
              })}
            </div>
            <AnimatePresence>
              {picked !== null && (
                <motion.div className="why" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                  <b>{verdict}</b> {q[4]}
                  <div className="row" style={{ marginTop: 12 }}>
                    <button type="button" className="btn primary" onClick={next} autoFocus>
                      {qi + 1 >= (qs?.length ?? 0) ? 'See result' : 'Next →'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
        {finished && qs && (
          <motion.div key="result" className="qbox result" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="meta">Result</div>
            <GradientText colors={[c.accent, c.key, c.warn, c.accent]} animationSpeed={6} className="score">
              <CountUp to={score} duration={1.2} /> / {qs.length}
            </GradientText>
            <p>
              {pct === 100
                ? 'PERFECT SCORE. Absolute giga chad. The syllabus should be studying YOU. Go flex on the group chat, then next chapter.'
                : pct >= 80
                  ? "Giga chad behaviour. Aura farmed. You're him. Next chapter, and try not to get too arrogant (too late)."
                  : pct >= 50
                    ? "Mid. Not cooked, not tuff. Somewhere in between, like lukewarm chai. Re-read the 'Don't get cooked' boxes and run back the misses."
                    : 'Bro is cooked fr. Well done, even. But every legend has a flop era. Re-read the chapter, run it back, comeback arc loading.'}
            </p>
            <div className="row">
              {wrong.length > 0 && (
                <button type="button" className="btn primary" onClick={() => start(wrong)}>
                  Retry the {wrong.length} I missed
                </button>
              )}
              <button type="button" className="btn" onClick={() => start()}>New quiz</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
