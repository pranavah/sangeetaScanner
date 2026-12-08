/**
 * Multi-Script Carnatic Sahitya Transliterator
 * Supports bidirectional conversion across:
 *   roman, devanagari, telugu, tamil, kannada, malayalam
 */

const SCRIPT_TABLES = {
  devanagari: {
    vowels: {
      a: 'अ', aa: 'आ', i: 'इ', ii: 'ई', u: 'उ', uu: 'ऊ',
      ri: 'ऋ', e: 'ए', ee: 'ए', ai: 'ऐ', o: 'ओ', oo: 'ओ', au: 'औ',
    },
    matras: {
      a: '', aa: 'ा', i: 'ि', ii: 'ी', u: 'ु', uu: 'ू',
      ri: 'ृ', e: 'े', ee: 'े', ai: 'ै', o: 'ो', oo: 'ो', au: 'ौ',
    },
    consonants: {
      k: 'क', kh: 'ख', g: 'ग', gh: 'घ', ng: 'ङ',
      ch: 'च', chh: 'छ', j: 'ज', jh: 'झ', ny: 'ञ',
      T: 'ट', Th: 'ठ', D: 'ड', Dh: 'ढ', N: 'ण',
      t: 'त', th: 'थ', d: 'द', dh: 'ध', n: 'न',
      p: 'प', ph: 'फ', b: 'ब', bh: 'भ', m: 'म',
      y: 'य', r: 'र', l: 'ल', v: 'व',
      sh: 'श', Sh: 'ष', s: 'स', h: 'ह', L: 'ळ',
    },
    virama: '्',
    anusvara: 'ं',
    visarga: 'ः',
    specials: { sri: 'श्री', shree: 'श्री', shrii: 'श्री', ksh: 'क्ष', jn: 'ज्ञ', gn: 'ज्ञ' },
  },
  telugu: {
    vowels: {
      a: 'అ', aa: 'ఆ', i: 'ఇ', ii: 'ఈ', u: 'ఉ', uu: 'ఊ',
      ri: 'ఋ', e: 'ఎ', ee: 'ఏ', ai: 'ఐ', o: 'ఒ', oo: 'ఓ', au: 'ఔ',
    },
    matras: {
      a: '', aa: 'ా', i: 'ి', ii: 'ీ', u: 'ు', uu: 'ూ',
      ri: 'ృ', e: 'ె', ee: 'ే', ai: 'ై', o: 'ొ', oo: 'ో', au: 'ౌ',
    },
    consonants: {
      k: 'క', kh: 'ఖ', g: 'గ', gh: 'ఘ', ng: 'ఙ',
      ch: 'చ', chh: 'ఛ', j: 'జ', jh: 'ఝ', ny: 'ఞ',
      T: 'ట', Th: 'ఠ', D: 'డ', Dh: 'ఢ', N: 'ణ',
      t: 'త', th: 'థ', d: 'ద', dh: 'ధ', n: 'న',
      p: 'ప', ph: 'ఫ', b: 'బ', bh: 'భ', m: 'మ',
      y: 'య', r: 'ర', l: 'ల', v: 'వ',
      sh: 'శ', Sh: 'ష', s: 'స', h: 'హ', L: 'ళ',
    },
    virama: '్',
    anusvara: 'ం',
    visarga: 'ః',
    specials: { sri: 'శ్రీ', shree: 'శ్రీ', shrii: 'శ్రీ', ksh: 'క్ష', jn: 'జ్ఞ', gn: 'జ్ఞ' },
  },
  tamil: {
    vowels: {
      a: 'அ', aa: 'ஆ', i: 'இ', ii: 'ஈ', u: 'உ', uu: 'ஊ',
      ri: 'ரி', e: 'எ', ee: 'ஏ', ai: 'ஐ', o: 'ஒ', oo: 'ஓ', au: 'ஔ',
    },
    matras: {
      a: '', aa: 'ா', i: 'ி', ii: 'ீ', u: 'ு', uu: 'ூ',
      ri: '்ரி', e: 'ெ', ee: 'ே', ai: 'ை', o: 'ொ', oo: 'ோ', au: 'ௌ',
    },
    consonants: {
      k: 'க', kh: 'க', g: 'க', gh: 'க', ng: 'ங',
      ch: 'ச', chh: 'ச', j: 'ஜ', jh: 'ஜ', ny: 'ஞ',
      T: 'ட', Th: 'ட', D: 'ட', Dh: 'ட', N: 'ண',
      t: 'த', th: 'த', d: 'த', dh: 'த', n: 'ந',
      p: 'ப', ph: 'ப', b: 'ப', bh: 'ப', m: 'ம',
      y: 'ய', r: 'ர', l: 'ல', v: 'வ',
      sh: 'ஶ', Sh: 'ஷ', s: 'ஸ', h: 'ஹ', L: 'ள',
    },
    virama: '்',
    anusvara: 'ம்',
    visarga: 'ஃ',
    specials: { sri: 'ஸ்ரீ', shree: 'ஸ்ரீ', shrii: 'ஸ்ரீ', ksh: 'க்ஷ', jn: 'ஜ்ஞ', gn: 'ஜ்ஞ' },
  },
  kannada: {
    vowels: {
      a: 'ಅ', aa: 'ಆ', i: 'ಇ', ii: 'ಈ', u: 'ಉ', uu: 'ಊ',
      ri: 'ಋ', e: 'ಎ', ee: 'ಏ', ai: 'ಐ', o: 'ಒ', oo: 'ಓ', au: 'ಔ',
    },
    matras: {
      a: '', aa: 'ಾ', i: 'ಿ', ii: 'ೀ', u: 'ು', uu: 'ೂ',
      ri: 'ೃ', e: 'ೆ', ee: 'ೇ', ai: 'ೈ', o: 'ೊ', oo: 'ೋ', au: 'ೌ',
    },
    consonants: {
      k: 'ಕ', kh: 'ಖ', g: 'ಗ', gh: 'ಘ', ng: 'ಙ',
      ch: 'ಚ', chh: 'ಛ', j: 'ಜ', jh: 'ಝ', ny: 'ಞ',
      T: 'ಟ', Th: 'ಠ', D: 'ಡ', Dh: 'ಢ', N: 'ಣ',
      t: 'ತ', th: 'ಥ', d: 'ದ', dh: 'ಧ', n: 'ನ',
      p: 'ಪ', ph: 'ಫ', b: 'ಬ', bh: 'ಭ', m: 'ಮ',
      y: 'ಯ', r: 'ರ', l: 'ಲ', v: 'ವ',
      sh: 'ಶ', Sh: 'ಷ', s: 'ಸ', h: 'ಹ', L: 'ಳ',
    },
    virama: '್',
    anusvara: 'ಂ',
    visarga: 'ಃ',
    specials: { sri: 'ಶ್ರೀ', shree: 'ಶ್ರೀ', shrii: 'ಶ್ರೀ', ksh: 'ಕ್ಷ', jn: 'ಜ್ಞ', gn: 'ಜ್ಞ' },
  },
  malayalam: {
    vowels: {
      a: 'അ', aa: 'ആ', i: 'ഇ', ii: 'ഈ', u: 'ഉ', uu: 'ഊ',
      ri: 'ഋ', e: 'എ', ee: 'ഏ', ai: 'ഐ', o: 'ഒ', oo: 'ഓ', au: 'ഔ',
    },
    matras: {
      a: '', aa: 'ാ', i: 'ി', ii: 'ീ', u: 'ു', uu: 'ൂ',
      ri: 'ൃ', e: 'െ', ee: 'േ', ai: 'ൈ', o: 'ൊ', oo: 'ോ', au: 'ൗ',
    },
    consonants: {
      k: 'ക', kh: 'ഖ', g: 'ഗ', gh: 'ഘ', ng: 'ങ',
      ch: 'ച', chh: 'ഛ', j: 'ജ', jh: 'ഝ', ny: 'ഞ',
      T: 'ട', Th: 'ഠ', D: 'ഡ', Dh: 'ഢ', N: 'ണ',
      t: 'ത', th: 'ഥ', d: 'ദ', dh: 'ധ', n: 'ന',
      p: 'പ', ph: 'ഫ', b: 'ബ', bh: 'ഭ', m: 'മ',
      y: 'യ', r: 'ര', l: 'ല', v: 'വ',
      sh: 'ശ', Sh: 'ഷ', s: 'സ', h: 'ഹ', L: 'ള',
    },
    virama: '്',
    anusvara: 'ം',
    visarga: 'ഃ',
    specials: { sri: 'ശ്രീ', shree: 'ശ്രീ', shrii: 'ശ്രീ', ksh: 'ക്ഷ', jn: 'ജ്ഞ', gn: 'ജ്ഞ' },
  },
};

