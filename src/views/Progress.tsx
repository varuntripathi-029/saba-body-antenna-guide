import { useState } from 'react';
import { motion } from 'motion/react';
import C, { totalHours } from '../lib/content';

interface Props {
  done: Record<string, boolean>;
  setDone: (id: string, v: boolean) => void;
  best: Record<string, number>;
  reset: () => void;
}

export default function Progress({ done, setDone, best, reset }: Props) {
  const [armed, setArmed] = useState(false);
  const [msg, setMsg] = useState('');
  const got = C.CH.reduce((s, c) => s + (done[c.id] ? c.h : 0), 0);
  return (
    <div className="view">
      <h2 className="view-title">Your {totalHours} hours</h2>
      <p className="lead">Tick a chapter when you've read it and done its quiz. Every tick is aura. Saved in this browser only.</p>
      <div className="big-progress">
        <div className="big-num">
          {+got.toFixed(2)}<small> / {totalHours} h</small>
        </div>
        <div className="bar"><motion.i animate={{ width: `${(got / totalHours) * 100}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} /></div>
      </div>
      <div className="plist">
        {C.CH.map((c, i) => {
          const b = best[c.id];
          const hasQuiz = C.QZ.some((q) => q[0] === c.id);
          return (
            <motion.label
              key={c.id}
              className={`pitem${done[c.id] ? ' on' : ''}`}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <input type="checkbox" checked={!!done[c.id]} onChange={(e) => setDone(c.id, e.target.checked)} />
              <span className="nm">
                {c.name}
                <span className="sub">{b != null ? `best quiz ${b}%` : hasQuiz ? 'quiz not taken' : 'no quiz'}</span>
              </span>
              <span className="hrs">{c.h} h</span>
            </motion.label>
          );
        })}
      </div>
      <div className="row">
        <button
          type="button"
          className="btn bad"
          onClick={() => {
            if (!armed) {
              setArmed(true);
              setMsg('');
              return;
            }
            setArmed(false);
            reset();
            setMsg('Progress cleared.');
          }}
        >
          {armed ? 'Click again to confirm' : 'Reset all progress'}
        </button>
        <span className="counter">{msg}</span>
      </div>
    </div>
  );
}
