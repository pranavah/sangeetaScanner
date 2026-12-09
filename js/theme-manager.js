/**
 * Sangīta Studio — Appearance, Color Scheme & Light/Dark Mode Manager
 * Supports curated Carnatic palettes plus System, Day/Night, Light, and Dark modes.
 */

export const APPEARANCE_STORAGE_KEY = 'sangeeta_appearance_v1';

export const COLOR_SCHEMES = {
  sandalwood: {
    id: 'sandalwood',
    name: 'Sandalwood Amber',
    description: 'Warm tambura amber gold & rosewood / ivory parchment',
    swatchDark: '#e59a2c',
    swatchLight: '#b45309',
    metaBgDark: '#120e0b',
    metaBgLight: '#faf5ed',
  },
  peacock: {
    id: 'peacock',
    name: 'Mayura Peacock',
    description: 'Deep peacock sapphire & cerulean cyan / morning silk',
    swatchDark: '#38bdf8',
    swatchLight: '#0369a1',
    metaBgDark: '#0b121c',
    metaBgLight: '#f0f7fc',
  },
  veena_emerald: {
    id: 'veena_emerald',
    name: 'Vani Emerald',
    description: 'Concert forest jade & pale gold / botanical cream',
    swatchDark: '#34d399',
    swatchLight: '#047857',
    metaBgDark: '#0b1411',
    metaBgLight: '#f1f9f4',
  },
  kumkum_crimson: {
    id: 'kumkum_crimson',
    name: 'Kumkum & Gold',
    description: 'Deep temple burgundy & rose crimson / warm vermilion cream',
    swatchDark: '#fb7185',
    swatchLight: '#be123c',
    metaBgDark: '#160b0f',
    metaBgLight: '#fdf3f5',
  },
  lotus_plum: {
    id: 'lotus_plum',
    name: 'Kamala Lotus',
    description: 'Twilight plum & lotus lavender / soft blossom porcelain',
    swatchDark: '#c084fc',
    swatchLight: '#7e22ce',
    metaBgDark: '#130e19',
    metaBgLight: '#f7f3fc',
  },
  monochrome_ink: {
    id: 'monochrome_ink',
    name: 'Concert Ink (Paper)',
    description: 'High-contrast charcoal slate / crisp sheet-music paper',
    swatchDark: '#e2e8f0',
    swatchLight: '#1e293b',
    metaBgDark: '#111317',
    metaBgLight: '#f8fafc',
  },
};

export const COLOR_MODES = [
  { id: 'system', label: 'Auto · System' },
  { id: 'day_night', label: 'Auto · Day / Night' },
  { id: 'light', label: 'Light Mode' },
  { id: 'dark', label: 'Dark Mode' },
];

export const DEFAULT_APPEARANCE = {
  scheme: 'sandalwood',
  colorMode: 'system',
};

/**
 * Determine whether light or dark theme should be active given the mode setting.
 * For 'day_night', daytime is 06:00..17:59 local time ('light') and nighttime is 18:00..05:59 ('dark').
 */
export function resolveColorMode(colorMode, options = {}) {
  if (colorMode === 'light') return 'light';
  if (colorMode === 'dark') return 'dark';

  if (colorMode === 'day_night') {
    const now = options.date instanceof Date ? options.date : new Date();
    const hour = now.getHours();
    return hour >= 6 && hour < 18 ? 'light' : 'dark';
  }

  // Default / 'system'
  if (typeof options.systemPrefersDark === 'boolean') {
    return options.systemPrefersDark ? 'dark' : 'light';
  }
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'dark';
}

export function loadAppearancePrefs() {
  try {
    const raw = localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_APPEARANCE };
    const parsed = JSON.parse(raw);
    const scheme = COLOR_SCHEMES[parsed?.scheme] ? parsed.scheme : DEFAULT_APPEARANCE.scheme;
    const validModes = new Set(COLOR_MODES.map((m) => m.id));
    const colorMode = validModes.has(parsed?.colorMode) ? parsed.colorMode : DEFAULT_APPEARANCE.colorMode;
    return { scheme, colorMode };
  } catch {
    return { ...DEFAULT_APPEARANCE };
  }
}

export function saveAppearancePrefs(prefs) {
  const normalized = {
    scheme: COLOR_SCHEMES[prefs?.scheme] ? prefs.scheme : DEFAULT_APPEARANCE.scheme,
    colorMode: COLOR_MODES.some((m) => m.id === prefs?.colorMode)
      ? prefs.colorMode
      : DEFAULT_APPEARANCE.colorMode,
  };
  try {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // ignore storage quota failures
  }
  return normalized;
}

