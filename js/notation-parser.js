import { SCRIPTS, TALAS } from './carnatic-data.js';
import { transliterateSahityaText } from './indic-transliterator.js';

const DOT_ABOVE = '\u0307';
const DOT_BELOW = '\u0323';

export const GAMAKA_DEFS = {
  kampita: { id: 'kampita', syntax: '~', display: '~', name: 'Kampita (Oscillation)' },
  jaru_up: { id: 'jaru_up', syntax: '/', display: '↗', name: 'Eru Jaru (Slide Up)' },
  jaru_down: { id: 'jaru_down', syntax: '\\', display: '↘', name: 'Iraku Jaru (Slide Down)' },
  nokku: { id: 'nokku', syntax: '!', display: 'ˆ', name: 'Nokku / Spurita (Grace Accent)' },
};

const GAMAKA_BY_SYNTAX = {
  '~': 'kampita',
  '/': 'jaru_up',
  '\\': 'jaru_down',
  '!': 'nokku',
};

export const GATI_DEFS = {
  2: { id: 'dvitiya', divisor: 2, label: '2x', name: 'Dvitiya (2/beat)' },
  3: { id: 'tisra', divisor: 3, label: '3g', name: 'Tisra Gati (3/beat)' },
  4: { id: 'chatusra', divisor: 4, label: '4g', name: 'Chatusra Gati (4/beat)' },
  5: { id: 'khanda', divisor: 5, label: '5g', name: 'Khanda Gati (5/beat)' },
  7: { id: 'misra', divisor: 7, label: '7g', name: 'Misra Gati (7/beat)' },
  9: { id: 'sankeerna', divisor: 9, label: '9g', name: 'Sankeerna Gati (9/beat)' },
};

const GATI_KEYWORD_MAP = {
  2: 2, dvitiya: 2,
  3: 3, tisra: 3, tishra: 3,
  4: 4, chatusra: 4, chaturtha: 4,
  5: 5, khanda: 5,
  7: 7, misra: 7, mishra: 7,
  9: 9, sankeerna: 9, sankirna: 9,
};

const SEC_END = '(?=$|[:\\s.,\\-–—\\d()[\\]])';

const SECTION_PATTERNS = [
  { kind: 'anupallavi', regex: new RegExp(`^(?:#+\\s*)?(?:anupallavi|anu\\s*pallavi|a\\.?\\s*p\\.?|अनुपल्लवी|అనుపల్లవి|அனுபல்லவி|ಅನುಪಲ್ಲವಿ|അനുപല്ലവി)${SEC_END}[:\\s.-]*(.*)$`, 'i') },
  { kind: 'pallavi', regex: new RegExp(`^(?:#+\\s*)?(?:pallavi|p\\.?|पल्लवी|పల్లవి|பல்லவி|ಪಲ್ಲವಿ|പല്ലവി)${SEC_END}[:\\s.-]*(.*)$`, 'i') },
  { kind: 'muktayi_swaram', regex: new RegExp(`^(?:#+\\s*)?(?:muktayi\\s*swar(?:am|a)?|mukthayi\\s*swar(?:am|a)?|muktayi|मुक्तायी\\s*स्वरम्?|ముక్తాయి\\s*స్వరం?|முக்தாயி\\s*ஸ்வரம்?|ಮುಕ್ತಾಯಿ\\s*ಸ್ವರ(?:ಂ|ಮ್)?|മുക്തായി\\s*സ്വരം?)${SEC_END}[:\\s.-]*(.*)$`, 'i') },
  { kind: 'ettugada_swaram', regex: new RegExp(`^(?:#+\\s*)?(?:ettugada\\s*swar(?:am|a)?|ettugadai\\s*swar(?:am|a)?|ettugada|ettugadai|charana\\s*swar(?:am|a)?|swara\\s*sahitya|एत्तुगड\\s*स्वरम्?|ఎత్తుగడ\\s*స్వరం?|எத்துகட\\s*ஸ்வரம்?|ಎತ್ತುಗಡ\\s*ಸ್ವರ(?:ಂ|ಮ್)?|എത്തുഗഡ\\s*സ്വരം?)${SEC_END}[:\\s.-]*(.*)$`, 'i') },
  { kind: 'chittaswaram', regex: new RegExp(`^(?:#+\\s*)?(?:chitta\\s*swar(?:am|a)?|chittaswaram|चिट्टस्वरम्?|చిట్టస్వరం?|சிட்டஸ்வரம்?|ಚಿಟ್ಟಸ್ವರ(?:ಂ|ಮ್)?|ചിട്ടസ്വരം?)${SEC_END}[:\\s.-]*(.*)$`, 'i') },
  { kind: 'charanam', regex: new RegExp(`^(?:#+\\s*)?(?:charanam|charam|charana|c\\.?|चरणम्?|चरण|చరణం|చరణము|చరణ|சரணம்|சரண|ಚರಣಂ|ಚರಣ|ചരണം|ചരണ)${SEC_END}[:\\s.-]*(.*)$`, 'i') },
  { kind: 'verse', regex: new RegExp(`^(?:#+\\s*)?(?:sloka|shloka|viruttam|verse|chandas|exercise|varisai|alankaram|श्लोकः?|శ్లోకం?|செய்யுள்|ಶ್ಲೋಕ|ശ്ലോകം)${SEC_END}[:\\s.-]*(.*)$`, 'i') },
];

// Build reverse alias map across all scripts for multi-script swara recognition
const ALL_SCRIPT_ALIASES = (() => {
  const map = new Map();
  for (const [scriptId, script] of Object.entries(SCRIPTS)) {
    for (const [alias, base] of Object.entries(script.aliases)) {
      map.set(alias, { base, scriptId });
    }
  }
  return map;
})();

/**
 * Strip combining octave marks and return { clean, hasDotAbove, hasDotBelow, hasApostrophe }
 */
