/**
 * Carnatic Music Knowledge Base: Swaras, Ragas, Talas, Scripts, Forms & Sample Repository
 */

export const SEMITONE_RATIOS_JI = [
  1,          // 0: S
  16 / 15,    // 1: R1
  9 / 8,      // 2: R2 / G1
  6 / 5,      // 3: R3 / G2
  5 / 4,      // 4: G3
  4 / 3,      // 5: M1
  45 / 32,    // 6: M2
  3 / 2,      // 7: P
  8 / 5,      // 8: D1
  5 / 3,      // 9: D2 / N1
  9 / 5,      // 10: D3 / N2
  15 / 8,     // 11: N3
];

export const SWARASTHANA_SEMITONES = {
  S: 0,
  R1: 1, R2: 2, R3: 3,
  G1: 2, G2: 3, G3: 4,
  M1: 5, M2: 6,
  P: 7,
  D1: 8, D2: 9, D3: 10,
  N1: 9, N2: 10, N3: 11,
};

export const KATTAIS = [
  { id: 'C', label: '1 Kattai (C)', midi: 48, hz: 130.813 },
  { id: 'C#', label: '1.5 Kattai (C#)', midi: 49, hz: 138.591 },
  { id: 'D', label: '2 Kattai (D)', midi: 50, hz: 146.832 },
  { id: 'D#', label: '2.5 Kattai (D#)', midi: 51, hz: 155.563 },
  { id: 'E', label: '3 Kattai (E)', midi: 52, hz: 164.814 },
  { id: 'F', label: '4 Kattai (F)', midi: 53, hz: 174.614 },
  { id: 'F#', label: '4.5 Kattai (F#)', midi: 54, hz: 184.997 },
  { id: 'G', label: '5 Kattai (G)', midi: 55, hz: 195.998 },
  { id: 'G#', label: '5.5 Kattai (G#)', midi: 56, hz: 207.652 },
  { id: 'A', label: '6 Kattai (A)', midi: 57, hz: 220.000 },
  { id: 'A#', label: '6.5 Kattai (A#)', midi: 58, hz: 233.082 },
  { id: 'B', label: '7 Kattai (B)', midi: 59, hz: 246.942 },
];

import { RAGAS, MELAKARTA_RAGAS, JANYA_RAGAS } from './ragas-data.js';
export { RAGAS, MELAKARTA_RAGAS, JANYA_RAGAS };

export const TALAS = {
  adi: {
    id: 'adi',
    name: 'Adi Tala (8 beats)',
    beats: 8,
    angas: [
      { type: 'Laghu', symbol: 'I₄', count: 4 },
      { type: 'Drutam', symbol: 'O', count: 2 },
      { type: 'Drutam', symbol: 'O', count: 2 },
    ],
    accentBeats: [0, 4, 6],
    waveBeats: [5, 7],
  },
  rupaka: {
    id: 'rupaka',
    name: 'Rupaka Tala (3/6 beats)',
    beats: 6,
    angas: [
      { type: 'Drutam', symbol: 'O', count: 2 },
      { type: 'Laghu', symbol: 'I₄', count: 4 },
    ],
    accentBeats: [0, 2],
    waveBeats: [1],
  },
  misra_chapu: {
    id: 'misra_chapu',
    name: 'Misra Chapu (7 beats)',
    beats: 7,
    angas: [
      { type: 'Chapu', symbol: '3+2+2', count: 7 },
    ],
    accentBeats: [0, 3, 5],
    waveBeats: [1],
  },
  khanda_chapu: {
    id: 'khanda_chapu',
    name: 'Khanda Chapu (5 beats)',
    beats: 5,
    angas: [
      { type: 'Chapu', symbol: '2+1+2', count: 5 },
    ],
    accentBeats: [0, 2, 3],
    waveBeats: [],
  },
  jhampa: {
    id: 'jhampa',
    name: 'Misra Jhampa (10 beats)',
    beats: 10,
    angas: [
      { type: 'Laghu', symbol: 'I₇', count: 7 },
      { type: 'Anudrutam', symbol: 'U', count: 1 },
      { type: 'Drutam', symbol: 'O', count: 2 },
    ],
    accentBeats: [0, 7, 8],
    waveBeats: [9],
  },
  triputa: {
    id: 'triputa',
    name: 'Tisra Triputa (7 beats)',
    beats: 7,
    angas: [
      { type: 'Laghu', symbol: 'I₃', count: 3 },
      { type: 'Drutam', symbol: 'O', count: 2 },
      { type: 'Drutam', symbol: 'O', count: 2 },
    ],
    accentBeats: [0, 3, 5],
    waveBeats: [4, 6],
  },
  ata: {
    id: 'ata',
    name: 'Khanda Ata (14 beats)',
    beats: 14,
    angas: [
      { type: 'Laghu', symbol: 'I₅', count: 5 },
      { type: 'Laghu', symbol: 'I₅', count: 5 },
      { type: 'Drutam', symbol: 'O', count: 2 },
      { type: 'Drutam', symbol: 'O', count: 2 },
    ],
    accentBeats: [0, 5, 10, 12],
    waveBeats: [11, 13],
  },
  eka: {
    id: 'eka',
    name: 'Chatusra Eka (4 beats)',
    beats: 4,
    angas: [
      { type: 'Laghu', symbol: 'I₄', count: 4 },
    ],
    accentBeats: [0],
    waveBeats: [],
  },
  free: {
    id: 'free',
    name: 'Free Meter / Verse',
    beats: 4,
    angas: [{ type: 'Free', symbol: '~', count: 4 }],
    accentBeats: [0],
    waveBeats: [],
  },
};

