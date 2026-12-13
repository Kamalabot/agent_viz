/**
 * ============================================================================
 * MODULE: src/core/storage.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Client-side `localStorage` persistence manager for user-edited custom traces,
 * dark/light theme preference, and collapsible layer states—enabling 100%
 * zero-server operation on GitHub Pages.
 * ============================================================================
 */

import type { ArchetypeId } from './types';

const CUSTOM_TRACE_PREFIX = 'agentviz_custom_trace_v2_';
const THEME_KEY = 'agentviz_theme';

/**
 * Saves a validated custom trace JSON string under its archetype slot.
 * Guards against `QuotaExceededError` or disabled browser storage.
 */
export function saveCustomTrace(archetype: ArchetypeId, rawJson: string): { ok: boolean; error?: string } {
  try {
    window.localStorage.setItem(`${CUSTOM_TRACE_PREFIX}${archetype}`, rawJson);
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to write to localStorage.';
    console.error('[AgentViz:Storage] Failed to save trace:', msg);
    return { ok: false, error: msg };
  }
}

/**
 * Loads a user-customized trace JSON string if present.
 */
export function loadCustomTrace(archetype: ArchetypeId): string | null {
  try {
    return window.localStorage.getItem(`${CUSTOM_TRACE_PREFIX}${archetype}`);
  } catch {
    return null;
  }
}

/**
 * Clears the custom override for `archetype`, restoring the built-in preset.
 */
export function clearCustomTrace(archetype: ArchetypeId): void {
  try {
    window.localStorage.removeItem(`${CUSTOM_TRACE_PREFIX}${archetype}`);
  } catch {
    // Ignore storage access errors in restricted private browsing modes.
  }
}

export function saveThemePreference(theme: 'dark' | 'light'): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Non-fatal
  }
}

export function loadThemePreference(): 'dark' | 'light' {
  try {
    return window.localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}
