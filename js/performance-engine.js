import { MUSIC_FORMS } from './carnatic-data.js';
import { alignSwaraAndSahitya } from './notation-parser.js';

/**
 * Create a default performance configuration for a given form and parsed sections.
 */
export function createDefaultPerformanceConfig(formId, sections) {
  const form = MUSIC_FORMS[formId] || MUSIC_FORMS.varnam;
  const def = form.defaultPerformance || {};

  const sectionRepeats = {};
  const sectionSpeeds = {};
  for (const sec of sections) {
    if (sec.kind === 'pallavi') sectionRepeats[sec.id] = def.pallaviRepeats ?? def.defaultRepeats ?? 2;
    else if (sec.kind === 'anupallavi') sectionRepeats[sec.id] = def.anupallaviRepeats ?? def.defaultRepeats ?? 2;
    else if (sec.kind === 'muktayi_swaram') sectionRepeats[sec.id] = def.muktayiRepeats ?? 1;
    else if (sec.kind === 'charanam') sectionRepeats[sec.id] = def.charanamRepeats ?? def.defaultRepeats ?? 2;
    else if (sec.kind === 'ettugada_swaram') sectionRepeats[sec.id] = def.ettugadaRepeats ?? 1;
    else if (sec.kind === 'chittaswaram') sectionRepeats[sec.id] = def.chittaswaramRepeats ?? 1;
    else sectionRepeats[sec.id] = def.defaultRepeats ?? 2;

    sectionSpeeds[sec.id] = def.mode === 'trikala' ? 'trikala' : 1;
  }

  return {
    formId,
    mode: def.mode || 'sequential', // 'varnam' | 'kirtanam' | 'trikala' | 'sequential' | 'custom'
    returnToPallaviAfterMuktayi: def.returnToPallaviAfterMuktayi ?? true,
    returnToPallaviAfterAnupallavi: def.returnToPallaviAfterAnupallavi ?? true,
    returnToPallaviAfterCharanam: def.returnToPallaviAfterCharanam ?? true,
    interleaveCharanam: def.interleaveCharanam ?? true,
    pallaviReturnRepeats: 1,
    charanamReturnRepeats: def.charanamReturnRepeats ?? 1,
    trikalaSpeeds: def.trikalaSpeeds ? [...def.trikalaSpeeds] : [1, 2, 4],
    trikalaScope: 'per_section', // 'per_section' | 'whole_piece'
    sectionRepeats,
    sectionSpeeds,
    customSteps: [],
    customFormatId: '',
    customFormatName: '',
  };
}

let customStepSeq = 1;
function nextCustomStepId() {
  return `cstep-${Date.now().toString(36)}-${customStepSeq++}`;
}

function normalizeSectionTitle(title) {
  return String(title || '').trim().toLowerCase();
}

/**
 * Create a drag-and-drop custom step descriptor for a parsed section.
 */
export function buildCustomStepFromSection(sec, sections = [], overrides = {}) {
  const sameKind = sections.filter((s) => s.kind === sec.kind);
  const kindOccurrenceIndex = Math.max(0, sameKind.findIndex((s) => s.id === sec.id));
  return {
    id: overrides.id || nextCustomStepId(),
    sectionId: sec.id,
    sectionKind: sec.kind || '',
    kindOccurrenceIndex: overrides.kindOccurrenceIndex ?? kindOccurrenceIndex,
    sectionTitle: sec.title,
    repeats: Number.isFinite(Number(overrides.repeats)) ? Math.max(1, Number(overrides.repeats)) : 1,
    speed: overrides.speed === 'trikala' ? 'trikala' : Number(overrides.speed) || 1,
    roleLabel: overrides.roleLabel ?? '',
  };
}

/**
 * Resolve a custom format step to a section in the active composition,
 * supporting both exact matches and cross-piece saved format reuse.
 */
export function resolveCustomStepSection(step, sections) {
  if (!step || !sections?.length) return null;
  const targetTitle = normalizeSectionTitle(step.sectionTitle);

  const exactIdTitle = sections.find(
    (s) => s.id === step.sectionId && (!targetTitle || normalizeSectionTitle(s.title) === targetTitle)
  );
  if (exactIdTitle) return exactIdTitle;

  if (targetTitle) {
    const byTitleAndKind = sections.find(
      (s) => normalizeSectionTitle(s.title) === targetTitle && (!step.sectionKind || s.kind === step.sectionKind)
    );
    if (byTitleAndKind) return byTitleAndKind;

    const byTitle = sections.find((s) => normalizeSectionTitle(s.title) === targetTitle);
    if (byTitle) return byTitle;
  }

  if (step.sectionKind) {
    const sameKind = sections.filter((s) => s.kind === step.sectionKind);
    if (sameKind.length) {
      const idx = Number.isInteger(step.kindOccurrenceIndex) ? step.kindOccurrenceIndex : 0;
      if (sameKind[idx]) return sameKind[idx];
      if (!targetTitle || idx === 0) return sameKind[0];
      return null;
    }
  }

  if (!step.sectionKind && step.sectionId) {
    return sections.find((s) => s.id === step.sectionId) || null;
  }
  return null;
}

