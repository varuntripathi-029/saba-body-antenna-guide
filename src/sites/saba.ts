import type { SiteConfig, StageRef } from '../types';

const ORDER = ['a1', 'a2', 'a3', 'a4', 'b1', 'b2', 'b3', 'b4', 'c1', 'c2', 'c3', 'c4', 'c5', 'd1', 'd2', 'd3'];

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
    ['Integration', 'batteries · design flow'],
    ['Sensor basics', 'invasive? · thermistor'],
    ['Optical', 'SPR · fluorescence'],
    ['Wearable design', 'patch · feeds · textiles']
  ],
  stageOf: (id) => {
    if (id === 'plan' || id === 'big') return 0;
    if (id === 'last' || id === 'fx') return 'done' as StageRef;
    const i = ORDER.indexOf(id);
    return i >= 0 ? i + 1 : null;
  },
  background: 'threads',
  colors: {
    bg: '#FBF4F3',
    surface: '#FFFFFF',
    fg: '#1A1416',
    muted: '#6B5B5E',
    line: '#EAD3D2',
    accent: '#B3122E',
    accentSoft: '#F9E3E6',
    key: '#1F3A5F',
    keySoft: '#E5EBF2',
    warn: '#8A4B00',
    warnSoft: '#FBEFD9',
    onAccent: '#FFFFFF'
  },
  fonts: {
    display: '"Bricolage Grotesque", system-ui, sans-serif',
    body: '"Manrope", system-ui, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, monospace'
  },
  marquee: ['LOCK IN · NO CAP · AURA FARMING · LINK MARGIN > 20 dB · ', 'SENSE → TRANSMIT → DON’T COOK THE PATIENT · '],
  heroStats: [
    { label: 'chapters', value: 17 },
    { label: 'flowcharts', value: 24 },
    { label: 'flashcards', value: 158 },
    { label: 'quiz questions', value: 78 }
  ]
};

export default site;
