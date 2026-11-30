import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import SplitText from './rb/SplitText';
import BlurText from './rb/BlurText';
import RotatingText from './rb/RotatingText';
import CountUp from './rb/CountUp';
import Magnet from './rb/Magnet';
import Particles from './rb/Particles';
import Threads from './rb/Threads';
import ShinyText from './rb/ShinyText';
import ErrorBoundary from './ErrorBoundary';
import C from '../lib/content';
import site from '@site';

const plain = (html: string) => html.replace(/<[^>]+>/g, '');

export default function Hero({ onStudy, onQuiz }: { onStudy: () => void; onQuiz: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(true);
  const reduce = useReducedMotion();
  const c = site.colors;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const paused = !visible || !!reduce;

  return (
    <header className="hero" ref={ref}>
      <div className="hero-bg" aria-hidden="true">
        <ErrorBoundary name="hero background">
        {site.background === 'particles' ? (
          <Particles
            particleCount={320}
            particleSpread={10}
            speed={0.1}
            particleColors={[c.fg, c.key, c.accent]}
            lightMode
            moveParticlesOnHover
            particleHoverFactor={1.2}
            particleBaseSize={160}
            sizeRandomness={0.8}
            glow={0.2}
            connections
            connectionDistance={120}
            paused={paused}
          />
        ) : (
          <Threads color={c.accent} accentColor={c.fg} amplitude={1.1} distance={0.2} enableMouseInteraction lineCount={34} speed={0.7} paused={paused} />
        )}
        </ErrorBoundary>
        <div className="hero-fade" />
      </div>

      <div className="hero-inner">
        <div className="eyebrow">
          <ShinyText text={C.eyebrow} color={c.muted} shineColor={c.fg} speed={4} />
        </div>
        <SplitText
          text={C.title}
          tag="h1"
          className="hero-title"
          splitType="chars"
          delay={28}
          duration={0.9}
          ease="power4.out"
          from={{ opacity: 0, y: 60, rotateX: -60 }}
          to={{ opacity: 1, y: 0, rotateX: 0 }}
          trigger="load"
          textAlign="left"
        />
        <BlurText text={plain(C.lead)} className="hero-lead" animateBy="words" delay={22} direction="top" trigger="load" />

        <div className="hype">
          <span className="hype-tag">daily hype</span>
          <RotatingText
            texts={C.HYPE}
            splitBy="words"
            staggerDuration={0.025}
            rotationInterval={3600}
            mainClassName="hype-text"
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '-110%', opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          />
        </div>

        <div className="stats">
          {site.heroStats.map((s) => (
            <div key={s.label} className="stat">
              <CountUp to={s.value} duration={1.6} className="stat-num" trigger="view" />
              <span>{s.label}</span>
            </div>
          ))}
          <div className="stat">
            <CountUp to={16} duration={1.6} className="stat-num" suffix=" h" trigger="view" />
            <span>to exam-ready</span>
          </div>
        </div>

        <div className="cta">
          <Magnet padding={60} magnetStrength={4}>
            <button type="button" className="btn primary big" onClick={onStudy}>
              Start studying ↓
            </button>
          </Magnet>
          <Magnet padding={60} magnetStrength={4}>
            <button type="button" className="btn big" onClick={onQuiz}>
              Quiz me
            </button>
          </Magnet>
        </div>
      </div>
    </header>
  );
}