/**
 * Collapse a standard performance plan (e.g. Varnam, Kirtanam, Trikala, Sequential)
 * into editable drag-and-drop custom steps.
 */
export function seedCustomStepsFromPlan(sections, baseConfig) {
  if (!sections || !sections.length) return [];
  const formDefaultMode = MUSIC_FORMS[baseConfig?.formId]?.defaultPerformance?.mode || 'sequential';
  const sourceMode =
    baseConfig?.mode && baseConfig.mode !== 'custom' ? baseConfig.mode : formDefaultMode;

  const tempPlan = buildPerformancePlan(sections, {
    ...baseConfig,
    mode: sourceMode,
  });

  const grouped = [];
  for (const item of tempPlan) {
    const cleanRole = (item.roleLabel || '').replace(/\s*·\s*[\d.]+x Speed$/, '').trim();
    const prev = grouped[grouped.length - 1];
    if (
      prev &&
      prev.sectionId === item.sectionId &&
      prev.speed === item.speedMultiplier &&
      prev.roleLabel === cleanRole
    ) {
      prev.repeats += 1;
    } else {
      const sec = sections.find((s) => s.id === item.sectionId) || {
        id: item.sectionId,
        kind: item.sectionKind,
        title: item.sectionTitle,
      };
      grouped.push(
        buildCustomStepFromSection(sec, sections, {
          repeats: 1,
          speed: item.speedMultiplier || 1,
          roleLabel: cleanRole,
        })
      );
    }
  }
  return grouped;
}

/**
 * Expand parsed sections + performanceConfig into an ordered list of playback steps.
 */