export function applyAppearance(prefs, doc = typeof document !== 'undefined' ? document : null, options = {}) {
  const schemeObj = COLOR_SCHEMES[prefs?.scheme] || COLOR_SCHEMES[DEFAULT_APPEARANCE.scheme];
  const colorMode = COLOR_MODES.some((m) => m.id === prefs?.colorMode)
    ? prefs.colorMode
    : DEFAULT_APPEARANCE.colorMode;
  const resolvedTheme = resolveColorMode(colorMode, options);

  if (doc?.documentElement) {
    doc.documentElement.dataset.scheme = schemeObj.id;
    doc.documentElement.dataset.theme = resolvedTheme;
    doc.documentElement.style.colorScheme = resolvedTheme;

    const metaTheme = doc.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        resolvedTheme === 'light' ? schemeObj.swatchLight : schemeObj.metaBgDark
      );
    }
  }

  return {
    scheme: schemeObj.id,
    schemeInfo: schemeObj,
    colorMode,
    resolvedTheme,
  };
}

/**
 * Bind UI selectors and live listeners (system theme + day/night clock + cross-tab sync).
 */
export function initAppearanceController(elements = {}) {
  const { schemeSelect, modeSelect, statusBadge, swatchEl, onChange } = elements;
  let current = loadAppearancePrefs();

  if (schemeSelect) {
    schemeSelect.innerHTML = '';
    for (const s of Object.values(COLOR_SCHEMES)) {
      schemeSelect.add(new Option(s.name, s.id));
    }
    schemeSelect.value = current.scheme;
  }

  if (modeSelect) {
    modeSelect.innerHTML = '';
    for (const m of COLOR_MODES) {
      modeSelect.add(new Option(m.label, m.id));
    }
    modeSelect.value = current.colorMode;
  }

  const syncUi = (applied) => {
    if (schemeSelect && schemeSelect.value !== applied.scheme) {
      schemeSelect.value = applied.scheme;
    }
    if (modeSelect && modeSelect.value !== applied.colorMode) {
      modeSelect.value = applied.colorMode;
    }
    if (swatchEl) {
      swatchEl.style.background =
        applied.resolvedTheme === 'light'
          ? applied.schemeInfo.swatchLight
          : applied.schemeInfo.swatchDark;
      swatchEl.title = `${applied.schemeInfo.name} (${applied.resolvedTheme})`;
    }
    if (statusBadge) {
      const icon = applied.resolvedTheme === 'light' ? '☀ Light' : '☾ Dark';
      if (applied.colorMode === 'day_night') {
        statusBadge.textContent = `${applied.resolvedTheme === 'light' ? 'Day' : 'Night'} · ${icon}`;
      } else if (applied.colorMode === 'system') {
        statusBadge.textContent = `System · ${icon}`;
      } else {
        statusBadge.textContent = icon;
      }
      statusBadge.title = `Active display: ${applied.schemeInfo.name} (${applied.resolvedTheme} theme)`;
    }
  };

  const refresh = () => {
    const applied = applyAppearance(current);
    syncUi(applied);
    if (typeof onChange === 'function') onChange(applied);
    return applied;
  };

  refresh();

  if (schemeSelect) {
    schemeSelect.addEventListener('change', (e) => {
      current = saveAppearancePrefs({ ...current, scheme: e.target.value });
      refresh();
    });
  }

  if (modeSelect) {
    modeSelect.addEventListener('change', (e) => {
      current = saveAppearancePrefs({ ...current, colorMode: e.target.value });
      refresh();
    });
  }

  // Live OS/browser dark/light change listener
  let mediaQuery = null;
  const onSystemChange = () => {
    if (current.colorMode === 'system') refresh();
  };
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', onSystemChange);
    }
  }

  // Live Day/Night clock check (every 60s + on tab focus)
  const dayNightInterval = setInterval(() => {
    if (current.colorMode === 'day_night') refresh();
  }, 60000);

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && current.colorMode === 'day_night') {
        refresh();
      }
    });
  }

  // Cross-tab sync (Studio <-> Script Help)
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === APPEARANCE_STORAGE_KEY) {
        current = loadAppearancePrefs();
        refresh();
      }
    });
  }

  return {
    getState: () => ({ ...current, resolvedTheme: resolveColorMode(current.colorMode) }),
    setScheme: (scheme) => {
      current = saveAppearancePrefs({ ...current, scheme });
      return refresh();
    },
    setColorMode: (colorMode) => {
      current = saveAppearancePrefs({ ...current, colorMode });
      return refresh();
    },
    destroy: () => {
      clearInterval(dayNightInterval);
      if (mediaQuery && typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', onSystemChange);
      }
    },
  };
}