const SCRIPT_RANGES = {
  devanagari: /[\u0900-\u097F]/,
  tamil: /[\u0B80-\u0BFF]/,
  telugu: /[\u0C00-\u0C7F]/,
  kannada: /[\u0C80-\u0CFF]/,
  malayalam: /[\u0D00-\u0D7F]/,
};

// Build reverse maps for Indic -> Phonetic tokens
const REVERSE_MAPS = (() => {
  const out = {};
  for (const [scriptId, tbl] of Object.entries(SCRIPT_TABLES)) {
    const revVowels = new Map();
    for (const [k, ch] of Object.entries(tbl.vowels)) {
      if (!revVowels.has(ch)) revVowels.set(ch, k);
    }
    const revMatras = new Map();
    for (const [k, ch] of Object.entries(tbl.matras)) {
      if (ch && !revMatras.has(ch)) revMatras.set(ch, k);
    }
    const revConsonants = new Map();
    for (const [k, ch] of Object.entries(tbl.consonants)) {
      if (!revConsonants.has(ch)) revConsonants.set(ch, k);
    }
    out[scriptId] = { revVowels, revMatras, revConsonants, tbl };
  }
  return out;
})();

export function detectTextScript(str) {
  if (!str) return 'roman';
  for (const [scriptId, rx] of Object.entries(SCRIPT_RANGES)) {
    if (rx.test(str)) return scriptId;
  }
  return 'roman';
}

