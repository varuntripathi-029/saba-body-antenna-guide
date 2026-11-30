import type { SiteConfig, StageRef } from '../types';

const ORDER = ['a1', 'a2', 'a3', 'a4', 'b1', 'b2', 'b3', 'b4', 'c1', 'c2', 'c3', 'c4', 'c5'];

const site: SiteConfig = {
  key: 'saba',
  railTitle: 'Where you are in the body',
  stages: [
    ['Overview', 'plan · big picture'],
    ['5G', 'bands · use cases'],
    ['Wearables', 'UWB · PIFA · textiles'],
    ['IoT + health', 'AAL · ADR · CH'],
    ['IoT antennas', 'Yagi · MIMO · RFID'],
    ['Telemetry links', 'BASK · LSK · heating'],
    ['Biosensors', 'potentio · ampero'],
    ['Body sensors', 'ECG · PPG · capsule'],
    ['Power', 'harvest · SCMR'],
    ['Implants', 'MICS · ISM bands'],
    ['Phantoms', 'εr · σ · alumina'],
    ['SAR', '1.6 W/kg · 1 g'],
    ['Link budget', 'Ap − Rp > 20 dB'],
    ['Integration', 'batteries · design flow']
  ],
  stageOf: (id) => {
    if (id === 'plan' || id === 'big') return 0;
    if (id === 'last') return 'done' as StageRef;
    const i = ORDER.indexOf(id);
    return i >= 0 ? i + 1 : null;
  },
  background: 'threads',
  colors: {
    bg: '#0f111b',
    surface: '#171a29',
    fg: '#e6e8f2',
    muted: '#9a9fb8',
    line: '#2a2e44',
    accent: '#ff6b74',
    accentSoft: '#3a1a20',
    key: '#8cb1ff',
    keySoft: '#1a2440',
    warn: '#f2c060',
    warnSoft: '#33280f',
    onAccent: '#2a0a0e'
  },
  fonts: {
    display: '"Bricolage Grotesque", system-ui, sans-serif',
    body: '"Manrope", system-ui, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, monospace'
  },
  marquee: ['LOCK IN · NO CAP · AURA FARMING · LINK MARGIN > 20 dB · ', 'SENSE → TRANSMIT → DON’T COOK THE PATIENT · '],
  heroStats: [
    { label: 'chapters', value: 13 },
    { label: 'flowcharts', value: 14 },
    { label: 'flashcards', value: 99 },
    { label: 'quiz questions', value: 56 }
  ]
};

export default site;