export const SCRIPTS = {
  roman: {
    id: 'roman',
    name: 'Roman (S R G M P D N)',
    ocrLang: 'eng',
    swaras: { S: 'S', R: 'R', G: 'G', M: 'M', P: 'P', D: 'D', N: 'N' },
    aliases: {
      s: 'S', sa: 'S',
      r: 'R', ri: 'R', re: 'R',
      g: 'G', ga: 'G',
      m: 'M', ma: 'M',
      p: 'P', pa: 'P',
      d: 'D', da: 'D', dha: 'D',
      n: 'N', ni: 'N',
    },
    sectionNames: {
      pallavi: 'Pallavi',
      anupallavi: 'Anupallavi',
      muktayi_swaram: 'Muktayi Swaram',
      charanam: 'Charanam',
      ettugada_swaram: 'Ettugada Swaram',
      chittaswaram: 'Chittaswaram',
      verse: 'Verse',
    },
  },
  devanagari: {
    id: 'devanagari',
    name: 'Devanagari / Sanskrit (स रि ग म प ध नि)',
    ocrLang: 'san+hin+eng',
    swaras: { S: 'स', R: 'रि', G: 'ग', M: 'म', P: 'प', D: 'ध', N: 'नि' },
    aliases: {
      'स': 'S', 'सा': 'S',
      'रि': 'R', 'री': 'R', 'रे': 'R', 'र': 'R',
      'ग': 'G', 'गा': 'G',
      'म': 'M', 'मा': 'M',
      'प': 'P', 'पा': 'P',
      'ध': 'D', 'धा': 'D', 'द': 'D', 'दा': 'D',
      'नि': 'N', 'नी': 'N', 'न': 'N',
    },
    sectionNames: {
      pallavi: 'पल्लवी',
      anupallavi: 'अनुपल्लवी',
      muktayi_swaram: 'मुक्तायी स्वरम्',
      charanam: 'चरणम्',
      ettugada_swaram: 'एत्तुगड स्वरम्',
      chittaswaram: 'चिट्टस्वरम्',
      verse: 'श्लोकः',
    },
  },
  telugu: {
    id: 'telugu',
    name: 'Telugu (స రి గ మ ప ద ని)',
    ocrLang: 'tel+eng',
    swaras: { S: 'స', R: 'రి', G: 'గ', M: 'మ', P: 'ప', D: 'ద', N: 'ని' },
    aliases: {
      'స': 'S', 'సా': 'S',
      'రి': 'R', 'రీ': 'R', 'ర': 'R',
      'గ': 'G', 'గా': 'G',
      'మ': 'M', 'మా': 'M',
      'ప': 'P', 'పా': 'P',
      'ద': 'D', 'దా': 'D', 'ధ': 'D', 'ధా': 'D',
      'ని': 'N', 'నీ': 'N', 'న': 'N',
    },
    sectionNames: {
      pallavi: 'పల్లవి',
      anupallavi: 'అనుపల్లవి',
      muktayi_swaram: 'ముక్తాయి స్వరం',
      charanam: 'చరణం',
      ettugada_swaram: 'ఎత్తుగడ స్వరం',
      chittaswaram: 'చిట్టస్వరం',
      verse: 'శ్లోకం',
    },
  },
  tamil: {
    id: 'tamil',
    name: 'Tamil (ஸ ரி க ம ப த நி)',
    ocrLang: 'tam+eng',
    swaras: { S: 'ஸ', R: 'ரி', G: 'க', M: 'ம', P: 'ப', D: 'த', N: 'நி' },
    aliases: {
      'ஸ': 'S', 'ஸா': 'S', 'ச': 'S', 'சா': 'S',
      'ரி': 'R', 'ரீ': 'R', 'ர': 'R',
      'க': 'G', 'கா': 'G',
      'ம': 'M', 'மா': 'M',
      'ப': 'P', 'பா': 'P',
      'த': 'D', 'தா': 'D',
      'நி': 'N', 'நீ': 'N', 'ந': 'N',
    },
    sectionNames: {
      pallavi: 'பல்லவி',
      anupallavi: 'அனுபல்லவி',
      muktayi_swaram: 'முக்தாயி ஸ்வரம்',
      charanam: 'சரணம்',
      ettugada_swaram: 'எத்துகட ஸ்வரம்',
      chittaswaram: 'சிட்டஸ்வரம்',
      verse: 'செய்யுள்',
    },
  },
  kannada: {
    id: 'kannada',
    name: 'Kannada (ಸ ರಿ ಗ ಮ ಪ ದ ನಿ)',
    ocrLang: 'kan+eng',
    swaras: { S: 'ಸ', R: 'ರಿ', G: 'ಗ', M: 'ಮ', P: 'ಪ', D: 'ದ', N: 'ನಿ' },
    aliases: {
      'ಸ': 'S', 'ಸಾ': 'S',
      'ರಿ': 'R', 'ರೀ': 'R', 'ರ': 'R',
      'ಗ': 'G', 'ಗಾ': 'G',
      'ಮ': 'M', 'ಮಾ': 'M',
      'ಪ': 'P', 'ಪಾ': 'P',
      'ದ': 'D', 'ದಾ': 'D', 'ಧ': 'D', 'ಧಾ': 'D',
      'ನಿ': 'N', 'ನೀ': 'N', 'ನ': 'N',
    },
    sectionNames: {
      pallavi: 'ಪಲ್ಲವಿ',
      anupallavi: 'ಅನುಪಲ್ಲವಿ',
      muktayi_swaram: 'ಮುಕ್ತಾಯಿ ಸ್ವರ',
      charanam: 'ಚರಣ',
      ettugada_swaram: 'ಎತ್ತುಗಡ ಸ್ವರ',
      chittaswaram: 'ಚಿಟ್ಟಸ್ವರ',
      verse: 'ಶ್ಲೋಕ',
    },
  },
  malayalam: {
    id: 'malayalam',
    name: 'Malayalam (സ രി ഗ മ പ ധ നി)',
    ocrLang: 'mal+eng',
    swaras: { S: 'സ', R: 'രി', G: 'ഗ', M: 'മ', P: 'പ', D: 'ധ', N: 'നി' },
    aliases: {
      'സ': 'S', 'സാ': 'S',
      'രി': 'R', 'രീ': 'R', 'ര': 'R',
      'ഗ': 'G', 'ഗാ': 'G',
      'മ': 'M', 'മാ': 'M',
      'പ': 'P', 'പാ': 'P',
      'ധ': 'D', 'ധാ': 'D', 'ദ': 'D', 'ദാ': 'D',
      'നി': 'N', 'നീ': 'N', 'ന': 'N',
    },
    sectionNames: {
      pallavi: 'പല്ലവി',
      anupallavi: 'അനുപല്ലവി',
      muktayi_swaram: 'മുക്തായി സ്വരം',
      charanam: 'ചരണം',
      ettugada_swaram: 'എത്തുഗഡ സ്വരം',
      chittaswaram: 'ചിട്ടസ്വരം',
      verse: 'ശ്ലോകം',
    },
  },
};

