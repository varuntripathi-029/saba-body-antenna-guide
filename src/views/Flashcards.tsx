import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import C, { chapterName } from '../lib/content';
import { pick, shuffle } from '../lib/store';
import ChapterSelect from '../components/ChapterSelect';

export default function Flashcards() {
  const [ch, setCh] = useState('all');
  const base = useMemo(() => C.FC.map((_, i) => i).filter((i) => ch === 'all' || C.FC[i][0] === ch), [ch]);
  const [deck, setDeck] = useState<number[]>(base);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [dir, setDir] = useState(1);
  const [quip, setQuip] = useState('');

  useEffect(() => {
    setDeck(base);
    setPos(0);
    setFlipped(false);
  }, [base]);

  const card = deck.length ? C.FC[deck[pos]] : null;

  const move = useCallback(
    (d: number) => {
      if (!deck.length) return;
      setDir(d);
      setFlipped(false);
      setPos((p) => (p + d + deck.length) % deck.length);
    },
    [deck.length]
  );
  const got = useCallback(() => {
    if (!deck.length) return;
    setDir(1);
    setFlipped(false);
    setQuip(pick(C.QG));
    setDeck((d) => {
      const n = d.filter((_, i) => i !== pos);
      setPos((p) => (p >= n.length ? 0 : p));
      return n;
    });
  }, [deck.length, pos]);
  const again = useCallback(() => {
    if (!deck.length) return;
    setDir(1);
    setFlipped(false);
    setQuip(pick(C.QA));
    setDeck((d) => {
      const x = d[pos];
      const n = d.filter((_, i) => i !== pos).concat(x);
      setPos((p) => (p >= n.length ? 0 : p));
      return n;
    });
  }, [deck.length, pos]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'SELECT' || tag === 'INPUT') return;
      if (e.key === ' ') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') move(1);
      else if (e.key === 'ArrowLeft') move(-1);
      else if (e.key === '1') again();
      else if (e.key === '2') got();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move, got, again]);

  return (
    <div className="view">
      <h2 className="view-title">Flashcards</h2>
      <p className="lead">
        Read the question, answer it out loud, then tap the card (or <b>Show answer</b>) to check. Mark <b>Ate</b> if you knew it or <b>Cooked</b> if you didn't. Cooked cards keep coming
        back until you mog them.
      </p>
      <div className="row">
        <ChapterSelect id="fc-ch" value={ch} onChange={setCh} bank={C.FC} />
        <button type="button" className="btn" onClick={() => { setDeck(shuffle(base)); setPos(0); setFlipped(false); }}>
          Shuffle
        </button>
        <span className="counter">{deck.length ? `Card ${pos + 1} of ${deck.length}` : '0 left'}</span>
      </div>

      <div className="card-stage">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={card ? `${deck[pos]}` : 'empty'}
            custom={dir}
            initial={{ opacity: 0, x: 60 * dir, rotate: 2 * dir }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            exit={{ opacity: 0, x: -60 * dir, rotate: -2 * dir }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className="card-slot"
          >
            {/* Plain reveal instead of a 3D flip: 3D transforms inside a <button> break on Safari/iOS and hid the answer. */}
            <button
              type="button"
              className={`flash${flipped ? ' is-open' : ''}`}
              onClick={() => card && setFlipped((f) => !f)}
              aria-expanded={flipped}
            >
              <span className="side">{card ? `Question · ${chapterName(card[0])}` : 'Done'}</span>
              <span className="txt">{card ? card[1] : 'Deck cleared. You ate every card. Pick another chapter or Shuffle to run it back.'}</span>
              <AnimatePresence initial={false}>
                {card && flipped && (
                  <motion.span
                    className="ans"
                    aria-live="polite"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <span className="side">Answer</span>
                    <span className="ans-txt">{card[2]}</span>
                  </motion.span>
                )}
              </AnimatePresence>
              {card && <span className="hint">{flipped ? 'tap to hide answer' : 'tap the card (or space) to see the answer'}</span>}
            </button>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="row">
        <button type="button" className="btn" onClick={() => move(-1)}>← Prev</button>
        <button type="button" className="btn primary" onClick={() => card && setFlipped((f) => !f)}>
          {flipped ? 'Hide answer' : 'Show answer'}
        </button>
        <button type="button" className="btn bad" onClick={again}>Cooked (again)</button>
        <button type="button" className="btn good" onClick={got}>Ate (got it)</button>
        <button type="button" className="btn" onClick={() => move(1)}>Next →</button>
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={quip} className="quip" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          {quip}
        </motion.p>
      </AnimatePresence>
      <p className="counter">Keys: space flip · ← → move · 1 cooked · 2 ate</p>
    </div>
  );
}