const ROMAN_CONSONANT_KEYS = [
  'ksh', 'chh', 'kh', 'gh', 'ng', 'ch', 'jh', 'ny', 'Th', 'Dh', 'th', 'dh', 'ph', 'bh', 'sh', 'Sh', 'jn', 'gn',
  'k', 'g', 'c', 'j', 'T', 'D', 'N', 't', 'd', 'n', 'p', 'b', 'm', 'y', 'r', 'l', 'v', 'w', 's', 'h', 'L',
];

const ROMAN_VOWEL_KEYS = ['aa', 'ii', 'uu', 'ee', 'oo', 'ai', 'au', 'A', 'I', 'U', 'E', 'O', 'a', 'i', 'u', 'e', 'o'];

function normalizeRomanVowelKey(v) {
  switch (v) {
    case 'A': return 'aa';
    case 'I': return 'ii';
    case 'U': return 'uu';
    case 'E': return 'ee';
    case 'O': return 'oo';
    default: return v;
  }
}

function normalizeRomanConsonantKey(c) {
  if (c === 'c') return 'ch';
  if (c === 'w') return 'v';
  return c;
}

/**
 * Parse a Roman Carnatic syllable/word into phonetic segments:
 *   { kind: 'vowel', key } | { kind: 'cv', cons, vowel } | { kind: 'c_halant', cons } | { kind: 'anusvara' } | { kind: 'special', key }
 */
