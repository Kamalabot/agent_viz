import { Search } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgCylinder, svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const sqliteWalFts5Part: VisualPartSpec = {
  id: 'sqlite-wal-fts5',
  title: 'SQLite WAL (-wal / -shm) + FTS5 BM25 & Trigram',
  layer: 'backend',
  purpose: 'Separates sequential WAL frame writes and shared-memory locks from main B-Tree pages, indexing text via FTS5 inverted posting lists.',
  realityNote: 'Writes append to .db-wal + hash index in .db-shm mmap; FTS5 tokenizes (trigram/unicode61) -> %_data/%_idx -> Okapi BM25.',
  accent: '#60a5fa',
  renderSvgBody: () => `
    ${svgCylinder(10, 20, 74, 72, '#0f172a', '#60a5fa', '.db B-Tree')}
    ${svgPanel(10, 102, 74, 48, '#172554', '#38bdf8', { cls: 'vc-part' })}
    <text x="47" y="120" text-anchor="middle" fill="#bae6fd" font-size="8.2" font-weight="700">.db-shm</text>
    <text x="47" y="135" text-anchor="middle" fill="#7dd3fc" font-size="7.2" font-family="monospace">mmap WAL Hash</text>

    ${svgPipeConduit(86, 56, 108, 56, '#60a5fa', { dashed: true, cls: 'vc-flow' })}
    ${svgPipeConduit(86, 126, 108, 126, '#38bdf8', { cls: 'vc-flow' })}

    ${svgPanel(110, 14, 104, 142, '#0b1220', '#60a5fa', { topStripe: '#60a5fa', cls: 'vc-assemble' })}
    <text x="162" y="34" text-anchor="middle" fill="#93c5fd" font-size="8.8" font-weight="800">.db-wal FRAMES</text>
    <rect x="120" y="44" width="84" height="20" rx="4" fill="#1e3a8a" stroke="#60a5fa" />
    <text x="162" y="58" text-anchor="middle" fill="#e0f2fe" font-size="7.8" font-family="monospace">Pg 41 + Checksum</text>
    <rect x="120" y="70" width="84" height="20" rx="4" fill="#1e3a8a" stroke="#60a5fa" />
    <text x="162" y="84" text-anchor="middle" fill="#e0f2fe" font-size="7.8" font-family="monospace">Pg 42 + Salt</text>
    <rect x="120" y="96" width="84" height="20" rx="4" fill="#0c4a6e" stroke="#38bdf8" stroke-dasharray="3 2" />
    <text x="162" y="110" text-anchor="middle" fill="#bae6fd" font-size="7.8" font-family="monospace">Append Only</text>
    ${svgPill(162, 138, 86, 15, 'Checkpoint -> .db', '#172554', '#60a5fa')}

    ${svgPipeConduit(216, 84, 236, 84, '#34d399', { cls: 'vc-flow' })}

    ${svgPanel(238, 14, 114, 142, '#052e16', '#34d399', { topStripe: '#34d399', cls: 'vc-pulse' })}
    ${lucideIconGroup(Search, 286, 24, 18, '#34d399')}
    <text x="295" y="56" text-anchor="middle" fill="#d1fae5" font-size="8.8" font-weight="800">FTS5 ENGINE</text>
    <text x="295" y="74" text-anchor="middle" fill="#6ee7b7" font-size="7.5" font-family="monospace">trigram / unicode61</text>
    <text x="295" y="90" text-anchor="middle" fill="#a7f3d0" font-size="7.5" font-family="monospace">LSM %_data / %_idx</text>
    <text x="295" y="106" text-anchor="middle" fill="#e2e8f0" font-size="7.5" font-family="monospace">Posting Lists</text>
    ${svgPill(295, 136, 90, 16, 'Okapi BM25 Rank', '#064e3b', '#34d399')}
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
