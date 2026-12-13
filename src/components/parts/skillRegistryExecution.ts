import { FileCode2, Play, ShieldCheck, Sparkles } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const skillRegistryExecutionPart: VisualPartSpec = {
  id: 'skill-registry-execution',
  title: 'Self-Authoring Skill Compilation & Sandbox Dry-Run',
  layer: 'sandbox',
  purpose: 'Shows how an agent authors SKILL.md + executable scripts, tests them inside a VM, and registers them permanently.',
  realityNote: 'Pattern Detected -> Write SKILL.md + audit.py -> Dry-Run inside Sandbox -> Approval Gate -> Skill Registry.',
  accent: '#a3e635',
  renderSvgBody: () => `
    ${svgPanel(8, 22, 82, 126, '#1a2e05', '#a3e635', { topStripe: '#a3e635', cls: 'vc-part' })}
    ${lucideIconGroup(Sparkles, 38, 34, 20, '#a3e635')}
    <text x="49" y="70" text-anchor="middle" fill="#ecfccb" font-size="8.8" font-weight="800">Author</text>
    <text x="49" y="88" text-anchor="middle" fill="#bef264" font-size="7.5" font-family="monospace">SKILL.md</text>
    <text x="49" y="102" text-anchor="middle" fill="#bef264" font-size="7.5" font-family="monospace">audit.py</text>
    ${svgPill(49, 126, 62, 15, 'Code Gen', '#365314', '#a3e635')}

    ${svgPipeConduit(92, 84, 114, 84, '#34d399', { cls: 'vc-flow' })}

    ${svgPanel(116, 22, 108, 126, '#022c22', '#34d399', { topStripe: '#34d399', cls: 'vc-assemble' })}
    ${lucideIconGroup(Play, 159, 34, 20, '#34d399')}
    <text x="170" y="70" text-anchor="middle" fill="#d1fae5" font-size="8.8" font-weight="800">VM Dry-Run</text>
    <text x="170" y="88" text-anchor="middle" fill="#6ee7b7" font-size="7.5" font-family="monospace">$ python audit.py</text>
    <text x="170" y="104" text-anchor="middle" fill="#a7f3d0" font-size="7.5" font-family="monospace">exit_code = 0</text>
    ${svgPill(170, 126, 76, 15, 'Verified PASS', '#064e3b', '#34d399')}

    ${svgPipeConduit(226, 84, 248, 84, '#fb7185', { cls: 'vc-flow' })}

    ${svgPanel(250, 22, 102, 126, '#0b1220', '#fb7185', { topStripe: '#fb7185', cls: 'vc-pulse' })}
    ${lucideIconGroup(ShieldCheck, 272, 34, 18, '#fb7185')}
    ${lucideIconGroup(FileCode2, 308, 34, 18, '#a3e635')}
    <text x="301" y="70" text-anchor="middle" fill="#fecdd3" font-size="8.8" font-weight="800">Gate &amp; Store</text>
    <text x="301" y="88" text-anchor="middle" fill="#bef264" font-size="7.5" font-family="monospace">skills/registry</text>
    <text x="301" y="104" text-anchor="middle" fill="#94a3b8" font-size="7.5" font-family="monospace">+ Cron Link</text>
    ${svgPill(301, 126, 80, 15, 'Reusable Tool', '#4c0519', '#fb7185')}
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
