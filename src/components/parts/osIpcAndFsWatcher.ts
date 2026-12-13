import { BellRing, FileCode2, HardDrive, Network } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const osIpcAndFsWatcherPart: VisualPartSpec = {
  id: 'os-ipc-fs-watcher',
  title: 'Named Pipe IPC & Kernel FS Watcher Ring',
  layer: 'os',
  purpose: 'Decouples IDE/Harness IPC over pipes and pushes kernel disk-change events without polling.',
  realityNote: 'ReadDirectoryChangesW (Win32) / inotify (Linux) streams inode deltas straight to LSP & Tree-sitter.',
  accent: '#f59e0b',
  renderSvgBody: () => `
    ${svgPanel(10, 16, 94, 60, '#0f172a', '#38bdf8', { cls: 'vc-part' })}
    ${lucideIconGroup(FileCode2, 46, 24, 20, '#38bdf8')}
    <text x="57" y="58" text-anchor="middle" fill="#e0f2fe" font-size="9" font-weight="700">IDE UI / LSP</text>

    ${svgPanel(10, 94, 94, 60, '#0f172a', '#f59e0b', { cls: 'vc-part' })}
    ${lucideIconGroup(HardDrive, 46, 102, 20, '#f59e0b')}
    <text x="57" y="136" text-anchor="middle" fill="#fde68a" font-size="9" font-weight="700">NVMe Disk</text>

    ${svgPipeConduit(106, 46, 144, 46, '#38bdf8', { cls: 'vc-flow' })}
    ${svgPipeConduit(106, 124, 144, 124, '#f59e0b', { dashed: true, cls: 'vc-flow' })}

    ${svgPanel(146, 16, 104, 138, '#1e293b', '#f59e0b', { topStripe: '#f59e0b', cls: 'vc-assemble' })}
    ${lucideIconGroup(Network, 164, 28, 20, '#38bdf8')}
    ${lucideIconGroup(BellRing, 210, 28, 20, '#f59e0b')}
    <text x="198" y="64" text-anchor="middle" fill="#f8fafc" font-size="9" font-weight="700">OS Kernel Ring</text>
    <text x="198" y="84" text-anchor="middle" fill="#7dd3fc" font-size="8" font-family="monospace">\\\\.\\pipe\\agent</text>
    <text x="198" y="102" text-anchor="middle" fill="#fbbf24" font-size="8" font-family="monospace">ReadDirChangesW</text>
    <text x="198" y="116" text-anchor="middle" fill="#fbbf24" font-size="8" font-family="monospace">inotify_event</text>
    ${svgPill(198, 138, 86, 16, 'Zero Polling', '#451a03', '#f59e0b')}

    ${svgPipeConduit(252, 84, 272, 84, '#a78bfa', { cls: 'vc-flow' })}

    ${svgPanel(274, 34, 76, 102, '#1e1b4b', '#a78bfa', { topStripe: '#a78bfa', cls: 'vc-pulse' })}
    <text x="312" y="72" text-anchor="middle" fill="#ede9fe" font-size="9.5" font-weight="700">Harness</text>
    <text x="312" y="90" text-anchor="middle" fill="#c4b5fd" font-size="8" font-family="monospace">Re-Index</text>
    <text x="312" y="104" text-anchor="middle" fill="#c4b5fd" font-size="8" font-family="monospace">+ Re-Check</text>
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
