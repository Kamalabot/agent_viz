import { Box, Cpu, Layers, ShieldCheck, Terminal } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const firecrackerSandboxVmPart: VisualPartSpec = {
  id: 'firecracker-sandbox-vm',
  title: 'Firecracker MicroVM + Jailer + overlay2 Sandbox',
  layer: 'sandbox',
  purpose: 'Enforces hardware-level guest kernel isolation via KVM, jailed host namespaces, cgroups v2, and seccomp-bpf.',
  realityNote: 'Docker overlay2 rootfs -> Jailer (ns/cgroups/seccomp) -> /dev/kvm -> Firecracker VMM (virtio-vsock) -> Guest Kernel.',
  accent: '#34d399',
  renderSvgBody: () => `
    ${svgPanel(8, 14, 96, 142, '#0f172a', '#60a5fa', { topStripe: '#60a5fa', cls: 'vc-part' })}
    ${lucideIconGroup(Layers, 44, 26, 20, '#60a5fa')}
    <text x="56" y="60" text-anchor="middle" fill="#dbeafe" font-size="8.8" font-weight="800">HOST JAILER</text>
    <text x="56" y="78" text-anchor="middle" fill="#93c5fd" font-size="7.5" font-family="monospace">overlay2 CoW</text>
    <text x="56" y="92" text-anchor="middle" fill="#93c5fd" font-size="7.5" font-family="monospace">Namespaces</text>
    <text x="56" y="106" text-anchor="middle" fill="#93c5fd" font-size="7.5" font-family="monospace">cgroups v2</text>
    <text x="56" y="120" text-anchor="middle" fill="#fca5a5" font-size="7.5" font-family="monospace">seccomp-bpf</text>
    ${svgPill(56, 140, 74, 15, 'Syscall Deny', '#1e3a8a', '#60a5fa')}

    ${svgPipeConduit(106, 84, 128, 84, '#f59e0b', { cls: 'vc-flow' })}

    ${svgPanel(130, 14, 98, 142, '#451a03', '#f59e0b', { topStripe: '#f59e0b', cls: 'vc-assemble' })}
    ${lucideIconGroup(Cpu, 168, 26, 20, '#f59e0b')}
    <text x="179" y="60" text-anchor="middle" fill="#fde68a" font-size="8.8" font-weight="800">/dev/kvm VMM</text>
    <text x="179" y="78" text-anchor="middle" fill="#fbbf24" font-size="7.5" font-family="monospace">Firecracker</text>
    <text x="179" y="94" text-anchor="middle" fill="#e7e5e4" font-size="7.5" font-family="monospace">virtio-vsock</text>
    <text x="179" y="108" text-anchor="middle" fill="#e7e5e4" font-size="7.5" font-family="monospace">virtio-block</text>
    ${svgPill(179, 140, 78, 15, '~125ms Boot', '#78350f', '#f59e0b')}

    ${svgPipeConduit(230, 84, 250, 84, '#34d399', { cls: 'vc-flow' })}

    ${svgPanel(252, 14, 100, 142, '#022c22', '#34d399', { topStripe: '#34d399', cls: 'vc-pulse' })}
    ${lucideIconGroup(Box, 274, 26, 18, '#34d399')}
    ${lucideIconGroup(Terminal, 310, 26, 18, '#6ee7b7')}
    <text x="302" y="60" text-anchor="middle" fill="#d1fae5" font-size="8.8" font-weight="800">GUEST KERNEL</text>
    <text x="302" y="80" text-anchor="middle" fill="#6ee7b7" font-size="7.8" font-family="monospace">Dedicated OS</text>
    <text x="302" y="96" text-anchor="middle" fill="#a7f3d0" font-size="7.8" font-family="monospace">$ pytest -vv</text>
    ${lucideIconGroup(ShieldCheck, 292, 106, 18, '#34d399')}
    ${svgPill(302, 140, 82, 15, 'HV Wall Safe', '#064e3b', '#34d399')}
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
