/**
 * ============================================================================
 * MODULE: src/main.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Application bootstrapper & orchestrator uniting:
 *   1. `PlaybackFSM` (deterministic trace playback & deep-link parameters)
 *   2. Workspace Mode Switcher (`flow` | `lab` | `compare`)
 *   3. `SwimlaneView` (Auto-Focus 7-layer flow + Receiver/Processor/Sender)
 *   4. `MemoryGraphView` (HiDPI PixiJS Working Memory + Ingress Rail)
 *   5. `MainLabView` (full-stage Mechanism Lab) & `ComparePanel` (live side-by-side)
 *   6. Isolated `GuidedTour` (`#tour-root`), `GlossaryTooltip`, Modals & Inspector.
 * ============================================================================
 */

import './style.css';
import { parseDeepLinkParams, PlaybackFSM } from './core/playbackFsm';
import {
  clearCustomTrace,
  loadCustomTrace,
  loadThemePreference,
  saveCustomTrace,
  saveThemePreference
} from './core/storage';
import type { AgentTrace, ArchetypeId, MicroSimId } from './core/types';
import { validateAgentTrace } from './core/validator';
import { ExecutionFlowModal } from './execution/ExecutionFlowModal';
import { MemoryGraphView } from './graph/MemoryGraphView';
import { SwimlaneView } from './swimlane/SwimlaneView';
import { SystemsAtlasView } from './systems/SystemsAtlasView';
import { ComparePanel } from './ui/ComparePanel';
import { ComponentLibraryModal } from './ui/ComponentLibraryModal';
import { GlossaryTooltip } from './ui/GlossaryTooltip';
import { GuidedTour, type WorkspaceMode } from './ui/GuidedTour';
import { InspectorDrawer } from './ui/InspectorDrawer';
import { MainLabView } from './ui/MainLabView';
import { Toolbar } from './ui/Toolbar';
import { HarnessAnatomyView } from './visuals/HarnessAnatomyView';
import { LayerDeepDiveView } from './visuals/LayerDeepDiveView';

const PRESET_PATHS: Record<ArchetypeId, string> = {
  'agentic-ide': './traces/agentic-ide.json',
  'agent-coder': './traces/agent-coder.json',
  'automation-app': './traces/automation-app.json',
  'hermes-harness': './traces/hermes-harness.json',
  'agent-swarm': './traces/agent-swarm.json'
};

