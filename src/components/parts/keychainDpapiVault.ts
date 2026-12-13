import { KeyRound, Lock, ShieldAlert, ShieldCheck } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const keychainDpapiVaultPart: VisualPartSpec = {
  id: 'keychain-dpapi-vault',
  title: 'OS Keychain / DPAPI Hydration & TLS Wall',
  layer: 'os',
  purpose: 'Decrypts machine-bound credentials (DPAPI / Keychain / libsecret) in Host RAM and strips them before sandbox spawn.',
  realityNote: 'Disk encrypted blob -> CryptUnprotectData -> Host RAM Header -> Outbound TLS only.',
  accent: '#f59e0b',
  renderSvgBody: () => `
    ${svgPanel(10, 16, 86, 138, '#0f172a', '#f59e0b', { topStripe: '#f59e0b', cls: 'vc-part' })}
    ${lucideIconGroup(Lock, 41, 30, 22, '#f59e0b')}
    <text x="53" y="68" text-anchor="middle" fill="#fde68a" font-size="9" font-weight="700">Disk Vault</text>
    <text x="53" y="86" text-anchor="middle" fill="#94a3b8" font-size="7.8" font-family="monospace">DPAPI Blob</text>
    <text x="53" y="100" text-anchor="middle" fill="#94a3b8" font-size="7.8" font-family="monospace">macOS Keychain</text>
    <text x="53" y="114" text-anchor="middle" fill="#94a3b8" font-size="7.8" font-family="monospace">libsecret D-Bus</text>
    ${svgPill(53, 138, 68, 16, 'At-Rest Enc', '#451a03', '#f59e0b')}

    ${svgPipeConduit(98, 84, 120, 84, '#facc15', { cls: 'vc-flow' })}

    ${svgPanel(122, 16, 108, 138, '#172554', '#60a5fa', { topStripe: '#60a5fa', cls: 'vc-assemble' })}
    ${lucideIconGroup(KeyRound, 164, 30, 24, '#facc15')}
    <text x="176" y="68" text-anchor="middle" fill="#dbeafe" font-size="9" font-weight="700">Host RAM Token</text>
    <rect x="132" y="78" width="88" height="22" rx="4" fill="#0f172a" stroke="#34d399" />
    <text x="176" y="93" text-anchor="middle" fill="#6ee7b7" font-size="8" font-family="monospace">CryptUnprotect()</text>
    ${svgPill(176, 138, 88, 16, 'Bearer Header', '#1e3a8a', '#60a5fa')}

    ${svgPipeConduit(232, 48, 260, 48, '#34d399', { cls: 'vc-flow' })}
    ${svgPanel(262, 16, 88, 62, '#052e16', '#34d399', { cls: 'vc-pulse' })}
    ${lucideIconGroup(ShieldCheck, 296, 24, 18, '#34d399')}
    <text x="306" y="56" text-anchor="middle" fill="#a7f3d0" font-size="8.5" font-weight="700">TLS Outbound</text>
    <text x="306" y="69" text-anchor="middle" fill="#6ee7b7" font-size="7.5" font-family="monospace">LLM API Only</text>

    <line x1="246" y1="88" x2="246" y2="154" stroke="#fb7185" stroke-width="3" stroke-dasharray="4 3" />
    ${svgPanel(262, 92, 88, 62, '#4c0519', '#fb7185', { dashed: true, cls: 'vc-part' })}
    ${lucideIconGroup(ShieldAlert, 296, 100, 18, '#fb7185')}
    <text x="306" y="132" text-anchor="middle" fill="#fecdd3" font-size="8.5" font-weight="700">Sandbox Env</text>
    <text x="306" y="145" text-anchor="middle" fill="#fda4af" font-size="7.5" font-family="monospace">STRIPPED (0 Key)</text>
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
