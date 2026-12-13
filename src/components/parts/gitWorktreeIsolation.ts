import { GitBranch, GitMerge, FolderGit2 } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const gitWorktreeIsolationPart: VisualPartSpec = {
  id: 'git-worktree-isolation',
  title: 'Swarm Git Worktree Isolation & Merge',
  layer: 'os',
  purpose: 'Allocates separate checked-out worktree directories sharing one .git object store so parallel writers never collide.',
  realityNote: 'git worktree add creates isolated working trees per writer; Coordinator merges verified branch.',
  accent: '#f472b6',
  renderSvgBody: () => `
    ${svgPanel(10, 42, 78, 86, '#0f172a', '#94a3b8', { topStripe: '#94a3b8', cls: 'vc-part' })}
    ${lucideIconGroup(FolderGit2, 38, 54, 22, '#f472b6')}
    <text x="49" y="92" text-anchor="middle" fill="#f1f5f9" font-size="9" font-weight="700">.git Store</text>
    <text x="49" y="108" text-anchor="middle" fill="#94a3b8" font-size="8" font-family="monospace">HEAD ref</text>

    <g class="vc-flow">
      <path d="M90 85 C112 85, 112 32, 134 32" stroke="#38bdf8" stroke-width="2" fill="none" />
      <path d="M90 85 L134 85" stroke="#f472b6" stroke-width="2" fill="none" />
      <path d="M90 85 C112 85, 112 138, 134 138" stroke="#34d399" stroke-width="2" fill="none" />
    </g>

    <g class="vc-assemble">
      ${svgPanel(134, 14, 134, 36, '#0c4a6e', '#38bdf8')}
      ${lucideIconGroup(GitBranch, 142, 23, 16, '#38bdf8')}
      <text x="210" y="36" text-anchor="middle" fill="#e0f2fe" font-size="8.8" font-family="monospace">research (inherit RO)</text>

      ${svgPanel(134, 67, 134, 36, '#500724', '#f472b6')}
      ${lucideIconGroup(GitBranch, 142, 76, 16, '#f472b6')}
      <text x="210" y="89" text-anchor="middle" fill="#fce7f3" font-size="8.8" font-family="monospace">coder (wt/pkce RW)</text>

      ${svgPanel(134, 120, 134, 36, '#064e3b', '#34d399')}
      ${lucideIconGroup(GitBranch, 142, 129, 16, '#34d399')}
      <text x="210" y="142" text-anchor="middle" fill="#d1fae5" font-size="8.8" font-family="monospace">verifier (test clone)</text>
    </g>

    <path class="vc-flow" d="M270 32 L292 85 M270 85 L292 85 M270 138 L292 85" stroke="#34d399" stroke-width="2" />

    ${svgPanel(292, 46, 58, 78, '#052e16', '#34d399', { cls: 'vc-pulse' })}
    ${lucideIconGroup(GitMerge, 310, 56, 22, '#34d399')}
    <text x="321" y="94" text-anchor="middle" fill="#a7f3d0" font-size="9" font-weight="700">Merge</text>
    ${svgPill(321, 112, 46, 14, 'Clean', '#064e3b', '#34d399')}
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
