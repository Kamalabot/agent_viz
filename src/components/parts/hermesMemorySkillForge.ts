import { BookOpen, Database, Search, Sparkles } from 'lucide';
import { lucideIconGroup } from '../../shapes/lucideBridge';
import { svgPanel, svgPill, svgPipeConduit } from '../../shapes/svgPrimitives';
import { playMechanicalAssembly } from '../../shapes/timelineChoreographer';
import type { VisualPartSpec } from '../types';

export const hermesMemorySkillForgePart: VisualPartSpec = {
  id: 'hermes-memory-skill-forge',
  title: 'Hermes MEMORY.md + FTS5 Pull + Skill Forge',
  layer: 'harness',
  purpose: 'Combines tiny pinned markdown state, on-demand SQLite FTS5 session_search, and self-authored skills.',
  realityNote: 'NousResearch/hermes-agent v1.0 avoids loading old logs until session_search runs; compiles workflows to SKILL.md.',
  accent: '#a3e635',
  renderSvgBody: () => `
    ${svgPanel(10, 16, 98, 138, '#1e1b4b', '#818cf8', { topStripe: '#818cf8', cls: 'vc-part' })}
    ${lucideIconGroup(BookOpen, 48, 28, 22, '#818cf8')}
    <text x="59" y="66" text-anchor="middle" fill="#e0e7ff" font-size="9.5" font-weight="700">MEMORY.md</text>
    <text x="59" y="82" text-anchor="middle" fill="#a5b4fc" font-size="8" font-family="monospace">+ USER.md</text>
    ${svgPill(59, 106, 76, 16, '950 tok Pin', '#312e81', '#818cf8')}
    <text x="59" y="138" text-anchor="middle" fill="#94a3b8" font-size="7.8" font-family="monospace">$HERMES_HOME</text>

    ${svgPipeConduit(110, 84, 128, 84, '#38bdf8', { dashed: true, cls: 'vc-flow' })}

    ${svgPanel(130, 16, 102, 138, '#0f172a', '#38bdf8', { topStripe: '#38bdf8', cls: 'vc-assemble' })}
    ${lucideIconGroup(Search, 152, 28, 20, '#38bdf8')}
    ${lucideIconGroup(Database, 190, 28, 20, '#60a5fa')}
    <text x="181" y="66" text-anchor="middle" fill="#e0f2fe" font-size="9" font-weight="700">session_search</text>
    <text x="181" y="84" text-anchor="middle" fill="#7dd3fc" font-size="8" font-family="monospace">SQLite FTS5</text>
    ${svgPill(181, 108, 80, 16, 'BM25 +680t', '#0c4a6e', '#38bdf8')}
    <text x="181" y="138" text-anchor="middle" fill="#94a3b8" font-size="7.8" font-family="monospace">Pull On-Demand</text>

    ${svgPipeConduit(234, 84, 250, 84, '#a3e635', { cls: 'vc-flow' })}

    ${svgPanel(252, 16, 98, 138, '#1a2e05', '#a3e635', { topStripe: '#a3e635', cls: 'vc-pulse' })}
    ${lucideIconGroup(Sparkles, 290, 28, 22, '#a3e635')}
    <text x="301" y="66" text-anchor="middle" fill="#ecfccb" font-size="9.5" font-weight="700">Skill Forge</text>
    <text x="301" y="84" text-anchor="middle" fill="#bef264" font-size="8" font-family="monospace">SKILL.md</text>
    <text x="301" y="98" text-anchor="middle" fill="#bef264" font-size="8" font-family="monospace">+ audit.py</text>
    ${svgPill(301, 120, 76, 16, 'Self-Tested', '#365314', '#a3e635')}
    <text x="301" y="144" text-anchor="middle" fill="#a3e635" font-size="7.5" font-family="monospace">ShareGPT RL</text>
  `,
  animateSvg: (svg) => {
    playMechanicalAssembly(svg);
  }
};
