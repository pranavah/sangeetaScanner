import { SCRIPTS } from './carnatic-data.js';
import { transliterateSahityaText } from './indic-transliterator.js';

const DOT_ABOVE = '\u0307';
const DOT_BELOW = '\u0323';

const SECTION_PATTERNS = [
  { kind: 'anupallavi', regex: /^(?:#+\s*)?(?:anupallavi|anu\s*pallavi|a\.?\s*p\.?|अनुपल्लवी|అనుపల్లవి|அனுபல்லவி|ಅನುಪಲ್ಲವಿ|അനുപല്ലവി)\b[:\s.-]*(.*)$/i },
  { kind: 'pallavi', regex: /^(?:#+\s*)?(?:pallavi|p\.?|पल्लवी|పల్లవి|பல்லவி|ಪಲ್ಲವಿ|പല്ലവി)\b[:\s.-]*(.*)$/i },
  { kind: 'muktayi_swaram', regex: /^(?:#+\s*)?(?:muktayi\s*swar(?:am|a)?|mukthayi\s*swar(?:am|a)?|muktayi|मुक्तायी\s*स्वरम्?|ముక్తాయి\s*స్వరం?|முக்தாயி\s*ஸ்வரம்?|ಮುಕ್ತಾಯಿ\s*ಸ್ವರ|മുക്തായി\s*സ്വരം)\b[:\s.-]*(.*)$/i },
  { kind: 'ettugada_swaram', regex: /^(?:#+\s*)?(?:ettugada\s*swar(?:am|a)?|ettugadai\s*swar(?:am|a)?|ettugada|ettugadai|charana\s*swar(?:am|a)?|swara\s*sahitya|एत्तुगड\s*स्वरम्?|ఎత్తుగడ\s*స్వరం?|எத்துகட\s*ஸ்வரம்?|ಎತ್ತುಗಡ\s*ಸ್ವರ|എത്തുഗഡ\s*സ്വരം)\b[:\s.-]*(.*)$/i },
  { kind: 'chittaswaram', regex: /^(?:#+\s*)?(?:chitta\s*swar(?:am|a)?|chittaswaram|चिट्टस्वरम्?|చిట్టస్వరం?|சிட்டஸ்வரம்?|ಚಿಟ್ಟಸ್ವರ|ചിട്ടസ്വരം)\b[:\s.-]*(.*)$/i },
  { kind: 'charanam', regex: /^(?:#+\s*)?(?:charanam|charam|charana|c\.?|चरणम्?|చరణం?|சரணம்?|ಚರಣ|ചരണം)\b[:\s.-]*(.*)$/i },
  { kind: 'verse', regex: /^(?:#+\s*)?(?:sloka|shloka|viruttam|verse|chandas|exercise|varisai|alankaram|श्लोकः?|శ్లోకం?|செய்யுள்|ಶ್ಲೋಕ|ശ്ലോകം)\b[:\s.-]*(.*)$/i },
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
  let hasDotAbove = token.includes(DOT_ABOVE) || token.includes("'") || token.includes('˙') || token.includes('*') || token.includes('^');
  let hasDotBelow = token.includes(DOT_BELOW) || token.includes('_');
  let clean = token
    .replace(/[\u0307\u0323'˙*^_]/g, '')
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

  return { clean, hasDotAbove, hasDotBelow };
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

  const { clean, hasDotAbove, hasDotBelow } = inspectMarks(rawToken);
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
      raw: rawToken,
    };
  }

  // Multi-character Roman aliases like sa, ri, ga, ma, pa, da, ni
  const lower = clean.toLowerCase();
  if (['sa', 'ri', 're', 'ga', 'ma', 'pa', 'da', 'dha', 'ni'].includes(lower)) {
    const base = SCRIPTS.roman.aliases[lower];
    const isAllCaps = clean === clean.toUpperCase() && clean !== clean.toLowerCase();
    let octave = 0;
    if (hasDotBelow) octave = -1;
    else if (hasDotAbove || (capsMeansUpperOctave && isAllCaps)) octave = 1;
    return {
      type: 'swara',
      base,
      swarasthana: null,
      octave,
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
      return {
        type: 'swara',
        base: hit.base,
        swarasthana: variant ? `${hit.base}${variant}` : null,
        octave,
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

  if (scriptId === 'roman') {
    const letter = swaraNode.base;
    if (swaraNode.octave < 0) {
      return '.' + letter.toLowerCase() + variant;
    }
    if (swaraNode.octave > 0) {
      return capsMeansUpperOctave ? (letter.toUpperCase() + variant) : (letter.toUpperCase() + DOT_ABOVE + variant);
    }
    return capsMeansUpperOctave ? (letter.toLowerCase() + variant) : (letter.toUpperCase() + variant);
  }

  const script = SCRIPTS[scriptId] || SCRIPTS.roman;
  const glyph = script.swaras[swaraNode.base] || swaraNode.base;
  if (swaraNode.octave > 0) return glyph + DOT_ABOVE + variant;
  if (swaraNode.octave < 0) return glyph + DOT_BELOW + variant;
  return glyph + variant;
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
    if (ch === '(' || ch === '[') {
      const close = ch === '(' ? ')' : ']';
      const endIdx = cleaned.indexOf(close, i + 1);
      if (endIdx !== -1) {
        rawParts.push({ kind: 'tok', val: cleaned.slice(i, endIdx + 1) });
        i = endIdx + 1;
        continue;
      }
    }
    // Read token until whitespace or delimiter
    let j = i;
    while (j < cleaned.length && !/[\s|,;()[\]]/.test(cleaned[j])) {
      j++;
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
  const expandGroup = (parts) => {
    const out = [];
    for (const part of parts) {
      if (part === ',') {
        out.push({ type: 'sustain', duration: 1, raw: ',' });
      } else if (part === ';') {
        out.push({ type: 'sustain', duration: 2, raw: ';' });
      } else if ((part.startsWith('(') && part.endsWith(')')) || (part.startsWith('[') && part.endsWith(']'))) {
        const inner = part.slice(1, -1).trim();
        const subTokens = inner.includes(' ')
          ? inner.split(/\s+/).filter(Boolean)
          : splitClusteredSwaras(inner, options);
        const count = Math.max(1, subTokens.length);
        const subDur = 1 / count;
        for (const st of subTokens) {
          if (st === ',') {
            out.push({ type: 'sustain', duration: subDur, raw: ',' });
          } else if (st === ';') {
            out.push({ type: 'sustain', duration: subDur, raw: ';' });
          } else {
            const parsed = parseSwaraToken(st, options);
            if (parsed) out.push({ ...parsed, duration: subDur, grouped: true });
          }
        }
      } else {
        const parsed = parseSwaraToken(part, options);
        if (parsed) {
          out.push({ ...parsed, duration: 1 });
        } else if (part === '-') {
          out.push({ type: 'sustain', duration: 1, raw: '-' });
        } else {
          const cluster = splitClusteredSwaras(part, options);
          if (cluster.length > 0 && cluster.every((c) => parseSwaraToken(c, options) || c === ',' || c === ';')) {
            for (const c of cluster) {
              if (c === ',') out.push({ type: 'sustain', duration: 1, raw: ',' });
              else if (c === ';') out.push({ type: 'sustain', duration: 2, raw: ';' });
              else {
                const p = parseSwaraToken(c, options);
                if (p) out.push({ ...p, duration: 1 });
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
  // Match:
  // 1. Leading-dot Roman (.s, .R2)
  // 2. Roman with optional trailing octave mark (s, S, s', p., Ṡ)
  // 3. Leading-dot Indic (.స, .రి)
  // 4. Indic consonant + optional combining dot/vowel matra + optional trailing octave mark (స̇, రి̇, ర̇ి, ద̣, స', స.)
  // 5. Sustain markers (, ;)
  const safeRegex = /\.[A-Za-z][123]?|[A-Za-z][123]?[\u0307\u0323'.˙*^_]?|\.[\u0900-\u0D7F][\u0307\u0323]?[\u093E-\u094D\u0BBE-\u0BCD\u0C3E-\u0C4D\u0CBE-\u0CCD\u0D3E-\u0D4D]?[123]?|[\u0900-\u0D7F][\u0307\u0323]?[\u093E-\u094D\u0BBE-\u0BCD\u0C3E-\u0C4D\u0CBE-\u0CCD\u0D3E-\u0D4D]?[123]?[\u0307\u0323'.˙*^_]?|,|;/g;
  let m;
  while ((m = safeRegex.exec(str)) !== null) {
    if (m[0]) result.push(m[0]);
  }
  return result.length ? result : [str];
}

/**
 * Tokenize a Sahitya (lyric) line into beat-aligned syllable objects:
 *   { text: string, wordEnd: boolean }
 * Supports:
 *   - Hyphen/comma/tilde-joined syllables within one word separated by spaces:
 *     e.g. "Nin,nu, ko,ri," or "Nin-nu-, ko-ri-," or "lam-bo da-ra"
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

    // Check if this word uses internal syllable markers (-, ,, ~, _)
    if (/[-,~_]/.test(rawWord) && rawWord.length > 1) {
      const subParts = rawWord.split(/(-|,|~|_)/).filter((s) => s !== '');
      const wordSlots = [];
      for (let sIdx = 0; sIdx < subParts.length; sIdx++) {
        const sub = subParts[sIdx];
        if (sub === ',') {
          wordSlots.push({ text: '', wordEnd: false });
        } else if (sub === '~' || sub === '_') {
          wordSlots.push({ text: '', wordEnd: false });
        } else if (sub === '-') {
          // '-' between two syllables (e.g. "lam-bo") is a joiner, not a beat;
          // '-' at the end (e.g. "Nin-") or consecutive "--" is an extension beat!
          const prev = subParts[sIdx - 1];
          const next = subParts[sIdx + 1];
          const isBetweenText = prev && !/^[-,~_]$/.test(prev) && next && !/^[-,~_]$/.test(next);
          if (!isBetweenText) {
            wordSlots.push({ text: '', wordEnd: false });
          }
        } else {
          wordSlots.push({ text: sub, wordEnd: false });
        }
      }
      if (wordSlots.length && hasFollowingWord && !continuesAcrossBar) {
        wordSlots[wordSlots.length - 1].wordEnd = true;
      }
      syllables.push(...wordSlots);
    } else {
      const text = rawWord === '-' || rawWord === ',' || rawWord === '~' || rawWord === '_' ? '' : rawWord;
      syllables.push({
        text,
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

  const tokens = trimmed.replace(/[|()[\]]/g, ' ').split(/\s+/).filter(Boolean);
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
 * Preserves word-space gaps from BOTH the swara line and the sahitya line.
 */
export function alignSwaraAndSahitya(lineObj) {
  const { swaras = [], sahitya = [] } = lineObj;
  const aligned = [];
  let sylIdx = 0;

  for (let i = 0; i < swaras.length; i++) {
    const item = swaras[i];
    if (item.type === 'bar' || item.type === 'space') {
      // Avoid duplicate adjacent spaces
      if (item.type === 'space' && aligned.length && (aligned[aligned.length - 1].type === 'space' || aligned[aligned.length - 1].type === 'bar')) {
        continue;
      }
      aligned.push({ ...item, syllable: '' });
    } else {
      const sylObj = sahitya[sylIdx];
      sylIdx++;
      const syllable = typeof sylObj === 'string' ? (sylObj === '-' ? '' : sylObj) : (sylObj?.text || '');
      const wordEnd = typeof sylObj === 'object' && Boolean(sylObj?.wordEnd);
      aligned.push({ ...item, syllable, wordEnd });

      // Insert a visual word-space gap in BOTH swara & sahitya when Sahitya has a word boundary
      // (unless the next swara item is already a bar or space)
      const nextItem = swaras[i + 1];
      if (wordEnd && nextItem && nextItem.type !== 'bar' && nextItem.type !== 'space') {
        aligned.push({ type: 'space', syllable: '' });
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
        wordEnd,
      });
      if (wordEnd) {
        aligned.push({ type: 'space', syllable: '' });
      }
    }
  }

  return aligned;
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
      const rendered = tokens
        .map((tok) => {
          if (tok.type === 'space') return '  ';
          if (tok.type === 'bar') return tok.symbol;
          if (tok.type === 'sustain') return tok.raw || ',';
          return formatSwaraEditable(tok, targetScript, options);
        })
        .join(' ')
        .replace(/ {3,}/g, '   ');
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

/**
 * Clean raw OCR output from scanned Carnatic books and convert to structured notation text.
 */
export function parseScannedCarnaticText(rawOcrText, options = {}) {
  const { capsMeansUpperOctave = true } = options;
  const rawLines = (rawOcrText || '').split(/\r?\n/);
  const cleanedLines = [];
  let prevWasSwara = false;

  for (let line of rawLines) {
    line = line.trim();
    if (!line) continue;

    // Normalize common OCR bar artifacts (e.g. ' I ' or ' l ' or ' ! ' surrounded by spaces)
    let normalized = line
      .replace(/\s+[Il!]\s+/g, ' | ')
      .replace(/\|\s*\|/g, '||')
      .replace(/[—–]/g, '-');

    const heading = detectSectionHeading(normalized);
    if (heading) {
      cleanedLines.push(`# ${heading.title}`);
      prevWasSwara = false;
      continue;
    }

    const explicitSwara = /^(?:swara|swaras|svara|स्वर|స్వరం|ஸ்வரம்|ಸ್ವರ|സ്വരം)\s*[:\-–]/i.test(normalized);
    const explicitSahitya = /^(?:sahitya|sahityam|lyric|lyrics|साहित्य|సాహిత్యం|ஸாஹித்யம்|சாகித்யம்|ಸಾಹಿತ್ಯ|സാഹിത്യം)\s*[:\-–]/i.test(normalized);

    // Check if OCR produced a swara-heavy line
    const testTokens = normalized
      .replace(/^(?:swara|swaras|svara|sahitya|sahityam|lyrics?)\s*[:\-–]\s*/i, '')
      .replace(/[|()[\]]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

    let swaraCount = 0;
    let multiLetterRomanCount = 0;
    for (const t of testTokens) {
      const candidate = t === '5' ? 'S' : t;
      if (parseSwaraToken(candidate, { capsMeansUpperOctave }) || t === ',' || t === ';') {
        swaraCount++;
        if (/^(?:sa|ri|re|ga|ma|pa|da|dha|ni)$/i.test(t)) {
          multiLetterRomanCount++;
        }
      }
    }

    const looksLikeSwara =
      explicitSwara ||
      (!explicitSahitya &&
        testTokens.length > 0 &&
        swaraCount / testTokens.length >= 0.55 &&
        !(prevWasSwara && multiLetterRomanCount >= Math.ceil(testTokens.length * 0.5)));

    if (looksLikeSwara) {
      const fixed = normalized
        .replace(/(^|\s)5(\s|$)/g, '$1S$2')
        .replace(/^(?:swara|swaras|svara)\s*[:\-]?\s*/i, '');
      cleanedLines.push(`Swara:   ${fixed}`);
      prevWasSwara = true;
    } else {
      const fixedSahitya = normalized.replace(/^(?:sahitya|sahityam|lyrics?)\s*[:\-]?\s*/i, '');
      cleanedLines.push(`Sahitya: ${fixedSahitya}`);
      prevWasSwara = false;
    }
  }

  return cleanedLines.join('\n');
}