export const MUSIC_FORMS = {
  sarali_varisai: {
    id: 'sarali_varisai',
    name: 'Sarali Varisai (Sarlavarse)',
    description: 'Foundational scale exercises, traditionally practiced across 3 speeds (Trikala).',
    supportsTrikala: true,
    defaultPerformance: {
      mode: 'trikala',
      trikalaSpeeds: [1, 2, 4],
      defaultRepeats: 2,
    },
  },
  janta_varisai: {
    id: 'janta_varisai',
    name: 'Janta / Chanda Varisai (Chandivarse)',
    description: 'Paired-note (twin swara) and rhythmic exercises across 3 speeds.',
    supportsTrikala: true,
    defaultPerformance: {
      mode: 'trikala',
      trikalaSpeeds: [1, 2, 4],
      defaultRepeats: 2,
    },
  },
  dhatu_varisai: {
    id: 'dhatu_varisai',
    name: 'Dhatu Varisai',
    description: 'Zig-zag interval swara patterns for voice and finger agility.',
    supportsTrikala: true,
    defaultPerformance: {
      mode: 'trikala',
      trikalaSpeeds: [1, 2],
      defaultRepeats: 2,
    },
  },
  alankaram: {
    id: 'alankaram',
    name: 'Sapta Tala Alankaram',
    description: 'Structured melodic phrases set across the 7 Carnatic Talas.',
    supportsTrikala: true,
    defaultPerformance: {
      mode: 'trikala',
      trikalaSpeeds: [1, 2, 4],
      defaultRepeats: 2,
    },
  },
  geetham: {
    id: 'geetham',
    name: 'Geetham',
    description: 'Simple melodic songs with direct syllable-to-swara alignment.',
    supportsTrikala: false,
    defaultPerformance: {
      mode: 'sequential',
      defaultRepeats: 2,
    },
  },
  swarajathi: {
    id: 'swarajathi',
    name: 'Swarajathi',
    description: 'Compositions with Pallavi, Anupallavi, and alternating Charanam swara-sahitya passages.',
    supportsTrikala: false,
    defaultPerformance: {
      mode: 'varnam',
      returnToPallaviAfterMuktayi: true,
      interleaveCharanam: true,
      defaultRepeats: 2,
    },
  },
  varnam: {
    id: 'varnam',
    name: 'Varnam (Tana / Pada Varnam)',
    description: 'Concert centerpiece: Pallavi, Anupallavi, Muktayi Swaram, Charanam & Ettugada Swaras cycling back to Charanam.',
    supportsTrikala: false,
    defaultPerformance: {
      mode: 'varnam',
      returnToPallaviAfterMuktayi: true,
      interleaveCharanam: true,
      pallaviRepeats: 2,
      anupallaviRepeats: 2,
      muktayiRepeats: 1,
      charanamRepeats: 2,
      ettugadaRepeats: 1,
      charanamReturnRepeats: 1,
    },
  },
  kirtanam: {
    id: 'kirtanam',
    name: 'Kirtanam / Kriti',
    description: 'Devotional/concert composition: Pallavi → Anupallavi → Pallavi → Charanam → Pallavi.',
    supportsTrikala: false,
    defaultPerformance: {
      mode: 'kirtanam',
      returnToPallaviAfterAnupallavi: true,
      returnToPallaviAfterCharanam: true,
      pallaviRepeats: 2,
      anupallaviRepeats: 2,
      charanamRepeats: 1,
      chittaswaramRepeats: 1,
    },
  },
  padam: {
    id: 'padam',
    name: 'Padam / Javali',
    description: 'Expressive lyrical form performed in slow/medium tempo with Pallavi, Anupallavi, and Charanams.',
    supportsTrikala: false,
    defaultPerformance: {
      mode: 'kirtanam',
      returnToPallaviAfterAnupallavi: true,
      returnToPallaviAfterCharanam: true,
      pallaviRepeats: 2,
      anupallaviRepeats: 2,
      charanamRepeats: 1,
    },
  },
  tillana: {
    id: 'tillana',
    name: 'Tillana',
    description: 'Rhythmic brisk concert finale with rhythmic jatis (solkattu), swaras, and sahitya.',
    supportsTrikala: false,
    defaultPerformance: {
      mode: 'kirtanam',
      returnToPallaviAfterAnupallavi: true,
      returnToPallaviAfterCharanam: true,
      pallaviRepeats: 2,
      anupallaviRepeats: 2,
      charanamRepeats: 1,
    },
  },
  verse: {
    id: 'verse',
    name: 'Sloka / Viruttam / Verse',
    description: 'Free-meter or metered devotional verses and chandas.',
    supportsTrikala: false,
    defaultPerformance: {
      mode: 'sequential',
      defaultRepeats: 1,
    },
  },
};