function inspectMarks(token) {
  let gamaka = null;
  for (const sym of ['~', '/', '\\', '!']) {
    if (token.includes(sym)) {
      gamaka = GAMAKA_BY_SYNTAX[sym];
      break;
    }
  }
  let hasDotAbove = token.includes(DOT_ABOVE) || token.includes("'") || token.includes('˙') || token.includes('*') || token.includes('^');
  let hasDotBelow = token.includes(DOT_BELOW) || token.includes('_');
  let clean = token
    .replace(/[\u0307\u0323'˙*^_~/\\!]/g, '')
    .trim();

  // Leading or trailing ASCII dot signals lower octave (.s, s., .S, S.)
  if (/^\.[A-Za-z\u0900-\u0D7F]/.test(clean)) {
    hasDotBelow = true;
    clean = clean.slice(1);
  }
  if (/[A-Za-z\u0900-\u0D7F0-9]\.$/.test(clean)) {
    hasDotBelow = true;
    clean = clean.slice(0, -1);
  }

  return { clean, hasDotAbove, hasDotBelow, gamaka };
}

/**
 * Parse a single swara token.
 * Follows user convention when capsMeansUpperOctave=true:
 *   - lowercase s, r, g, m, p, d, n -> Middle Octave (0)
 *   - UPPERCASE S, R, G, M, P, D, N -> Upper Octave (+1, dot above Ṡ)
 *   - Any note with dot (.s, s., .S, S., Ṣ) -> Lower Octave (-1, dot below Ṣ)
 * Returns null if not a recognized swara token.
 */
export function parseSwaraToken(rawToken, options = {}) {
  const { capsMeansUpperOctave = true } = options;
  if (!rawToken) return null;

  const { clean, hasDotAbove, hasDotBelow, gamaka } = inspectMarks(rawToken);
  if (!clean) return null;

  // Optional swarasthana number suffix e.g. R1, r2, g3, M2, D1, N2
  const romanMatch = clean.match(/^([srgmpdnSRGMPDN])([123])?$/);
  if (romanMatch) {
    const letter = romanMatch[1];
    const variant = romanMatch[2] || '';
    const base = letter.toUpperCase();
    const isUpper = letter === letter.toUpperCase() && letter !== letter.toLowerCase();

    let octave = 0;
    if (hasDotBelow) {
      octave = -1;
    } else if (hasDotAbove) {
      octave = 1;
    } else if (capsMeansUpperOctave && isUpper) {
      octave = 1;
    }

    return {
      type: 'swara',
      base,
      swarasthana: variant ? `${base}${variant}` : null,
      octave,
      ...(gamaka ? { gamaka } : {}),
      raw: rawToken,
    };
  }

  // Multi-character Roman deergha swaras: adding 'a' or 'i' (e.g., sa, ri, ga, ma, pa, da/dha, ni) = 2 beats
  const lower = clean.toLowerCase();
  if (['sa', 'si', 'ra', 'ri', 're', 'ga', 'gi', 'ma', 'mi', 'pa', 'pi', 'da', 'dha', 'di', 'na', 'ni'].includes(lower)) {
    const base = lower[0].toUpperCase();
    const isAllCaps = clean === clean.toUpperCase() && clean !== clean.toLowerCase();
    let octave = 0;
    if (hasDotBelow) octave = -1;
    else if (hasDotAbove || (capsMeansUpperOctave && isAllCaps)) octave = 1;
    return {
      type: 'swara',
      base,
      swarasthana: null,
      octave,
      deergha: true,
      ...(gamaka ? { gamaka } : {}),
      raw: rawToken,
    };
  }

  // Indian scripts (Devanagari, Telugu, Tamil, Kannada, Malayalam)
  // Check with optional variant digit e.g. रि2
  const indicMatch = clean.match(/^([\u0900-\u0D7F]+)([123])?$/);
  if (indicMatch) {
    const stem = indicMatch[1];
    const variant = indicMatch[2] || '';
    const hit = ALL_SCRIPT_ALIASES.get(stem);
    if (hit) {
      let octave = 0;
      if (hasDotBelow) octave = -1;
      else if (hasDotAbove) octave = 1;
      const indicDeerghaSet = new Set([
        'सा', 'री', 'रे', 'गा', 'मा', 'पा', 'धा', 'दा', 'नी',
        'సా', 'రీ', 'గా', 'మా', 'పా', 'దా', 'ధా', 'నీ',
        'ஸா', 'சா', 'ரீ', 'கா', 'மா', 'பா', 'தா', 'நீ',
        'ಸಾ', 'ರೀ', 'ಗಾ', 'ಮಾ', 'ಪಾ', 'ದಾ', 'ಧಾ', 'ನೀ',
        'സാ', 'രീ', 'ഗാ', 'മാ', 'പാ', 'ധാ', 'ദാ', 'നീ',
      ]);
      return {
        type: 'swara',
        base: hit.base,
        swarasthana: variant ? `${hit.base}${variant}` : null,
        octave,
        deergha: indicDeerghaSet.has(stem),
        ...(gamaka ? { gamaka } : {}),
        raw: rawToken,
      };
    }
  }

  return null;
}

/**
 * Return only the base swara glyph (plus optional 1/2/3 swarasthana) without combining octave dots,
 * so UI components can render crisp CSS-positioned upper/lower octave dots on Indic & Roman scripts.
 */
export function formatSwaraBaseDisplay(swaraNode, scriptId = 'roman') {
  if (!swaraNode || swaraNode.type !== 'swara') return swaraNode?.raw || '';
  const script = SCRIPTS[scriptId] || SCRIPTS.roman;
  let glyph = script.swaras[swaraNode.base] || swaraNode.base;
  if (swaraNode.swarasthana && swaraNode.swarasthana.length === 2) {
    glyph += swaraNode.swarasthana[1];
  }
  return glyph;
}

/**
 * Format a parsed swara into display text in the requested script.
 * Roman display shows:
 *   - Middle octave: S R G M P D N (normal)
 *   - Upper octave: Ṡ Ṙ Ġ Ṁ Ṗ Ḋ Ṅ (dot on top)
 *   - Lower octave: Ṣ Ṛ G̣ Ṃ P̣ Ḍ Ṇ (dot below)
 */
export function formatSwaraDisplay(swaraNode, scriptId = 'roman') {
  if (!swaraNode || swaraNode.type !== 'swara') return swaraNode?.raw || '';
  const glyph = formatSwaraBaseDisplay(swaraNode, scriptId);
  if (swaraNode.octave > 0) {
    return glyph + DOT_ABOVE;
  }
  if (swaraNode.octave < 0) {
    return glyph + DOT_BELOW;
  }
  return glyph;
}

/**
 * Format a swara back to editable text in the given script.
 * In Roman script (when capsMeansUpperOctave=true):
 *   - Middle octave -> lowercase (s r g m p d n)
 *   - Upper octave -> UPPERCASE (S R G M P D N)
 *   - Lower octave -> .s .r .g ...
 */
export function formatSwaraEditable(swaraNode, scriptId = 'roman', options = {}) {
  const { capsMeansUpperOctave = true } = options;
  if (!swaraNode || swaraNode.type !== 'swara') return swaraNode?.raw || '';
  const variant = swaraNode.swarasthana && swaraNode.swarasthana.length === 2 ? swaraNode.swarasthana[1] : '';
  const gamakaMark = swaraNode.gamaka ? (GAMAKA_DEFS[swaraNode.gamaka]?.syntax || '') : '';

  if (scriptId === 'roman') {
    const letter = swaraNode.base;
    if (swaraNode.octave < 0) {
      return '.' + letter.toLowerCase() + variant + gamakaMark;
    }
    if (swaraNode.octave > 0) {
      return (capsMeansUpperOctave ? (letter.toUpperCase() + variant) : (letter.toUpperCase() + DOT_ABOVE + variant)) + gamakaMark;
    }
    return (capsMeansUpperOctave ? (letter.toLowerCase() + variant) : (letter.toUpperCase() + variant)) + gamakaMark;
  }

  const script = SCRIPTS[scriptId] || SCRIPTS.roman;
  const glyph = script.swaras[swaraNode.base] || swaraNode.base;
  if (swaraNode.octave > 0) return glyph + variant + "'" + gamakaMark;
  if (swaraNode.octave < 0) return glyph + variant + '.' + gamakaMark;
  return glyph + variant + gamakaMark;
}

/**
 * Tokenize a single Swara line into rhythmic items (swara, sustain, bar, space).
 * Supports:
 *   - parentheses (...) or brackets [...] for faster subdivisions (2x/4x speed)
 *   - commas (,) for 1-unit sustain, semicolons (;) for 2-unit sustain
 *   - | / || bars
 *   - word spaces: space between multi-note clusters (e.g. "ggr, ssrr") or 2+ spaces ("  ")
 *     creates a zero-time visual gap { type: 'space' } linking phrases/words.
 */
export function tokenizeSwaraLine(line, options = {}) {
  const cleaned = line
    .replace(/^(?:swara|swaras|svara|स्वर|స్వరం|ஸ்வரம்|ಸ್ವರ|സ്വരം)\s*[:\-–]\s*/i, '')
    .trim();

  if (!cleaned) return [];

  // Split preserving (), [], |, ||, ,, ; and whitespace runs
  const rawParts = [];
  let i = 0;
  while (i < cleaned.length) {
    const ch = cleaned[i];
    if (/\s/.test(ch)) {
      let wsLen = 0;
      while (i < cleaned.length && /\s/.test(cleaned[i])) {
        wsLen++;
        i++;
      }
      rawParts.push({ kind: 'ws', len: wsLen });
      continue;
    }
    if (ch === '|') {
      if (cleaned[i + 1] === '|') {
        rawParts.push({ kind: 'tok', val: '||' });
        i += 2;
      } else {
        rawParts.push({ kind: 'tok', val: '|' });
        i++;
      }
      continue;
    }
    if (ch === ',' || ch === ';') {
      rawParts.push({ kind: 'tok', val: ch });
      i++;
      continue;
    }
    // Check explicit Gati / speed prefix before '(' or '[', e.g., 3:(s r g), tisra:(...), 5:[s r g m p]
    const gatiPrefixMatch = cleaned
      .slice(i)
      .match(/^(?:(2|3|4|5|7|9|dvitiya|tisra|tishra|chatusra|chaturtha|khanda|misra|mishra|sankeerna|sankirna)\s*:\s*)?(\(|\[)/i);
    if (gatiPrefixMatch) {
      const openCh = gatiPrefixMatch[2];
      const closeCh = openCh === '(' ? ')' : ']';
      const parenOffset = i + gatiPrefixMatch[0].length - 1;
      const endIdx = cleaned.indexOf(closeCh, parenOffset + 1);
      if (endIdx !== -1) {
        rawParts.push({ kind: 'tok', val: cleaned.slice(i, endIdx + 1) });
        i = endIdx + 1;
        continue;
      }
      // Unclosed '(' or '[' while user is still typing from keyboard: skip cleanly without stalling
      i = parenOffset + 1;
      continue;
    }
    if (ch === ')' || ch === ']') {
      i++;
      continue;
    }
    // Read token until whitespace or delimiter
    let j = i;
    while (j < cleaned.length && !/[\s|,;()[\]]/.test(cleaned[j])) {
      j++;
    }
    if (j === i) {
      i++;
      continue;
    }
    rawParts.push({ kind: 'tok', val: cleaned.slice(i, j) });
    i = j;
  }

  // Group consecutive note/sustain tokens that have NO whitespace between them (e.g. "ggr," or "s,.n.p")
  const chunks = [];
  let currentGroup = [];
  for (const p of rawParts) {
    if (p.kind === 'ws') {
      if (currentGroup.length) {
        chunks.push({ kind: 'group', parts: currentGroup });
        currentGroup = [];
      }
      chunks.push(p);
    } else if (p.val === '|' || p.val === '||') {
      if (currentGroup.length) {
        chunks.push({ kind: 'group', parts: currentGroup });
        currentGroup = [];
      }
      chunks.push({ kind: 'bar', val: p.val });
    } else {
      currentGroup.push(p.val);
    }
  }
  if (currentGroup.length) {
    chunks.push({ kind: 'group', parts: currentGroup });
  }

  // Count how many tokens each group expands to so we detect multi-note word clusters
  let groupSeq = 1;
  const emitSwaraWithDeergha = (out, parsed, baseDur, groupMeta, nextPartIsAttachedComma) => {
    const meta = groupMeta || {};
    out.push({ ...parsed, duration: baseDur, ...meta });
    if (parsed.deergha) {
      // ga -> g , (2 beats). If attached comma (ga,) -> g , , , (4 beats!)
      const extraSustains = nextPartIsAttachedComma ? 3 : 1;
      for (let s = 0; s < extraSustains; s++) {
        out.push({ type: 'sustain', duration: baseDur, raw: ',', ...meta });
      }
      return nextPartIsAttachedComma;
    }
    return false;
  };

  const expandGroup = (parts) => {
    const out = [];
    for (let pIdx = 0; pIdx < parts.length; pIdx++) {
      const part = parts[pIdx];
      if (part === ',') {
        out.push({ type: 'sustain', duration: 1, raw: ',' });
      } else if (part === ';') {
        out.push({ type: 'sustain', duration: 2, raw: ';' });
      } else if (
        /^(?:(?:2|3|4|5|7|9|dvitiya|tisra|tishra|chatusra|chaturtha|khanda|misra|mishra|sankeerna|sankirna)\s*:\s*)?(?:\(.*\)|\[.*\])$/i.test(part)
      ) {
        let explicitGati = null;
        let inner = part;
        const outerPrefixMatch = part.match(
          /^(2|3|4|5|7|9|dvitiya|tisra|tishra|chatusra|chaturtha|khanda|misra|mishra|sankeerna|sankirna)\s*:\s*[\(\[](.*)[\)\]]$/i
        );
        if (outerPrefixMatch) {
          explicitGati = GATI_KEYWORD_MAP[outerPrefixMatch[1].toLowerCase()] || null;
          inner = outerPrefixMatch[2].trim();
        } else {
          inner = part.slice(1, -1).trim();
          const innerPrefixMatch = inner.match(
            /^(2|3|4|5|7|9|dvitiya|tisra|tishra|chatusra|chaturtha|khanda|misra|mishra|sankeerna|sankirna)\s*:\s*(.*)$/i
          );
          if (innerPrefixMatch) {
            explicitGati = GATI_KEYWORD_MAP[innerPrefixMatch[1].toLowerCase()] || null;
            inner = innerPrefixMatch[2].trim();
          }
        }

        const rawSubWords = inner.includes(' ')
          ? inner.split(/\s+/).filter(Boolean)
          : [inner];
        const subTokens = [];
        for (const rw of rawSubWords) {
          if (rw === '|' || rw === '||' || rw === ',' || rw === ';') {
            subTokens.push(rw);
          } else if (parseSwaraToken(rw, options)) {
            subTokens.push(rw);
          } else {
            subTokens.push(...splitClusteredSwaras(rw, options));
          }
        }

        let unitCount = 0;
        const parsedSubs = subTokens.map((st) => {
          if (st === '|' || st === '||') {
            return { kind: 'bar', symbol: st };
          }
          if (st === ',' || st === ';') {
            unitCount += 1;
            return { kind: 'sustain', raw: st };
          }
          const parsed = parseSwaraToken(st, options);
          if (parsed) {
            unitCount += parsed.deergha ? 2 : 1;
            return { kind: 'swara', parsed };
          }
          return null;
        }).filter(Boolean);

        const divisor = explicitGati || Math.max(1, unitCount);
        const subDur = 1 / divisor;
        const gatiDef = GATI_DEFS[divisor];
        const gid = `g-${groupSeq++}`;
        const groupMeta = {
          grouped: true,
          gati: divisor,
          explicitGati: Boolean(explicitGati),
          groupId: gid,
          groupLabel: gatiDef ? gatiDef.label : `${divisor}x`,
        };

        for (let sIdx = 0; sIdx < parsedSubs.length; sIdx++) {
          const item = parsedSubs[sIdx];
          if (item.kind === 'bar') {
            out.push({ type: 'bar', symbol: item.symbol });
          } else if (item.kind === 'sustain') {
            out.push({ type: 'sustain', duration: subDur, raw: item.raw, ...groupMeta });
          } else {
            emitSwaraWithDeergha(out, item.parsed, subDur, groupMeta, false);
          }
        }
      } else {
        const parsed = parseSwaraToken(part, options);
        if (parsed) {
          const attachedComma = parts[pIdx + 1] === ',';
          const consumed = emitSwaraWithDeergha(out, parsed, 1, null, attachedComma);
          if (consumed) pIdx++;
        } else if (part === '-') {
          out.push({ type: 'sustain', duration: 1, raw: '-' });
        } else {
          const cluster = splitClusteredSwaras(part, options);
          if (cluster.length > 0 && cluster.every((c) => parseSwaraToken(c, options) || c === ',' || c === ';')) {
            for (let cIdx = 0; cIdx < cluster.length; cIdx++) {
              const c = cluster[cIdx];
              if (c === ',') out.push({ type: 'sustain', duration: 1, raw: ',' });
              else if (c === ';') out.push({ type: 'sustain', duration: 2, raw: ';' });
              else {
                const p = parseSwaraToken(c, options);
                if (p) {
                  const attachedComma = (cIdx === cluster.length - 1 && parts[pIdx + 1] === ',') || cluster[cIdx + 1] === ',';
                  const consumedClusterComma = p.deergha && cluster[cIdx + 1] === ',';
                  const consumedPartComma = p.deergha && cIdx === cluster.length - 1 && parts[pIdx + 1] === ',';
                  emitSwaraWithDeergha(out, p, 1, null, attachedComma);
                  if (consumedClusterComma) cIdx++;
                  if (consumedPartComma) pIdx++;
                }
              }
            }
          }
        }
      }
    }
    return out;
  };

  const items = [];
  for (let idx = 0; idx < chunks.length; idx++) {
    const ch = chunks[idx];
    if (ch.kind === 'bar') {
      // Remove trailing space immediately before a barline
      if (items.length && items[items.length - 1].type === 'space') items.pop();
      items.push({ type: 'bar', symbol: ch.val });
      continue;
    }
    if (ch.kind === 'ws') {
      const prev = chunks[idx - 1];
      const next = chunks[idx + 1];
      if (!prev || !next || prev.kind === 'bar' || next.kind === 'bar') continue;
      const prevExpanded = prev.kind === 'group' ? expandGroup(prev.parts) : [];
      const nextExpanded = next.kind === 'group' ? expandGroup(next.parts) : [];
      const prevBeats = prevExpanded.reduce((s, x) => s + (x.duration || 0), 0);
      const nextBeats = nextExpanded.reduce((s, x) => s + (x.duration || 0), 0);
      // Word space if 2+ spaces OR space between multi-beat clusters (e.g. "ggr, ssrr"),
      // but NOT a single space before a 1-beat speed group like "(r g m p)"
      if (ch.len >= 2 || (prevExpanded.length > 1 && prevBeats > 1) || (nextExpanded.length > 1 && nextBeats > 1)) {
        if (items.length && items[items.length - 1].type !== 'space' && items[items.length - 1].type !== 'bar') {
          items.push({ type: 'space' });
        }
      }
      continue;
    }
    if (ch.kind === 'group') {
      const expanded = expandGroup(ch.parts);
      items.push(...expanded);
    }
  }

  return items;
}

/**
 * Splits a compact string like ".srgM" or "సరిగమ" into individual swara strings.
 */
function splitClusteredSwaras(str, options) {
  const result = [];
  // Supports Roman & Indic swaras + optional deergha vowels + optional swarasthana (1/2/3) + optional octave dot/apostrophe & gamaka (~, /, \, !)
  const safeRegex = /\.[A-Za-z](?:[hH]?[aAiIeE])?[123]?[~\/\\!]?|[A-Za-z](?:[hH]?[aAiIeE])?[123]?(?:[\u0307\u0323'.˙*^_]?[~\/\\!]?|[~\/\\!][\u0307\u0323'.˙*^_]?)|\.[\u0900-\u0D7F][\u0307\u0323]?[\u093E-\u094D\u0BBE-\u0BCD\u0C3E-\u0C4D\u0CBE-\u0CCD\u0D3E-\u0D4D]?[123]?[~\/\\!]?|[\u0900-\u0D7F][\u0307\u0323]?[\u093E-\u094D\u0BBE-\u0BCD\u0C3E-\u0C4D\u0CBE-\u0CCD\u0D3E-\u0D4D]?[123]?(?:[\u0307\u0323'.˙*^_]?[~\/\\!]?|[~\/\\!][\u0307\u0323'.˙*^_]?)|,|;/g;
  let m;
  while ((m = safeRegex.exec(str)) !== null) {
    if (m[0]) result.push(m[0]);
    if (m.index === safeRegex.lastIndex) safeRegex.lastIndex++;
  }
  return result.length ? result : [str];
}

/**
 * Tokenize a Sahitya (lyric) line into beat-aligned syllable objects:
 *   { text: string, wordEnd: boolean, continued: boolean }
 * Supports:
 *   - Hyphen/comma/period/tilde-joined syllables within one word separated by spaces:
 *     e.g. "Nin,nu, ko,ri," or "Nin.nu. ko.ri." or "lam-bo da-ra"
 *   - Comma (,) and period (.) both mean continuation of the previous note/syllable.
 *   - Double-space separated word groups: e.g. "Nin - nu -   ko - ri -"
 */
export function tokenizeSahityaLine(line) {
  const cleaned = line
    .replace(/^(?:sahitya|sahityam|lyric|lyrics|साहित्य|సాహిత్యం|ஸாஹித்யம்|சாகித்யம்|ಸಾಹಿತ್ಯ|സാഹിത്യം)\s*[:\-–]\s*/i, '')
    .trim();
  if (!cleaned) return [];

  // Tokenize preserving whitespace lengths and ignoring bar markers
  const parts = [];
  const regex = /(\s+)|(\|\|?)|([^\s|]+)/g;
  let m;
  while ((m = regex.exec(cleaned)) !== null) {
    if (m[1]) parts.push({ kind: 'ws', len: m[1].length });
    else if (m[2]) parts.push({ kind: 'bar' });
    else if (m[3]) parts.push({ kind: 'word', val: m[3] });
  }

  const syllables = [];
  for (let idx = 0; idx < parts.length; idx++) {
    const part = parts[idx];
    if (part.kind !== 'word') continue;

    // Look ahead for whitespace after this word (ignoring adjacent bar)
    const nextPart = parts[idx + 1];
    const hasFollowingWord = parts.slice(idx + 1).some((p) => p.kind === 'word');
    const wideSpaceAfter = nextPart?.kind === 'ws' && nextPart.len >= 2 && hasFollowingWord;

    let rawWord = part.val;
    // A trailing '-' right before a barline '|' means the word continues across the barline (not a beat, not wordEnd)
    const nextNonWs = parts.slice(idx + 1).find((p) => p.kind !== 'ws');
    const continuesAcrossBar = nextNonWs?.kind === 'bar' && rawWord.length > 1 && rawWord.endsWith('-') && !rawWord.endsWith('--');
    if (continuesAcrossBar) {
      rawWord = rawWord.slice(0, -1);
    }

    // Check if this word uses internal syllable/continuation markers (-, ,, ., ~, _)
    if (/[-,.~_]/.test(rawWord) && rawWord.length > 1) {
      const subParts = rawWord.split(/(-|,|\.|~|_)/).filter((s) => s !== '');
      const wordSlots = [];
      for (let sIdx = 0; sIdx < subParts.length; sIdx++) {
        const sub = subParts[sIdx];
        if (sub === ',' || sub === '.' || sub === '~' || sub === '_') {
          wordSlots.push({ text: '', continued: true, wordEnd: false });
        } else if (sub === '-') {
          // '-' between two syllables (e.g. "lam-bo") is a joiner, not a beat;
          // '-' at the end (e.g. "Nin-") or consecutive "--" is a continuation beat!
          const prev = subParts[sIdx - 1];
          const next = subParts[sIdx + 1];
          const isBetweenText = prev && !/^[-,.~_]$/.test(prev) && next && !/^[-,.~_]$/.test(next);
          if (!isBetweenText) {
            wordSlots.push({ text: '', continued: true, wordEnd: false });
          }
        } else {
          wordSlots.push({ text: sub, continued: false, wordEnd: false });
        }
      }
      if (wordSlots.length && hasFollowingWord && !continuesAcrossBar) {
        wordSlots[wordSlots.length - 1].wordEnd = true;
      }
      syllables.push(...wordSlots);
    } else {
      const isCont = rawWord === '-' || rawWord === ',' || rawWord === '.' || rawWord === '~' || rawWord === '_';
      syllables.push({
        text: isCont ? '' : rawWord,
        continued: isCont,
        wordEnd: wideSpaceAfter && !continuesAcrossBar,
      });
    }
  }

  return syllables;
}

/**
 * Heuristically determine whether an unlabeled line is a Swara line or Sahitya line.
 */
export function isLikelySwaraLine(line, options = {}) {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (/^(?:swara|swaras|svara|स्वर|స్వరం|ஸ்வரம்|ಸ್ವರ|സ്വരം)\s*[:\-–]/i.test(trimmed)) return true;
  if (/^(?:sahitya|sahityam|lyric|lyrics|साहित्य|సాహిత్యం|ஸாஹித்யம்|சாகித்யம்|ಸಾಹಿತ್ಯ|സാഹിത്യം)\s*[:\-–]/i.test(trimmed)) return false;

  const tokens = trimmed
    .replace(/\b(?:dvitiya|tisra|tishra|chatusra|chaturtha|khanda|misra|mishra|sankeerna|sankirna|[234579])\s*:/gi, ' ')
    .replace(/[|()[\]]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (!tokens.length) return false;

  let swaraHits = 0;
  for (const tok of tokens) {
    if (parseSwaraToken(tok, options) || tok === ',' || tok === ';') {
      swaraHits++;
    } else {
      const cluster = splitClusteredSwaras(tok, options);
      if (cluster.length > 1 && cluster.every((c) => parseSwaraToken(c, options) || c === ',' || c === ';')) {
        swaraHits++;
      }
    }
  }
  return swaraHits / tokens.length >= 0.65;
}

/**
 * Detect if a line is a Carnatic section heading.
 */
export function detectSectionHeading(line) {
  const trimmed = line.trim();
  if (!trimmed) return null;

  for (const pat of SECTION_PATTERNS) {
    const m = trimmed.match(pat.regex);
    if (m) {
      const cleanTitle = trimmed.replace(/^#+\s*/, '').replace(/[:\-–]+$/, '').trim();
      return {
        kind: pat.kind,
        title: cleanTitle,
      };
    }
  }

  if (trimmed.startsWith('#')) {
    const title = trimmed.replace(/^#+\s*/, '').trim();
    return { kind: 'exercise', title: title || 'Section' };
  }

  return null;
}

/**
 * Parse a full Carnatic composition text into structured sections with aligned Swara + Sahitya lines.
 */
export function parseCompositionText(text, options = {}) {
  const lines = (text || '').split(/\r?\n/);
  const sections = [];
  let currentSection = null;
  let pendingSwaraLine = null;

  const ensureSection = () => {
    if (!currentSection) {
      currentSection = {
        id: `sec-${sections.length + 1}`,
        kind: 'pallavi',
        title: 'Pallavi / Main',
        lines: [],
      };
      sections.push(currentSection);
    }
  };

  const flushPendingSwara = () => {
    if (pendingSwaraLine) {
      ensureSection();
      currentSection.lines.push({
        swaras: pendingSwaraLine,
        sahitya: [],
      });
      pendingSwaraLine = null;
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    const heading = detectSectionHeading(trimmed);
    if (heading) {
      flushPendingSwara();
      currentSection = {
        id: `sec-${sections.length + 1}`,
        kind: heading.kind,
        title: heading.title,
        lines: [],
      };
      sections.push(currentSection);
      continue;
    }

    const explicitSahitya = /^(?:sahitya|sahityam|lyric|lyrics|साहित्य|సాహిత్యం|ஸாஹித்யம்|சாகித்யம்|ಸಾಹಿತ್ಯ|സാഹിത്യം)\s*[:\-–]/i.test(trimmed);
    const swaraLike = !explicitSahitya && isLikelySwaraLine(trimmed, options);

    if (swaraLike) {
      flushPendingSwara();
      pendingSwaraLine = tokenizeSwaraLine(trimmed, options);
    } else {
      const sahityaTokens = tokenizeSahityaLine(trimmed);
      ensureSection();
      if (pendingSwaraLine) {
        currentSection.lines.push({
          swaras: pendingSwaraLine,
          sahitya: sahityaTokens,
        });
        pendingSwaraLine = null;
      } else {
        // Standalone sahitya / verse line (e.g., Sloka / Viruttam)
        currentSection.lines.push({
          swaras: [],
          sahitya: sahityaTokens,
        });
      }
    }
  }

  flushPendingSwara();
  return sections;
}

/**
 * Pair swaras with their aligned sahitya syllables for rendering & playback.
 * Preserves word-space gaps from BOTH the swara line and the sahitya line,
 * and automatically adjusts Sahitya word groups to Swara spaces when both have matching word boundaries.
 */
export function alignSwaraAndSahitya(lineObj) {
  const { swaras = [], sahitya = [] } = lineObj;
  const aligned = [];

  // Split swaras into space-separated phrase groups and sahitya into wordEnd-separated groups
  const hasSwaraSpaces = swaras.some((s) => s.type === 'space');
  const sahGroups = [];
  let curSah = [];
  for (const s of sahitya) {
    curSah.push(s);
    if (typeof s === 'object' && s?.wordEnd) {
      sahGroups.push(curSah);
      curSah = [];
    }
  }
  if (curSah.length) sahGroups.push(curSah);

  const swaGroups = [];
  let curSwa = [];
  for (const item of swaras) {
    if (item.type === 'space') {
      if (curSwa.length) swaGroups.push(curSwa);
      curSwa = [];
    } else {
      curSwa.push(item);
    }
  }
  if (curSwa.length) swaGroups.push(curSwa);

  // Auto-adjust Sahitya groups to Swara spaces when Swara has spaces and Sahitya has matching word groups
  if (hasSwaraSpaces && sahGroups.length > 1 && sahGroups.length === swaGroups.length) {
    for (let gIdx = 0; gIdx < swaGroups.length; gIdx++) {
      const swGroup = swaGroups[gIdx];
      const saGroup = sahGroups[gIdx];
      const swSlots = swGroup.filter((x) => x.type !== 'bar');
      const soundingCount = swSlots.filter((x) => x.type === 'swara').length;
      const preferSounding = saGroup.length < swSlots.length && saGroup.length <= soundingCount;

      let k = 0;
      let nonBarSeen = 0;
      for (const item of swGroup) {
        if (item.type === 'bar') {
          aligned.push({ ...item, syllable: '', continued: false });
          continue;
        }
        nonBarSeen++;
        let sylObj = null;
        if (preferSounding) {
          if (item.type === 'swara' && k < saGroup.length) {
            sylObj = saGroup[k++];
          }
        } else if (k < saGroup.length) {
          sylObj = saGroup[k++];
        }

        const syllable = sylObj ? (typeof sylObj === 'string' ? (sylObj === '-' || sylObj === '.' || sylObj === ',' ? '' : sylObj) : (sylObj.text || '')) : '';
        const continued = sylObj ? Boolean(sylObj.continued || syllable === '') : true;
        const isLastSlot = nonBarSeen === swSlots.length;
        const wordEnd = isLastSlot && gIdx < swaGroups.length - 1;
        aligned.push({ ...item, syllable, continued, wordEnd });
      }
      if (gIdx < swaGroups.length - 1) {
        aligned.push({ type: 'space', syllable: '', continued: false });
      }
    }
    return aligned;
  }

  // Standard linear alignment (still preserving word spaces & continuations)
  let sylIdx = 0;
  for (let i = 0; i < swaras.length; i++) {
    const item = swaras[i];
    if (item.type === 'bar' || item.type === 'space') {
      if (item.type === 'space' && aligned.length && (aligned[aligned.length - 1].type === 'space' || aligned[aligned.length - 1].type === 'bar')) {
        continue;
      }
      aligned.push({ ...item, syllable: '', continued: false });
    } else {
      const sylObj = sahitya[sylIdx];
      sylIdx++;
      const syllable = typeof sylObj === 'string' ? (sylObj === '-' || sylObj === '.' || sylObj === ',' ? '' : sylObj) : (sylObj?.text || '');
      const continued = typeof sylObj === 'object' ? Boolean(sylObj?.continued) : (sylObj === '-' || sylObj === '.' || sylObj === ',');
      const wordEnd = typeof sylObj === 'object' && Boolean(sylObj?.wordEnd);
      aligned.push({ ...item, syllable, continued, wordEnd });

      const nextItem = swaras[i + 1];
      if (wordEnd && nextItem && nextItem.type !== 'bar' && nextItem.type !== 'space') {
        aligned.push({ type: 'space', syllable: '', continued: false });
      }
    }
  }

  // If verse/sahitya-only line (no swaras)
  if (!swaras.length && sahitya.length) {
    for (const sylObj of sahitya) {
      const word = typeof sylObj === 'string' ? sylObj : (sylObj?.text || '');
      const wordEnd = typeof sylObj === 'object' && Boolean(sylObj?.wordEnd);
      aligned.push({
        type: 'lyric_only',
        duration: 1,
        syllable: word,
        continued: false,
        wordEnd,
      });
      if (wordEnd) {
        aligned.push({ type: 'space', syllable: '', continued: false });
      }
    }
  }

  return aligned;
}

/**
 * Generate a blank Swara + Sahitya Tala template based on the selected Tala and Taala Kaala (notes per beat).
 */
export function generateBlankTalaTemplate({
  talaId = 'adi',
  kaala = 1,
  avartanams = 1,
  sectionName = '',
} = {}) {
  const tala = TALAS[talaId] || TALAS.adi;
  const numericKaala = Number(kaala) || 1;
  const count = Math.max(1, Math.min(8, Number(avartanams) || 1));

  let swaraAngas;
  let sahityaAngas;

  if (numericKaala <= 0.5) {
    // Vilamba Kaalam (0.5x = 1 swara per 2 beats, grouped visually by 2-beat sustains)
    swaraAngas = tala.angas.map((a) => {
      const slots = [];
      for (let b = 0; b < a.count; b += 2) {
        if (b + 1 < a.count) slots.push(', ,');
        else slots.push(',');
      }
      return slots.join('  ');
    });
    sahityaAngas = tala.angas.map((a) => {
      const slots = [];
      for (let b = 0; b < a.count; b += 2) {
        if (b + 1 < a.count) slots.push('-,-');
        else slots.push('-');
      }
      return slots.join('  ');
    });
  } else {
    const subBeats = Math.max(1, Math.min(8, Math.round(numericKaala)));
    const swaraUnit = subBeats === 1 ? ',' : `(${','.repeat(subBeats)})`;
    const sahityaUnit = Array.from({ length: subBeats }, () => '-').join(' ');
    swaraAngas = tala.angas.map((a) => Array.from({ length: a.count }, () => swaraUnit).join(' '));
    sahityaAngas = tala.angas.map((a) => Array.from({ length: a.count }, () => sahityaUnit).join(' '));
  }

  const swaraLine = `Swara:   ${swaraAngas.join(' | ')} ||`;
  const sahityaLine = `Sahitya: ${sahityaAngas.join(' | ')} ||`;

  const lines = [];
  if (sectionName) {
    lines.push(`# ${sectionName}`);
  }
  for (let i = 0; i < count; i++) {
    lines.push(swaraLine);
    lines.push(sahityaLine);
  }
  return lines.join('\n');
}

/**
 * Append a new line block (Swara + Sahitya) to the end of a specific section in composition text.
 * Creates the section if it does not exist yet.
 */
export function appendLineToSection(text, sectionTitle, lineBlock) {
  const rawLines = (text || '').split(/\r?\n/);
  const targetClean = (sectionTitle || '').replace(/^#+\s*/, '').trim().toLowerCase();
  if (!targetClean) {
    const trimmed = (text || '').trimEnd();
    return trimmed ? `${trimmed}\n${lineBlock}` : lineBlock;
  }

  let sectionStartIdx = -1;
  let nextSectionIdx = rawLines.length;

  for (let i = 0; i < rawLines.length; i++) {
    const heading = detectSectionHeading(rawLines[i]);
    if (!heading) continue;
    const hClean = heading.title.trim().toLowerCase();
    if (sectionStartIdx === -1) {
      if (hClean === targetClean || hClean.startsWith(targetClean) || targetClean.startsWith(hClean)) {
        sectionStartIdx = i;
      }
    } else {
      nextSectionIdx = i;
      break;
    }
  }

  if (sectionStartIdx === -1) {
    const trimmed = (text || '').trimEnd();
    const block = `# ${sectionTitle}\n${lineBlock}`;
    return trimmed ? `${trimmed}\n\n${block}` : block;
  }

  // Find last non-empty line within [sectionStartIdx .. nextSectionIdx - 1]
  let insertAfter = sectionStartIdx;
  for (let i = nextSectionIdx - 1; i > sectionStartIdx; i--) {
    if (rawLines[i].trim() !== '') {
      insertAfter = i;
      break;
    }
  }

  const before = rawLines.slice(0, insertAfter + 1);
  const after = rawLines.slice(insertAfter + 1);
  const blockLines = lineBlock.split(/\r?\n/);
  return [...before, ...blockLines, ...after].join('\n');
}

/**
 * Reformat Sahitya lines in composition text so Sahitya words align cleanly to Swara spaces.
 */
export function autoAlignSahityaToSwaraText(text, options = {}) {
  const rawLines = (text || '').split(/\r?\n/);
  const out = [];

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    const trimmed = line.trim();
    if (!trimmed) {
      out.push(line);
      continue;
    }

    const nextTrimmed = (rawLines[i + 1] || '').trim();
    const isSwara = isLikelySwaraLine(trimmed, options);
    const nextIsSahitya =
      nextTrimmed &&
      !detectSectionHeading(nextTrimmed) &&
      !isLikelySwaraLine(nextTrimmed, options);

    if (isSwara && nextIsSahitya) {
      const swaras = tokenizeSwaraLine(trimmed, options);
      const sahitya = tokenizeSahityaLine(nextTrimmed);
      const aligned = alignSwaraAndSahitya({ swaras, sahitya });

      const sahParts = [];
      let curWord = [];
      const flushCur = () => {
        if (curWord.length) {
          sahParts.push(curWord.join(','));
          curWord = [];
        }
      };
      for (const cell of aligned) {
        if (cell.type === 'bar') {
          flushCur();
          sahParts.push(cell.symbol);
        } else if (cell.type === 'space') {
          flushCur();
          sahParts.push(' ');
        } else {
          curWord.push(cell.syllable || '');
          if (cell.wordEnd) flushCur();
        }
      }
      flushCur();

      out.push(line);
      out.push(`Sahitya: ${sahParts.join(' ').replace(/\s{2,}/g, ' ')}`);
      i++;
    } else {
      out.push(line);
    }
  }
  return out.join('\n');
}

/**
 * Reconstruct human-readable word-joined Sahitya text from aligned line objects.
 */
export function extractSahityaWords(lines) {
  const words = [];
  let current = '';
  for (const lineObj of lines || []) {
    const aligned = alignSwaraAndSahitya(lineObj);
    for (const cell of aligned) {
      if (cell.type === 'space') {
        if (current) {
          words.push(current);
          current = '';
        }
      } else if (cell.type === 'bar') {
        // Barlines don't break a word unless the preceding syllable ended a word
        continue;
      } else {
        if (cell.syllable) current += cell.syllable;
        if (cell.wordEnd && current) {
          words.push(current);
          current = '';
        }
      }
    }
    if (current) {
      words.push(current);
      current = '';
    }
  }
  return words.join(' ');
}

/**
 * Transliterate a full composition's swara lines into targetScript ('roman' | 'devanagari' | 'telugu' | 'tamil' | 'kannada' | 'malayalam').
 */
export function transliterateCompositionText(text, targetScript, options = {}) {
  const lines = (text || '').split(/\r?\n/);
  const targetScriptObj = SCRIPTS[targetScript] || SCRIPTS.roman;
  const out = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      out.push('');
      continue;
    }

    const heading = detectSectionHeading(trimmed);
    if (heading) {
      // Translate known section headings if targetScript has one
      const numMatch = heading.title.match(/(\d+)\s*$/);
      const translatedBase = targetScriptObj.sectionNames[heading.kind];
      if (translatedBase && heading.kind !== 'exercise') {
        out.push(`# ${translatedBase}${numMatch ? ' ' + numMatch[1] : ''}`);
      } else {
        out.push(rawLine);
      }
      continue;
    }

    if (isLikelySwaraLine(trimmed, options)) {
      const tokens = tokenizeSwaraLine(trimmed, options);
      const renderedParts = [];
      for (let tIdx = 0; tIdx < tokens.length; tIdx++) {
        const tok = tokens[tIdx];
        if (tok.groupId) {
          const gid = tok.groupId;
          const inner = [];
          let j = tIdx;
          while (j < tokens.length && tokens[j].groupId === gid) {
            const gTok = tokens[j];
            if (gTok.type === 'sustain') inner.push(gTok.raw || ',');
            else inner.push(formatSwaraEditable(gTok, targetScript, options));
            j++;
          }
          const prefix = tok.explicitGati ? `${tok.gati}:` : '';
          renderedParts.push(`${prefix}(${inner.join(' ')})`);
          tIdx = j - 1;
        } else if (tok.type === 'space') {
          renderedParts.push('  ');
        } else if (tok.type === 'bar') {
          renderedParts.push(tok.symbol);
        } else if (tok.type === 'sustain') {
          renderedParts.push(tok.raw || ',');
        } else {
          renderedParts.push(formatSwaraEditable(tok, targetScript, options));
        }
      }
      const rendered = renderedParts.join(' ').replace(/ {3,}/g, '   ');
      out.push(`Swara:   ${rendered}`);
    } else {
      const sahityaMatch = rawLine.match(/^((?:sahitya|sahityam|lyric|lyrics|साहित्य|సాహిత్యం|ஸாஹித்யம்|சாகித்யம்|ಸಾಹಿತ್ಯ|സാഹിത്യം)\s*[:\-–]\s*)(.*)$/i);
      if (sahityaMatch) {
        out.push(`Sahitya: ${transliterateSahityaText(sahityaMatch[2], targetScript)}`);
      } else {
        out.push(transliterateSahityaText(rawLine, targetScript));
      }
    }
  }

  return out.join('\n');
}