export function buildPerformancePlan(sections, config) {
  if (!sections || !sections.length) return [];

  const byKind = (kind) => sections.filter((s) => s.kind === kind);
  const firstByKind = (kind) => sections.find((s) => s.kind === kind) || null;
  const repeatsFor = (sec, fallback = 1) => {
    const val = config.sectionRepeats?.[sec.id];
    return Number.isFinite(val) && val >= 0 ? val : fallback;
  };
  const speedFor = (sec) => config.sectionSpeeds?.[sec.id] ?? 1;

  const rawSequence = [];

  const pushSection = (sec, count, roleLabel = '', forcedSpeed = null) => {
    if (!sec || count <= 0) return;
    const sp = forcedSpeed ?? speedFor(sec);
    if (sp === 'trikala') {
      const speeds = config.trikalaSpeeds?.length ? config.trikalaSpeeds : [1, 2, 4];
      for (const spd of speeds) {
        for (let r = 1; r <= count; r++) {
          rawSequence.push({
            section: sec,
            speedMultiplier: spd,
            repeatNumber: r,
            totalRepeats: count,
            roleLabel: `${roleLabel ? roleLabel + ' · ' : ''}${spd}x Speed`,
          });
        }
      }
    } else {
      const spd = Number(sp) || 1;
      for (let r = 1; r <= count; r++) {
        rawSequence.push({
          section: sec,
          speedMultiplier: spd,
          repeatNumber: r,
          totalRepeats: count,
          roleLabel,
        });
      }
    }
  };

  if (config.mode === 'varnam') {
    const pallavi = firstByKind('pallavi');
    const anupallavi = firstByKind('anupallavi');
    const muktayi = firstByKind('muktayi_swaram') || firstByKind('chittaswaram');
    const charanam = firstByKind('charanam');
    const ettugadas = byKind('ettugada_swaram');
    const handled = new Set([pallavi, anupallavi, muktayi, charanam, ...ettugadas].filter(Boolean));

    // Purvanga
    if (pallavi) pushSection(pallavi, repeatsFor(pallavi, 2), 'Purvanga');
    if (anupallavi) pushSection(anupallavi, repeatsFor(anupallavi, 2), 'Purvanga');
    if (muktayi) {
      pushSection(muktayi, repeatsFor(muktayi, 1), 'Purvanga');
      if (config.returnToPallaviAfterMuktayi !== false && pallavi) {
        pushSection(pallavi, config.pallaviReturnRepeats || 1, 'Return to Pallavi');
      }
    }

    // Uttaranga
    if (charanam) {
      pushSection(charanam, repeatsFor(charanam, 2), 'Uttaranga');
    }
    for (const ettu of ettugadas) {
      pushSection(ettu, repeatsFor(ettu, 1), 'Uttaranga');
      if (config.interleaveCharanam !== false && charanam) {
        pushSection(charanam, config.charanamReturnRepeats || 1, 'Return to Charanam');
      }
    }

    // Any extra unclassified sections
    for (const sec of sections) {
      if (!handled.has(sec)) {
        pushSection(sec, repeatsFor(sec, 1));
      }
    }
  } else if (config.mode === 'kirtanam') {
    const pallavi = firstByKind('pallavi');
    const anupallavi = firstByKind('anupallavi');
    const charanams = byKind('charanam');
    const chittaswaram = firstByKind('chittaswaram');
    const handled = new Set([pallavi, anupallavi, ...charanams, chittaswaram].filter(Boolean));

    if (pallavi) pushSection(pallavi, repeatsFor(pallavi, 2));
    if (anupallavi) {
      pushSection(anupallavi, repeatsFor(anupallavi, 2));
      if (config.returnToPallaviAfterAnupallavi && pallavi) {
        pushSection(pallavi, config.pallaviReturnRepeats || 1, 'Return to Pallavi');
      }
    }
    for (const ch of charanams) {
      pushSection(ch, repeatsFor(ch, 1));
      if (chittaswaram) {
        pushSection(chittaswaram, repeatsFor(chittaswaram, 1));
      }
      if (config.returnToPallaviAfterCharanam && pallavi) {
        pushSection(pallavi, config.pallaviReturnRepeats || 1, 'Concluding Pallavi');
      }
    }
    if (!charanams.length && chittaswaram) {
      pushSection(chittaswaram, repeatsFor(chittaswaram, 1));
    }
    for (const sec of sections) {
      if (!handled.has(sec)) pushSection(sec, repeatsFor(sec, 1));
    }
  } else if (config.mode === 'trikala' && config.trikalaScope === 'whole_piece') {
    const speeds = config.trikalaSpeeds?.length ? config.trikalaSpeeds : [1, 2, 4];
    for (const spd of speeds) {
      for (const sec of sections) {
        pushSection(sec, repeatsFor(sec, 1), `${spd}x Kaalam`, spd);
      }
    }
  } else if (config.mode === 'custom') {
    const steps = Array.isArray(config.customSteps) ? config.customSteps : [];
    let prevResolved = true;
    for (const step of steps) {
      const targetSec = resolveCustomStepSection(step, sections);
      if (!targetSec) {
        prevResolved = false;
        continue;
      }
      // Avoid orphan "Return to Charanam" when applying a multi-ettugada saved format to a shorter piece
      if (step.roleLabel === 'Return to Charanam' && !prevResolved) {
        prevResolved = false;
        continue;
      }
      const reps = Number.isFinite(Number(step.repeats)) && Number(step.repeats) > 0 ? Number(step.repeats) : 1;
      const spd = step.speed === 'trikala' ? 'trikala' : Number(step.speed) || 1;
      pushSection(targetSec, reps, step.roleLabel || 'Custom', spd);
      prevResolved = true;
    }
  } else {
    for (const sec of sections) {
      pushSection(sec, repeatsFor(sec, 1));
    }
  }

  // Flatten each step's lines into playable events
  let globalEventIndex = 0;
  return rawSequence.map((entry, stepIdx) => {
    const events = [];
    entry.section.lines.forEach((lineObj, lineIdx) => {
      const aligned = alignSwaraAndSahitya(lineObj);
      aligned.forEach((item, tokenIdx) => {
        if (item.type === 'bar' || item.type === 'space') return;
        const beatDuration = (item.duration || 1) / entry.speedMultiplier;
        events.push({
          ...item,
          sectionId: entry.section.id,
          lineIndex: lineIdx,
          tokenIndex: tokenIdx,
          globalEventIndex: globalEventIndex++,
          beatDuration,
          speedMultiplier: entry.speedMultiplier,
        });
      });
    });

    const totalBeats = events.reduce((sum, ev) => sum + ev.beatDuration, 0);
    return {
      stepIndex: stepIdx,
      sectionId: entry.section.id,
      sectionTitle: entry.section.title,
      sectionKind: entry.section.kind,
      roleLabel: entry.roleLabel,
      speedMultiplier: entry.speedMultiplier,
      repeatNumber: entry.repeatNumber,
      totalRepeats: entry.totalRepeats,
      totalBeats,
      events,
    };
  });
}
