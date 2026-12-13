import { Cpu, HardDrive, MemoryStick, Network } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const cpuMemoryBusHardwarePart: VisualPartSpec = {
  id: 'cpu-memory-bus-hardware',
  title: 'Bare-Metal Hardware Bus: CPU, RAM, NVMe & NIC',
  layer: 'os',
  purpose: 'Shows where agent data lives physically: DPAPI keys in RAM, -shm mmap in L3/DDR5, -wal on NVMe, SSE on NIC.',
  realityNote: 'CPU Cache L1-L3 <-> DDR5 RAM (Heap + -shm) <-> PCIe 5.0 Root <-> NVMe Queue (fsync) & NIC TLS.',
  accent: '#f59e0b',
  renderSvgBody: () => `
    ${svgPanel(8, 14, 96, 142, '#0f172a', '#f59e0b', { topStripe: '#f59e0b', cls: 'vc-part' })}
    ${lucideIconGroup(Cpu, 44, 24, 22, '#f59e0b')}
    <text x="56" y="60" text-anchor="middle" fill="#fde68a" font-size="9" font-weight="800">CPU CORES</text>
    <text x="56" y="78" text-anchor="middle" fill="#e7e5e4" font-size="7.5" font-family="monospace">L1/L2/L3 Cache</text>
    <text x="56" y="94" text-anchor="middle" fill="#fbbf24" font-size="7.5" font-family="monospace">Ring 0 Syscall</text>
    ${svgPill(56, 134, 72, 16, 'VT-x / KVM', '#451a03', '#f59e0b')}

    ${svgPipeConduit(106, 84, 128, 84, '#38bdf8', { cls: 'vc-flow' })}

    ${svgPanel(130, 14, 102, 142, '#172554', '#38bdf8', { topStripe: '#38bdf8', cls: 'vc-assemble' })}
    ${lucideIconGroup(MemoryStick, 169, 24, 22, '#38bdf8')}
    <text x="181" y="60" text-anchor="middle" fill="#e0f2fe" font-size="9" font-weight="800">DDR5 RAM</text>
    <text x="181" y="78" text-anchor="middle" fill="#7dd3fc" font-size="7.5" font-family="monospace">Keychain Secret</text>
    <text x="181" y="94" text-anchor="middle" fill="#7dd3fc" font-size="7.5" font-family="monospace">.db-shm mmap</text>
    <text x="181" y="110" text-anchor="middle" fill="#bae6fd" font-size="7.5" font-family="monospace">ConPTY RingBuf</text>
    ${svgPill(181, 136, 80, 16, 'PCIe 5.0 DMA', '#0c4a6e', '#38bdf8')}

    ${svgPipeConduit(234, 52, 258, 52, '#60a5fa', { cls: 'vc-flow' })}
    ${svgPipeConduit(234, 114, 258, 114, '#34d399', { cls: 'vc-flow' })}

    ${svgPanel(260, 14, 92, 66, '#0b1220', '#60a5fa', { cls: 'vc-pulse' })}
    ${lucideIconGroup(HardDrive, 296, 22, 18, '#60a5fa')}
    <text x="306" y="54" text-anchor="middle" fill="#dbeafe" font-size="8.5" font-weight="700">NVMe SSD</text>
    <text x="306" y="68" text-anchor="middle" fill="#93c5fd" font-size="7.3" font-family="monospace">-wal fsync</text>

    ${svgPanel(260, 90, 92, 66, '#052e16', '#34d399', { cls: 'vc-pulse' })}
    ${lucideIconGroup(Network, 296, 98, 18, '#34d399')}
    <text x="306" y="130" text-anchor="middle" fill="#d1fae5" font-size="8.5" font-weight="700">NIC / TLS</text>
    <text x="306" y="144" text-anchor="middle" fill="#6ee7b7" font-size="7.3" font-family="monospace">HTTPS SSE</text>
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