async function bootstrap(): Promise<void> {
  const fsm = new PlaybackFSM();
  let activeArchetype: ArchetypeId = 'agentic-ide';
  let activeMode: WorkspaceMode = 'flow';
  let theme = loadThemePreference();
  document.documentElement.setAttribute('data-theme', theme);

  const hudEl = document.getElementById('top-hud')!;
  const swimlaneEl = document.getElementById('swimlane-pane')!;
  const memoryEl = document.getElementById('memory-pane')!;
  const resizerEl = document.getElementById('pane-resizer')!;
  const mainLabEl = document.getElementById('main-lab-pane')!;
  const mainCompareEl = document.getElementById('main-compare-pane')!;
  const inspectorEl = document.getElementById('inspector-drawer')!;
  const overlayEl = document.getElementById('overlay-root')!;
  const tourEl = document.getElementById('tour-root')!;

  const componentLib = new ComponentLibraryModal(overlayEl);
  const systemsAtlas = new SystemsAtlasView(overlayEl, (compId) => componentLib.open(compId));
  const execFlowModal = new ExecutionFlowModal(overlayEl, (compId) => componentLib.open(compId));

  const mainLab = new MainLabView(
    mainLabEl,
    () => void switchWorkspaceMode('flow'),
    (compId) => componentLib.open(compId)
  );

  const comparePanel = new ComparePanel(
    mainCompareEl,
    (archId, stepIdx) => {
      void switchWorkspaceMode('flow');
      void loadArchetype(archId, stepIdx);
    },
    () => void switchWorkspaceMode('flow')
  );

  const openSimInMainLab = (simId: MicroSimId) => {
    void switchWorkspaceMode('lab');
    mainLab.selectSim(simId);
  };

  const anatomy = new HarnessAnatomyView(overlayEl, openSimInMainLab);

  const layerDeepDive = new LayerDeepDiveView(
    overlayEl,
    (compId) => componentLib.open(compId),
    (sysId) => systemsAtlas.open(sysId)
  );

  const inspector = new InspectorDrawer(inspectorEl, {
    onApplyCustomTrace: (trace: AgentTrace, rawJson: string) => {
      saveCustomTrace(activeArchetype, rawJson);
      fsm.loadTrace(trace, 0);
    },
    onResetPreset: () => {
      clearCustomTrace(activeArchetype);
      void loadArchetype(activeArchetype, 0);
    },
    onToggleOpen: () => {
      inspector.setOpen(!inspector.isOpen());
      toolbar.render(fsm.getSnapshot(), theme, inspector.isOpen());
    },
    onOpenMainLab: openSimInMainLab,
    onOpenCompare: () => void switchWorkspaceMode('compare')
  });

  const glossaryTooltip = new GlossaryTooltip(tourEl, openSimInMainLab);

  async function switchWorkspaceMode(nextMode: WorkspaceMode): Promise<void> {
    activeMode = nextMode;
    swimlaneEl.hidden = nextMode !== 'flow';
    resizerEl.hidden = nextMode !== 'flow';
    memoryEl.hidden = nextMode !== 'flow';
    mainLabEl.hidden = nextMode !== 'lab';
    mainCompareEl.hidden = nextMode !== 'compare';

    if (nextMode === 'lab') {
      const stepSim = fsm.getSnapshot().derived?.currentStep?.micro_sim;
      if (stepSim) {
        mainLab.selectSim(stepSim);
      } else {
        mainLab.render();
      }
    } else if (nextMode === 'compare') {
      await comparePanel.open(activeArchetype);
    }

    toolbar.setActiveMode(activeMode);
    toolbar.render(fsm.getSnapshot(), theme, inspector.isOpen());
  }

  const tour = new GuidedTour(
    tourEl,
    async (opts) => {
      if (opts.archetype && opts.archetype !== activeArchetype) {
        await loadArchetype(opts.archetype, opts.step ?? 0);
      } else if (opts.step !== undefined) {
        fsm.scrubTo(opts.step);
      }
      if (opts.mode && opts.mode !== activeMode) {
        await switchWorkspaceMode(opts.mode);
      }
      if (opts.openInspector !== undefined && inspector.isOpen() !== opts.openInspector) {
        inspector.setOpen(opts.openInspector);
        toolbar.render(fsm.getSnapshot(), theme, inspector.isOpen());
      }
    },
    () => {
      const snap = fsm.getSnapshot();
      const url = new URL(window.location.href);
      url.searchParams.set('trace', activeArchetype);
      url.searchParams.set('step', String(Math.max(0, snap.stepIndex)));
      url.searchParams.set('tour', '1');
      return url.toString();
    }
  );

  const toolbar = new Toolbar(hudEl, {
    onSelectArchetype: (id) => {
      void switchWorkspaceMode('flow');
      void loadArchetype(id, 0);
    },
    onSwitchMode: (mode) => void switchWorkspaceMode(mode),
    onPlayPause: () => {
      if (activeMode !== 'flow') void switchWorkspaceMode('flow');
      fsm.togglePlayPause();
    },
    onStepBack: () => {
      if (activeMode !== 'flow') void switchWorkspaceMode('flow');
      fsm.stepBackward();
    },
    onStepForward: () => {
      if (activeMode !== 'flow') void switchWorkspaceMode('flow');
      fsm.stepForward();
    },
    onReset: () => fsm.reset(),
    onJumpEnd: () => {
      const len = fsm.getSnapshot().trace?.steps.length ?? 1;
      fsm.scrubTo(len - 1);
    },
    onScrub: (idx) => fsm.scrubTo(idx),
    onCycleSpeed: () => fsm.cycleSpeed(),
    onApproveGate: () => fsm.approveGate(),
    onOpenAnatomy: () => anatomy.open(fsm.getSnapshot().derived?.currentStep?.harness_part),
    onOpenLibrary: () => componentLib.open(),
    onOpenSystems: () => systemsAtlas.open(),
    onOpenExecFlows: () => execFlowModal.open(),
    onStartTour: () => tour.start(0),
    onToggleTheme: () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', theme);
      saveThemePreference(theme);
      toolbar.render(fsm.getSnapshot(), theme, inspector.isOpen());
    },
    onToggleInspector: () => {
      inspector.setOpen(!inspector.isOpen());
      toolbar.render(fsm.getSnapshot(), theme, inspector.isOpen());
    }
  });

  const swimlaneView = new SwimlaneView(swimlaneEl, {
    onOpenMicroSim: openSimInMainLab,
    onOpenHarnessPart: (partId) => anatomy.open(partId),
    onExpandLayer: (layer) => layerDeepDive.open(layer),
    onOpenExternalSystem: (sysId) => systemsAtlas.open(sysId),
    onSelectNode: () => {
      inspector.setOpen(true);
      toolbar.render(fsm.getSnapshot(), theme, true);
    }
  });

  const memoryView = new MemoryGraphView(memoryEl, {
    onOpenComponent: (compId) => componentLib.open(compId),
    onExpandLayer: (layer) => layerDeepDive.open(layer)
  });

  fsm.subscribe((snapshot) => {
    toolbar.setActiveArchetype(activeArchetype);
    toolbar.setActiveMode(activeMode);
    toolbar.render(snapshot, theme, inspector.isOpen());
    swimlaneView.render(snapshot);
    memoryView.render(snapshot);
    inspector.render(snapshot);
  });

  async function loadArchetype(archetype: ArchetypeId, initialStep = 0): Promise<void> {
    activeArchetype = archetype;
    const saved = loadCustomTrace(archetype);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const res = validateAgentTrace(parsed);
        if (res.valid && res.trace) {
          fsm.loadTrace(res.trace, initialStep);
          return;
        }
      } catch {
        // Fallback to clean preset
      }
    }

    try {
      const resp = await fetch(PRESET_PATHS[archetype]);
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status} loading ${PRESET_PATHS[archetype]}`);
      }
      const json = await resp.json();
      const validation = validateAgentTrace(json);
      if (!validation.valid || !validation.trace) {
        fsm.reportError(`Invalid trace "${archetype}": ${validation.errors[0]}`);
        return;
      }
      fsm.loadTrace(validation.trace, initialStep);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load trace preset.';
      fsm.reportError(msg);
    }
  }

  let resizing = false;
  resizerEl.addEventListener('mousedown', () => {
    resizing = true;
    document.body.style.cursor = 'col-resize';
  });
  window.addEventListener('mousemove', (e) => {
    if (!resizing) return;
    const pct = Math.max(30, Math.min(75, (e.clientX / window.innerWidth) * 100));
    swimlaneEl.style.width = `${pct.toFixed(1)}%`;
  });
  window.addEventListener('mouseup', () => {
    if (resizing) {
      resizing = false;
      document.body.style.cursor = '';
    }
  });

  window.addEventListener('keydown', (e) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      fsm.stepForward();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      fsm.stepBackward();
    } else if (e.key === ' ') {
      e.preventDefault();
      fsm.togglePlayPause();
    } else if (e.key === 'Enter' && fsm.getSnapshot().status === 'GATE_WAITING') {
      e.preventDefault();
      fsm.approveGate();
    } else if (e.key.toLowerCase() === 'i') {
      inspector.setOpen(!inspector.isOpen());
      toolbar.render(fsm.getSnapshot(), theme, inspector.isOpen());
    } else if (e.key.toLowerCase() === 'c') {
      void switchWorkspaceMode(activeMode === 'compare' ? 'flow' : 'compare');
    } else if (e.key.toLowerCase() === 'l') {
      void switchWorkspaceMode(activeMode === 'lab' ? 'flow' : 'lab');
    } else if (e.key.toLowerCase() === 's') {
      systemsAtlas.open();
    } else if (e.key.toLowerCase() === 'e') {
      execFlowModal.open();
    } else if (e.key.toLowerCase() === 'p') {
      componentLib.open();
    } else if (e.key === '1') {
      void switchWorkspaceMode('flow');
      void loadArchetype('agentic-ide', 0);
    } else if (e.key === '2') {
      void switchWorkspaceMode('flow');
      void loadArchetype('agent-coder', 0);
    } else if (e.key === '3') {
      void switchWorkspaceMode('flow');
      void loadArchetype('automation-app', 0);
    } else if (e.key === '4') {
      void switchWorkspaceMode('flow');
      void loadArchetype('hermes-harness', 0);
    } else if (e.key === '5') {
      void switchWorkspaceMode('flow');
      void loadArchetype('agent-swarm', 0);
    }
  });

  const deep = parseDeepLinkParams();
  const initialArch: ArchetypeId =
    deep.trace && deep.trace in PRESET_PATHS ? (deep.trace as ArchetypeId) : 'agentic-ide';

  await loadArchetype(initialArch, deep.step ?? 0);

  if (deep.tour) {
    tour.start(0);
  }
  if (deep.concept) {
    glossaryTooltip.showByConceptId(deep.concept);
  }
}

void bootstrap();