function romanWordToPhonemes(word) {
  if (/^[A-Z]{2,}$/.test(word)) {
    word = word.toLowerCase();
  } else if (/^[A-Z][a-z]/.test(word)) {
    word = word[0].toLowerCase() + word.slice(1);
  }
  const tokens = [];
  let i = 0;

  while (i < word.length) {
    const rest = word.slice(i);
    const restLower = rest.toLowerCase();

    // Common Carnatic prefixes/conjuncts like Sri / Shree / ksh / jn
    if (/^(?:shree|shrii|shri|sri)(?![a-z])/i.test(rest) || /^(?:shree|shrii|sri)/i.test(restLower)) {
      const m = rest.match(/^(?:shree|shrii|shri|sri)/i);
      if (m) {
        tokens.push({ kind: 'special', key: 'sri' });
        i += m[0].length;
        continue;
      }
    }

    // Consonant match (case-sensitive for T/D/N/L/Sh, case-insensitive fallback for leading caps)
    let consMatched = null;
    for (const ck of ROMAN_CONSONANT_KEYS) {
      if (rest.startsWith(ck)) {
        consMatched = ck;
        break;
      }
      // Match capitalized start of syllable e.g. "Va", "Bhu", "Cha", "Sri"
      if (ck.length <= 2 && restLower.startsWith(ck.toLowerCase()) && !['T', 'D', 'N', 'L', 'Sh'].includes(ck)) {
        consMatched = ck;
        break;
      }
    }

    if (consMatched) {
      i += consMatched.length;
      if (consMatched === 'ksh' || consMatched === 'jn' || consMatched === 'gn') {
        const after = word.slice(i);
        let vKey = 'a';
        let consumed = false;
        for (const vk of ROMAN_VOWEL_KEYS) {
          if (after.startsWith(vk) || after.toLowerCase().startsWith(vk.toLowerCase())) {
            vKey = normalizeRomanVowelKey(vk);
            i += vk.length;
            consumed = true;
            break;
          }
        }
        tokens.push({ kind: 'special_cv', key: consMatched, vowel: consumed ? vKey : (after.length ? null : 'a') });
        continue;
      }

      const normCons = normalizeRomanConsonantKey(consMatched);
      const after = word.slice(i);

      // Check for trailing 'm' after a vowel (handled on next step), or consonant followed by vowel
      let vMatch = null;
      for (const vk of ROMAN_VOWEL_KEYS) {
        if (after.startsWith(vk)) {
          vMatch = vk;
          break;
        }
        if (vk.length === 2 && after.toLowerCase().startsWith(vk)) {
          vMatch = vk;
          break;
        }
      }

      if (vMatch) {
        i += vMatch.length;
        tokens.push({ kind: 'cv', cons: normCons, vowel: normalizeRomanVowelKey(vMatch) });
      } else {
        // Consonant without following vowel
        // If final 'm' at the end of a syllable/word after a vowel (e.g. "tim", "tam", "sam", "nam"), render as anusvara
        if (normCons === 'm' && tokens.length > 0 && i === word.length) {
          tokens.push({ kind: 'anusvara' });
        } else {
          tokens.push({ kind: 'c_halant', cons: normCons });
        }
      }
      continue;
    }

    // Independent vowel match
    let vMatch = null;
    for (const vk of ROMAN_VOWEL_KEYS) {
      if (rest.startsWith(vk) || (vk.length <= 2 && restLower.startsWith(vk.toLowerCase()))) {
        vMatch = vk;
        break;
      }
    }
    if (vMatch) {
      i += vMatch.length;
      tokens.push({ kind: 'vowel', key: normalizeRomanVowelKey(vMatch) });
      continue;
    }

    // Fallback literal character
    tokens.push({ kind: 'literal', ch: word[i] });
    i++;
  }

  return tokens;
}

/**
 * Parse an Indic script word into phonetic segments for conversion to another Indic script or Roman.
 */
