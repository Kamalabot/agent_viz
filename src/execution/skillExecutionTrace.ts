import type { ExecutionFlowTrace } from './execModels';

export const skillExecutionTraceFlow: ExecutionFlowTrace = {
  id: 'hermes-skill-run',
  title: 'Hermes Self-Authoring Skill Compilation & Execution',
  subtitle: 'Traces how Hermes turns a solved workflow into SKILL.md + script, verifies in sandbox, and commits.',
  accent: '#a3e635',
  linkedComponentId: 'skill-registry-execution',
  frames: [
    {
      depth: 0,
      fnName: 'sqliteFts5.sessionSearch("nginx 502")',
      subsystem: 'L7 SQLite FTS5 BM25',
      durationMs: 11,
      purpose: 'Recalls historical fix from %_data/%_idx inverted index without scanning full logs.',
      inputArgs: 'MATCH "nginx 502 upstream" LIMIT 2',
      returnVal: '[sess_nov_19: worker_connections=1024]',
      accent: '#60a5fa'
    },
    {
      depth: 1,
      fnName: 'skillForge.writeFiles("nginx_502_audit")',
      subsystem: 'L3 Hermes Skill Forge',
      durationMs: 18,
      purpose: 'Generates declarative SKILL.md frontmatter + deterministic scripts/audit.py.',
      inputArgs: 'dir="$HERMES_HOME/skills/nginx_502_audit"',
      returnVal: 'DraftSkillFiles(2)',
      accent: '#a3e635'
    },
    {
      depth: 2,
      fnName: 'modalSandbox.dryRun("python audit.py")',
      subsystem: 'L5 Remote Sandbox VM',
      durationMs: 280,
      purpose: 'Tests newly authored skill script in remote sandbox to guarantee exit code 0.',
      inputArgs: 'backend="modal", timeoutSec=30',
      returnVal: 'DryRunResult(PASS, exit=0)',
      accent: '#34d399'
    },
    {
      depth: 3,
      fnName: 'gateway.requestHumanApproval()',
      subsystem: 'L1/L3 Messaging Gate',
      durationMs: 950,
      purpose: 'Prompts operator over Telegram/Slack before activating recurring cron skill.',
      inputArgs: 'cron="0 * * * *", channel="telegram"',
      returnVal: 'OperatorApproved(true)',
      accent: '#fb7185'
    },
    {
      depth: 4,
      fnName: 'hermesStore.commitSkillAndShareGpt()',
      subsystem: 'L7 Skill Registry + RL',
      durationMs: 14,
      purpose: 'Registers skill in tool table, updates MEMORY.md, and exports ShareGPT RL row.',
      inputArgs: 'trajectoryFormat="sharegpt_v1"',
      returnVal: 'SkillActive + TrajectorySaved',
      accent: '#60a5fa'
    }
  ]
};