/**
 * Built-in authentic Carnatic compositions & exercises.
 * Notation follows the user's convention:
 *   - lowercase s r g m p d n = Middle Octave (Madhya Sthayi)
 *   - UPPERCASE S R G M P D N = Higher Octave (Tara Sthayi, rendered with dot above Ṡ)
 *   - .s or s. (or ṣ) = Lower Octave (Mandra Sthayi, rendered with dot below Ṣ)
 */
export const SAMPLE_COMPOSITIONS = [
  {
    id: 'varnam-ninnukori-mohanam',
    title: 'Ninnu Kori (Adi Tala Varnam)',
    composer: 'Poochi Srinivasa Iyengar',
    form: 'varnam',
    raga: 'mohanam',
    tala: 'adi',
    tempo: 84,
    script: 'roman',
    text: `# Pallavi
Swara:   ggr, | ssrr | ggrs | rgpg | p,dp | S, dp | gdpg | rsrg ||
Sahitya: Nin,nu, | ko,ri, | yun,na, | nu,ra, | ni,khi,- | la, lo,- | ka,na,- | ya,ka, ||

# Anupallavi
Swara:   p,p, | gpdp | S,S, | dSRG | RS dS | RS dp | gdpg | rsrg ||
Sahitya: Nan,nu, | pa,lim, | pa,sa, | ma,ya, | mu,ra, na,me,- | la,je,- | si,na, ||

# Muktayi Swaram
Swara:   grgp grsr | gpdS dpgr | srgp dSRG | RSdp gdpg ||
Sahitya: - - - - | - - - - | - - - - | - - - - ||

# Charanam
Swara:   p,dp | g,pg | rsrg | p,d, | S,dp | g,pg | r,s, | .dsrg ||
Sahitya: San,nu,- | tam,ga, | sri,ni,- | va,sa, | nan,nu, | ka,ru,- | nin,chu,- | ra,,, ||

# Ettugada Swaram 1
Swara:   p , , , | g , , , | r , , , | s , , , | .d , s , | r , g , | p , d , | S , , , ||
Sahitya: - - - - | - - - - | - - - - | - - - - | - - - - | - - - - | - - - - | - - - - ||

# Ettugada Swaram 2
Swara:   p d p g | r g p d | S d p g | r s .d s | r g p d | S R G R | S d p g | r s r g ||
Sahitya: - - - - | - - - - | - - - - | - - - - | - - - - | - - - - | - - - - | - - - - ||

# Ettugada Swaram 3
Swara:   G R S d | p d S R | G R S d | p g r s | r g p d | S R G P | G R S d | p d S , ||
Sahitya: - - - - | - - - - | - - - - | - - - - | - - - - | - - - - | - - - - | - - - - ||

# Ettugada Swaram 4
Swara:   S , R G | R S d S | R S d p | g p d S | d p g r | s r g p | d S R G | R S d p ||
Sahitya: - - - - | - - - - | - - - - | - - - - | - - - - | - - - - | - - - - | - - - - ||`,
  },
  {
    id: 'sarali-varisai-1',
    title: 'Sarali Varisai 1–4',
    composer: 'Purandara Dasa',
    form: 'sarali_varisai',
    raga: 'mayamalavagowla',
    tala: 'adi',
    tempo: 92,
    script: 'roman',
    text: `# Exercise 1 (Arohanam & Avarohanam)
Swara:   s r g m | p d | n S || S n d p | m g | r s ||

# Exercise 2
Swara:   s r s r | s r | g m || s r g m | p d | n S ||
Swara:   S n S n | S n | d p || S n d p | m g | r s ||

# Exercise 3
Swara:   s r g s | r g | s r || s r g m | p d | n S ||
Swara:   S n d S | n d | S n || S n d p | m g | r s ||

# Exercise 4
Swara:   s r g m | s r | g m || s r g m | p d | n S ||
Swara:   S n d p | S n | d p || S n d p | m g | r s ||`,
  },
  {
    id: 'janta-varisai-1',
    title: 'Janta Varisai 1–3 (Chandivarse)',
    composer: 'Purandara Dasa',
    form: 'janta_varisai',
    raga: 'mayamalavagowla',
    tala: 'adi',
    tempo: 88,
    script: 'roman',
    text: `# Janta Exercise 1 (Twin Notes)
Swara:   s s r r | g g | m m || p p d d | n n | S S ||
Swara:   S S n n | d d | p p || m m g g | r r | s s ||

# Janta Exercise 2
Swara:   s s r r | g g | m m || r r g g | m m | p p ||
Swara:   g g m m | p p | d d || m m p p | d d | n n ||
Swara:   p p d d | n n | S S || S S n n | d d | p p ||

# Janta Exercise 3 (Dhatu Pattern)
Swara:   s m g m | r g | s r || s r g m | p d | n S ||
Swara:   S p d p | n d | S n || S n d p | m g | r s ||`,
  },
  {
    id: 'alankaram-rupaka',
    title: 'Rupaka Tala Alankaram',
    composer: 'Purandara Dasa',
    form: 'alankaram',
    raga: 'mayamalavagowla',
    tala: 'rupaka',
    tempo: 88,
    script: 'roman',
    text: `# Rupaka Alankaram (6 beats per Avartanam)
Swara:   s r | s r g m | r g | r g m p | g m | g m p d | m p | m p d n | p d | p d n S ||
Swara:   S n | S n d p | n d | n d p m | d p | d p m g | p m | p m g r | m g | m g r s ||`,
  },
  {
    id: 'geetham-sri-gananatha',
    title: 'Sri Gananatha (Geetham)',
    composer: 'Purandara Dasa',
    form: 'geetham',
    raga: 'malahari',
    tala: 'rupaka',
    tempo: 86,
    script: 'roman',
    text: `# Pallavi
Swara:   m p | dSSR | R S | d p mp ||
Sahitya: Sri ga- | na-na,-,tha | sin-dhu- | ra var,-,na ||
Swara:   r m | pdmp | d p | mgrs ||
Sahitya: ka-ru- | na-sa,-,ga- | ra ka- | ri-va-da-na ||

# Anupallavi
Swara:   s r | mg rs | r m | g r s.d ||
Sahitya: lam-bo- | da-ra la-ku- | mi-ka- | ra am,-,-,ba ||
Swara:   s r | m,gr | s r | gr s, ||
Sahitya: su-ta | a,-,ma-ra | vi-nu- | ta am,-,ba ||`,
  },
  {
    id: 'kriti-vatapi-hamsadhwani',
    title: 'Vatapi Ganapatim Bhaje (Kirtanam)',
    composer: 'Muthuswami Dikshitar',
    form: 'kirtanam',
    raga: 'hamsadhwani',
    tala: 'adi',
    tempo: 78,
    script: 'roman',
    text: `# Pallavi
Swara:   p,gr | s,.n.p | s,rg | r,s, | g,p, | n,pg | rsrg | rs .n.p ||
Sahitya: Va,ta,- | pi, ga-na- | pa,tim, | bha,je, | ham, va,- | ra,nam, | va-ra-pra- | dam sri,, ||

# Anupallavi
Swara:   p,p, | p,gp | n,n, | S, np | S,RG | R Snp | gpnS | R Snp ||
Sahitya: Bhu,ta,- | di,sam,- | se,vi,- | ta, cha-ra- | nam,bhu,- | ta bhau,ti- | ka-pra-pan- | cha bha-ra-nam ||

# Charanam
Swara:   p,gp | n,pg | r,gp | grs, | gpnS | R,Sn | pgrs | rgpn ||
Sahitya: Pu,ra, | kum,bha, | sam,bha-va | mu-ni-va-ra | pra,pu,- | ji,tam, | tri-ko-na | ma-dhya-ga-tam ||`,
  },
  {
    id: 'varnam-telugu-sample',
    title: 'నిన్ను కోరి (Telugu Varnam Sample)',
    composer: 'Traditional',
    form: 'varnam',
    raga: 'mohanam',
    tala: 'adi',
    tempo: 84,
    script: 'telugu',
    text: `# పల్లవి
Swara:   గగరి, | ససరిరి | గగరిస | రిగపగ | ప,దప | స̇, దప | గదపగ | రిసరిగ ||
Sahitya: నిన్,ను, | కో,రి, | యున్,న, | ను,రా, | ని,ఖి,- | ల, లో,- | క,నా,- | య,కా, ||

# అనుపల్లవి
Swara:   ప,ప, | గపదప | స̇,స̇, | దస̇రి̇గ̇ | రి̇స̇ దస̇ | రి̇స̇ దప | గదపగ | రిసరిగ ||
Sahitya: నన్,ను, | పా,లిం, | ప,స, | మ,య, | ము,రా, నా,మే,- | ల,జే,- | సి,నా, ||

# చరణం
Swara:   ప,దప | గ,పగ | రిసరిగ | ప,ద, | స̇,దప | గ,పగ | రి,స, | ద̣సరిగ ||
Sahitya: సన్,ను,- | తాం,గ, | శ్రీ,ని,- | వా,స, | నన్,ను, | క,రు,- | ణిం,చు,- | రా,,, ||`,
  },
];