function indicWordToPhonemes(word, sourceScript) {
  const rev = REVERSE_MAPS[sourceScript];
  if (!rev) return [{ kind: 'literal', ch: word }];
  const { revVowels, revMatras, revConsonants, tbl } = rev;

  const tokens = [];
  let i = 0;
  while (i < word.length) {
    const ch = word[i];
    if (ch === tbl.anusvara) {
      tokens.push({ kind: 'anusvara' });
      i++;
      continue;
    }
    if (ch === tbl.visarga) {
      tokens.push({ kind: 'visarga' });
      i++;
      continue;
    }
    if (revVowels.has(ch)) {
      tokens.push({ kind: 'vowel', key: revVowels.get(ch) });
      i++;
      continue;
    }
    if (revConsonants.has(ch)) {
      const cons = revConsonants.get(ch);
      const next = word[i + 1];
      if (next === tbl.virama) {
        tokens.push({ kind: 'c_halant', cons });
        i += 2;
      } else if (next && revMatras.has(next)) {
        tokens.push({ kind: 'cv', cons, vowel: revMatras.get(next) });
        i += 2;
      } else {
        tokens.push({ kind: 'cv', cons, vowel: 'a' });
        i++;
      }
      continue;
    }
    tokens.push({ kind: 'literal', ch });
    i++;
  }
  return tokens;
}

function phonemesToScript(phonemes, targetScript) {
  if (targetScript === 'roman') {
    return phonemes
      .map((p) => {
        if (p.kind === 'vowel') return p.key === 'aa' ? 'aa' : p.key;
        if (p.kind === 'cv') return p.cons + (p.vowel === 'aa' ? 'aa' : p.vowel);
        if (p.kind === 'c_halant') return p.cons;
        if (p.kind === 'anusvara') return 'm';
        if (p.kind === 'visarga') return 'h';
        if (p.kind === 'special') return p.key;
        if (p.kind === 'special_cv') return p.key + (p.vowel || '');
        return p.ch || '';
      })
      .join('');
  }

  const tbl = SCRIPT_TABLES[targetScript];
  if (!tbl) return '';

  return phonemes
    .map((p) => {
      if (p.kind === 'vowel') return tbl.vowels[p.key] || p.key;
      if (p.kind === 'cv') {
        const c = tbl.consonants[p.cons] || p.cons;
        const m = tbl.matras[p.vowel] ?? '';
        return c + m;
      }
      if (p.kind === 'c_halant') {
        const c = tbl.consonants[p.cons] || p.cons;
        return c + tbl.virama;
      }
      if (p.kind === 'anusvara') return tbl.anusvara;
      if (p.kind === 'visarga') return tbl.visarga;
      if (p.kind === 'special') return tbl.specials[p.key] || p.key;
      if (p.kind === 'special_cv') {
        const base = tbl.specials[p.key] || p.key;
        if (p.vowel === null) return base + tbl.virama;
        return base + (tbl.matras[p.vowel] ?? '');
      }
      return p.ch || '';
    })
    .join('');
}

/**
 * Transliterate a Sahitya syllable/word or full Sahitya line into targetScript.
 * Preserves punctuation, bars (|), hyphens (-), commas (,), spaces, and melisma markers.
 */
export function transliterateSahityaText(text, targetScript) {
  if (!text || !targetScript) return text;

  const sourceScript = detectTextScript(text);
  if (sourceScript === targetScript) return text;

  // Replace word-by-word preserving delimiters and spaces
  return text.replace(/[A-Za-z\u0900-\u0D7F]+/g, (chunk) => {
    const chunkScript = detectTextScript(chunk);
    if (chunkScript === targetScript) return chunk;
    const phonemes =
      chunkScript === 'roman'
        ? romanWordToPhonemes(chunk)
        : indicWordToPhonemes(chunk, chunkScript);
    return phonemesToScript(phonemes, targetScript);
  });
}
