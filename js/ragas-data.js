/**
 * Complete 72 Melakarta Ragas & Carnatic Janya Ragas Database
 */

const MELAKARTA_NAMES = [
  // 1-6: Indu Chakra (R1 G1 M1)
  'Kanakangi', 'Ratnangi', 'Ganamurti', 'Vanaspati', 'Manavati', 'Tanarupi',
  // 7-12: Netra Chakra (R1 G2 M1)
  'Senavati', 'Hanumatodi', 'Dhenuka', 'Natakapriya', 'Kokilapriya', 'Rupavati',
  // 13-18: Agni Chakra (R1 G3 M1)
  'Gayakapriya', 'Vakulabharanam', 'Mayamalavagowla', 'Chakravakam', 'Suryakantam', 'Hatakambari',
  // 19-24: Veda Chakra (R2 G2 M1)
  'Jhankaradhwani', 'Natabhairavi', 'Keeravani', 'Kharaharapriya', 'Gourimanohari', 'Varunapriya',
  // 25-30: Bana Chakra (R2 G3 M1)
  'Mararanjani', 'Charukesi', 'Sarasangi', 'Harikambhoji', 'Dheerasankarabharanam', 'Naganandini',
  // 31-36: Rutu Chakra (R3 G3 M1)
  'Yagapriya', 'Ragavardhini', 'Gangeyabhushani', 'Vagadheeswari', 'Shulini', 'Chalanata',
  // 37-42: Rishi Chakra (R1 G1 M2)
  'Salagam', 'Jalarnavam', 'Jhalavarali', 'Navaneetam', 'Pavani', 'Raghupriya',
  // 43-48: Vasu Chakra (R1 G2 M2)
  'Gavambhodi', 'Bhavapriya', 'Shubhapantuvarali', 'Shadvidhamargini', 'Suvarnangi', 'Divyamani',
  // 49-54: Brahma Chakra (R1 G3 M2)
  'Dhavalambari', 'Namanarayani', 'Kamavardhini', 'Ramapriya', 'Gamanashrama', 'Vishwambari',
  // 55-60: Disi Chakra (R2 G2 M2)
  'Shyamalangi', 'Shanmukhapriya', 'Simhendramadhyamam', 'Hemavati', 'Dharmavati', 'Neetimati',
  // 61-66: Rudra Chakra (R2 G3 M2)
  'Kantamani', 'Rishabhapriya', 'Latangi', 'Vachaspati', 'Mechakalyani', 'Chitrambari',
  // 67-72: Aditya Chakra (R3 G3 M2)
  'Sucharitra', 'Jyotiswarupini', 'Dhatuvardani', 'Nasikabhushani', 'Kosalam', 'Rasikapriya',
];

const CHAKRA_NAMES = [
  'Indu', 'Netra', 'Agni', 'Veda', 'Bana', 'Rutu',
  'Rishi', 'Vasu', 'Brahma', 'Disi', 'Rudra', 'Aditya',
];

const RG_PAIRS = [
  ['R1', 'G1'],
  ['R1', 'G2'],
  ['R1', 'G3'],
  ['R2', 'G2'],
  ['R2', 'G3'],
  ['R3', 'G3'],
];

const DN_PAIRS = [
  ['D1', 'N1'],
  ['D1', 'N2'],
  ['D1', 'N3'],
  ['D2', 'N2'],
  ['D2', 'N3'],
  ['D3', 'N3'],
];

// Preserve legacy canonical IDs for popular Melakartas
const MELAKARTA_LEGACY_IDS = {
  8: 'todi',
  15: 'mayamalavagowla',
  22: 'kharaharapriya',
  28: 'harikambhoji',
  29: 'shankarabharanam',
  65: 'kalyani',
};

function buildAll72Melakartas() {
  const result = {};
  for (let idx = 0; idx < 72; idx++) {
    const number = idx + 1;
    const name = MELAKARTA_NAMES[idx];
    const chakraIdx = Math.floor(idx / 6);
    const posInChakra = idx % 6;
    const madhyama = idx < 36 ? 'M1' : 'M2';
    const [R, G] = RG_PAIRS[chakraIdx % 6];
    const [D, N] = DN_PAIRS[posInChakra];
    const id = MELAKARTA_LEGACY_IDS[number] || name.toLowerCase().replace(/[^a-z0-9]+/g, '_');

    result[id] = {
      id,
      melaNumber: number,
      chakra: CHAKRA_NAMES[chakraIdx],
      category: 'melakarta',
      name: `${number}. ${name} (Mela ${number})`,
      shortName: name,
      arohanam: `S ${R} ${G} ${madhyama} P ${D} ${N} Ṡ`,
      avarohanam: `Ṡ ${N} ${D} P ${madhyama} ${G} ${R} S`,
      map: { S: 'S', R, G, M: madhyama, P: 'P', D, N },
    };
  }
  return result;
}

const JANYA_SPECS = [
  // Mela 1-7
  ['kanakambari', 'Kanakambari', 1, 'S R1 M1 P D1 Ṡ', 'Ṡ N1 D1 P M1 G1 R1 S', { R: 'R1', G: 'G1', M: 'M1', D: 'D1', N: 'N1' }],
  ['lavangi', 'Lavangi', 1, 'S R1 M1 D1 Ṡ', 'Ṡ D1 M1 R1 S', { R: 'R1', G: 'G1', M: 'M1', D: 'D1', N: 'N1' }],
  ['revati', 'Revati', 2, 'S R1 M1 P N2 Ṡ', 'Ṡ N2 P M1 R1 S', { R: 'R1', G: 'G1', M: 'M1', D: 'D1', N: 'N2' }],
  ['phenadyuti', 'Phenadyuti', 2, 'S R1 M1 P D1 P N2 Ṡ', 'Ṡ N2 D1 P M1 G1 R1 S', { R: 'R1', G: 'G1', M: 'M1', D: 'D1', N: 'N2' }],
  ['samanta', 'Samanta', 3, 'S R1 G1 M1 P D1 N3 Ṡ', 'Ṡ N3 D1 P M1 G1 R1 S', { R: 'R1', G: 'G1', M: 'M1', D: 'D1', N: 'N3' }],
  ['kalavati', 'Kalavati', 16, 'S R1 M1 P D2 Ṡ', 'Ṡ D2 P M1 G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],

  // Mela 8 (Hanumatodi)
  ['asaveri', 'Asaveri', 8, 'S R1 M1 P D1 Ṡ', 'Ṡ N2 Ṡ P D1 M1 P R1 G2 R1 S', { R: 'R1', G: 'G2', M: 'M1', D: 'D1', N: 'N2' }],
  ['bhupalam', 'Bhupalam', 8, 'S R1 G2 P D1 Ṡ', 'Ṡ D1 P G2 R1 S', { R: 'R1', G: 'G2', M: 'M1', D: 'D1', N: 'N2' }],
  ['dhanyasi', 'Dhanyasi', 8, 'S G2 M1 P N2 Ṡ', 'Ṡ N2 D1 P M1 G2 R1 S', { R: 'R1', G: 'G2', M: 'M1', D: 'D1', N: 'N2' }],
  ['hindolavasantham', 'Hindolavasantham', 8, 'S G2 M1 P D1 N2 D1 Ṡ', 'Ṡ N2 D1 P M1 D1 M1 G2 S', { R: 'R1', G: 'G2', M: 'M1', D: 'D1', N: 'N2' }],
  ['punnagavarali', 'Punnagavarali', 8, 'N2 S R1 G2 M1 P D1 N2', 'N2 D1 P M1 G2 R1 S N2', { R: 'R1', G: 'G2', M: 'M1', D: 'D1', N: 'N2' }],
  ['shuddha_todi', 'Shuddha Todi', 8, 'S R1 G2 M1 D1 N2 Ṡ', 'Ṡ N2 D1 M1 G2 R1 S', { R: 'R1', G: 'G2', M: 'M1', D: 'D1', N: 'N2' }],
  ['sindhubhairavi', 'Sindhubhairavi', 10, 'S R2 G2 M1 G2 P D1 N2 Ṡ', 'Ṡ N2 D1 P M1 G2 R1 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D1', N: 'N2' }],
  ['ahiri', 'Ahiri', 8, 'S R1 S G2 M1 P D1 N2 Ṡ', 'Ṡ N2 D1 P M1 G2 R1 S', { R: 'R1', G: 'G2', M: 'M1', D: 'D1', N: 'N2' }],

  // Mela 9-14
  ['bhinnashadjam', 'Bhinnashadjam', 9, 'S R1 G2 R1 P M1 P N3 Ṡ', 'Ṡ D1 P M1 G2 R1 S', { R: 'R1', G: 'G2', M: 'M1', D: 'D1', N: 'N3' }],
  ['vasantha_bhairavi', 'Vasantha Bhairavi', 14, 'S R1 G3 M1 D1 N2 Ṡ', 'Ṡ N2 D1 M1 P M1 G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D1', N: 'N2' }],

  // Mela 15 (Mayamalavagowla)
  ['malahari', 'Malahari', 15, 'S R1 M1 P D1 Ṡ', 'Ṡ D1 P M1 G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D1', N: 'N3' }],
  ['saveri', 'Saveri', 15, 'S R1 M1 P D1 Ṡ', 'Ṡ N3 D1 P M1 G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D1', N: 'N3' }],
  ['gowla', 'Gowla', 15, 'S R1 M1 P N3 Ṡ', 'Ṡ N3 P M1 R1 G3 M1 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D1', N: 'N3' }],
  ['bowli', 'Bowli', 15, 'S R1 G3 P D1 Ṡ', 'Ṡ N3 D1 P G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D1', N: 'N3' }],
  ['gaulipantu', 'Gowlipantu', 15, 'S R1 M1 P N3 Ṡ', 'Ṡ N3 D1 P M1 D1 M1 G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D1', N: 'N3' }],
  ['jaganmohini', 'Jaganmohini', 15, 'S G3 M1 P N3 Ṡ', 'Ṡ N3 P M1 G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D1', N: 'N3' }],
  ['lalita', 'Lalita', 15, 'S R1 G3 M1 D1 N3 Ṡ', 'Ṡ N3 D1 M1 G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D1', N: 'N3' }],
  ['mechabowli', 'Mechabowli', 15, 'S R1 G3 P D1 Ṡ', 'Ṡ N3 D1 P M1 G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D1', N: 'N3' }],
  ['nadanamakriya', 'Nadanamakriya', 15, 'S R1 G3 M1 P D1 N3', 'N3 D1 P M1 G3 R1 S N3', { R: 'R1', G: 'G3', M: 'M1', D: 'D1', N: 'N3' }],
  ['paraju', 'Paraju (Paras)', 15, 'S G3 M1 P D1 N3 Ṡ', 'Ṡ N3 D1 P M1 G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D1', N: 'N3' }],
  ['revagupti', 'Revagupti', 15, 'S R1 G3 P D1 Ṡ', 'Ṡ D1 P G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D1', N: 'N3' }],
  ['sindhuramakriya', 'Sindhuramakriya', 15, 'S G3 M1 P D1 N3 Ṡ', 'Ṡ N3 P M1 G3 R1 G3 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D1', N: 'N3' }],
  ['takka', 'Takka', 15, 'S R1 S G3 M1 P M1 D1 N3 Ṡ', 'Ṡ N3 D1 P M1 G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D1', N: 'N3' }],
  ['vasantha', 'Vasantha', 17, 'S M1 G3 M1 D2 N3 Ṡ', 'Ṡ N3 D2 M1 G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],

  // Mela 16-17
  ['bindumalini', 'Bindumalini', 16, 'S G3 R1 G3 M1 P N2 Ṡ', 'Ṡ N2 Ṡ D2 P G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['malayamarutam', 'Malayamarutam', 16, 'S R1 G3 P D2 N2 Ṡ', 'Ṡ N2 D2 P G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['valaji', 'Valaji', 16, 'S G3 P D2 N2 Ṡ', 'Ṡ N2 D2 P G3 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['vegavahini', 'Vegavahini', 16, 'S R1 G3 M1 D2 N2 D2 Ṡ', 'Ṡ N2 D2 P M1 G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['bhairavam', 'Bhairavam', 17, 'S R1 G3 M1 P D2 N3 Ṡ', 'Ṡ D2 P M1 G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['sowrashtram', 'Sowrashtram', 17, 'S R1 G3 M1 P M1 D2 N3 Ṡ', 'Ṡ N3 D2 N2 D2 P M1 G3 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['supradeepam', 'Supradeepam', 17, 'S R1 M1 P D2 N3 Ṡ', 'Ṡ N3 D2 P M1 G3 M1 R1 S', { R: 'R1', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],

  // Mela 20 (Natabhairavi)
  ['anandabhairavi', 'Anandabhairavi', 20, 'S G2 R2 G2 M1 P D2 P Ṡ', 'Ṡ N2 D2 P M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['bhairavi', 'Bhairavi', 20, 'S R2 G2 M1 P D2 N2 Ṡ', 'Ṡ N2 D1 P M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['darbari_kanada', 'Darbari Kanada', 20, 'S R2 G2 M1 P D1 N2 Ṡ', 'Ṡ D1 N2 P M1 P G2 M1 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D1', N: 'N2' }],
  ['hindolam', 'Hindolam', 20, 'S G2 M1 D1 N2 Ṡ', 'Ṡ N2 D1 M1 G2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D1', N: 'N2' }],
  ['jayantasri', 'Jayantasri', 20, 'S G2 M1 D1 N2 Ṡ', 'Ṡ N2 D1 M1 P M1 G2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D1', N: 'N2' }],
  ['jingla', 'Jingla', 20, 'S R2 G2 M1 P D1 N2 D1 P Ṡ', 'Ṡ N2 D1 P M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D1', N: 'N2' }],
  ['jonpuri', 'Jonpuri', 20, 'S R2 M1 P D1 N2 Ṡ', 'Ṡ N2 D1 P M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D1', N: 'N2' }],
  ['manji', 'Manji', 20, 'S R2 G2 M1 P D2 N2 Ṡ', 'Ṡ N2 D1 P M1 P M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['saramati', 'Saramati', 20, 'S R2 G2 M1 P D1 N2 Ṡ', 'Ṡ N2 D1 M1 G2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D1', N: 'N2' }],
  ['shuddha_desi', 'Shuddha Desi', 20, 'S R2 G2 M1 P D1 N2 Ṡ', 'Ṡ N2 D1 P M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D1', N: 'N2' }],

  // Mela 21 (Keeravani)
  ['chandrakauns', 'Chandrakauns', 21, 'S G2 M1 D1 N3 Ṡ', 'Ṡ N3 D1 M1 G2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D1', N: 'N3' }],
  ['kiranavali', 'Kiranavali', 21, 'S R2 G2 M1 P D1 N3 Ṡ', 'Ṡ P M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D1', N: 'N3' }],
  ['vasantamukhari', 'Vasantamukhari', 21, 'S R2 G2 M1 D1 N3 Ṡ', 'Ṡ N3 D1 M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D1', N: 'N3' }],

  // Mela 22 (Kharaharapriya)
  ['abheri', 'Abheri', 22, 'S G2 M1 P N2 Ṡ', 'Ṡ N2 D2 P M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['abhogi', 'Abhogi', 22, 'S R2 G2 M1 D2 Ṡ', 'Ṡ D2 M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['andolika', 'Andolika', 22, 'S R2 M1 P N2 Ṡ', 'Ṡ N2 D2 M1 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['bageshri', 'Bageshri', 22, 'S G2 M1 D2 N2 Ṡ', 'Ṡ N2 D2 M1 P D2 G2 M1 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['brindavana_saranga', 'Brindavana Saranga', 22, 'S R2 M1 P N3 Ṡ', 'Ṡ N2 P M1 R2 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N3' }],
  ['darbar', 'Darbar', 22, 'S R2 M1 P D2 N2 Ṡ', 'Ṡ N2 D2 P M1 R2 G2 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['devamanohari', 'Devamanohari', 22, 'S R2 M1 P D2 N2 Ṡ', 'Ṡ N2 D2 N2 P M1 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['huseni', 'Huseni', 22, 'S R2 G2 M1 P N2 D2 M1 P N2 Ṡ', 'Ṡ N2 D1 P M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['kanada', 'Kanada', 22, 'S R2 G2 M1 P M1 D2 N2 Ṡ', 'Ṡ N2 P M1 G2 M1 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['kapi', 'Kapi', 22, 'S R2 M1 P N3 Ṡ', 'Ṡ N2 D2 N2 P M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['karnataka_devagandhari', 'Karnataka Devagandhari', 22, 'S G2 M1 P N2 Ṡ', 'Ṡ N2 D2 P M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['madhyamavati', 'Madhyamavati', 22, 'S R2 M1 P N2 Ṡ', 'Ṡ N2 P M1 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['manirangu', 'Manirangu', 22, 'S R2 M1 P N2 Ṡ', 'Ṡ N2 P M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['mukhari', 'Mukhari', 22, 'S R2 M1 P N2 D2 Ṡ', 'Ṡ N2 D1 P M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['nayaki', 'Nayaki', 22, 'S R2 M1 P D2 N2 D2 P Ṡ', 'Ṡ N2 D2 P M1 R2 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['reetigowla', 'Reetigowla', 22, 'S G2 R2 G2 M1 N2 D2 M1 N2 N2 Ṡ', 'Ṡ N2 D2 M1 G2 M1 P M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['salagabhairavi', 'Salagabhairavi', 22, 'S R2 M1 P D2 Ṡ', 'Ṡ N2 D2 P M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['shahana', 'Shahana', 22, 'S R2 G2 M1 P M1 D2 N2 Ṡ', 'Ṡ N2 D2 P M1 G2 M1 R2 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['shivaranjani', 'Shivaranjani', 22, 'S R2 G2 P D2 Ṡ', 'Ṡ D2 P G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['shri', 'Shri', 22, 'S R2 M1 P N2 Ṡ', 'Ṡ N2 P D2 N2 P M1 R2 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['shriranjani', 'Shriranjani', 22, 'S R2 G2 M1 D2 N2 Ṡ', 'Ṡ N2 D2 M1 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['shuddha_bangala', 'Shuddha Bangala', 22, 'S R2 M1 P D2 Ṡ', 'Ṡ D2 P M1 R2 G2 R2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['shuddha_dhanyasi', 'Shuddha Dhanyasi', 22, 'S G2 M1 P N2 Ṡ', 'Ṡ N2 P M1 G2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],
  ['udayaravichandrika', 'Udayaravichandrika', 22, 'S G2 M1 P N2 Ṡ', 'Ṡ N2 P M1 G2 S', { R: 'R2', G: 'G2', M: 'M1', D: 'D2', N: 'N2' }],

  // Mela 26-27
  ['tarangini', 'Tarangini', 26, 'S R2 G3 P D2 N1 D2 Ṡ', 'Ṡ D2 P G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N1' }],
  ['nalinakanti', 'Nalinakanti', 27, 'S G3 R2 M1 P N3 Ṡ', 'Ṡ N3 P M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D1', N: 'N3' }],

  // Mela 28 (Harikambhoji)
  ['bahudari', 'Bahudari', 28, 'S G3 M1 P D2 N2 Ṡ', 'Ṡ N2 P M1 G3 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['balahamsa', 'Balahamsa', 28, 'S R2 M1 P D2 Ṡ', 'Ṡ N2 D2 P M1 R2 M1 G3 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['chenchurutti', 'Chenchurutti', 28, 'D2 S R2 G3 M1 P D2 N2', 'N2 D2 P M1 G3 R2 S N2 D2', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['dwijavanti', 'Dwijavanti', 28, 'S R2 M1 G3 M1 P D2 Ṡ', 'Ṡ N2 D2 P M1 G3 R2 G2 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['eesamanohari', 'Eesamanohari', 28, 'S R2 G3 M1 P D2 N2 Ṡ', 'Ṡ N2 D2 P M1 R2 M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['jenjhuti', 'Jenjhuti', 28, 'D2 S R2 G3 M1 P D2 N2', 'D2 P M1 G3 R2 S N2 D2 P D2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['kamas', 'Kamas', 28, 'S M1 G3 M1 P D2 N2 Ṡ', 'Ṡ N2 D2 P M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['kamboji', 'Kamboji', 28, 'S R2 G3 M1 P D2 Ṡ', 'Ṡ N2 D2 P M1 G3 R2 S (N3 P D2 Ṡ)', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['kedaragowla', 'Kedaragowla', 28, 'S R2 M1 P N2 Ṡ', 'Ṡ N2 D2 P M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['kunthalavarali', 'Kunthalavarali', 28, 'S M1 P D2 N2 D2 Ṡ', 'Ṡ N2 D2 P M1 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['mohanam', 'Mohanam', 28, 'S R2 G3 P D2 Ṡ', 'Ṡ D2 P G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['nattakurinji', 'Nattakurinji', 28, 'S R2 G3 M1 N2 D2 N2 P D2 N2 Ṡ', 'Ṡ N2 D2 M1 G3 M1 P G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['navarasa_kannada', 'Navarasa Kannada', 28, 'S G3 M1 P Ṡ', 'Ṡ N2 D2 M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['pratapavarali', 'Pratapavarali', 28, 'S R2 M1 P D2 P Ṡ', 'Ṡ D2 P M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['ravichandrika', 'Ravichandrika', 28, 'S R2 G3 M1 D2 N2 D2 Ṡ', 'Ṡ N2 D2 M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['sahana', 'Sahana', 28, 'S R2 G3 M1 P M1 D2 N2 Ṡ', 'Ṡ N2 Ṡ D2 N2 D2 P M1 G3 M1 R2 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['saraswati_manohari', 'Saraswati Manohari', 28, 'S R2 G3 M1 D2 Ṡ', 'Ṡ D2 N2 P M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['suddha_tarangini', 'Suddha Tarangini', 28, 'S R2 M1 P D2 Ṡ', 'Ṡ N2 D2 P M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['surutti', 'Surutti', 28, 'S R2 M1 P N2 Ṡ', 'Ṡ N2 D2 P M1 G3 P M1 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['yadukula_kamboji', 'Yadukula Kamboji', 28, 'S R2 M1 P D2 Ṡ', 'Ṡ N2 D2 P M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],

  // Mela 29 (Dheerasankarabharanam)
  ['arabhi', 'Arabhi', 29, 'S R2 M1 P D2 Ṡ', 'Ṡ N3 D2 P M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['atana', 'Atana', 29, 'S R2 M1 P N3 Ṡ', 'Ṡ N3 D2 P M1 P G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['begada', 'Begada', 29, 'S G3 R2 G3 M1 P D2 P Ṡ', 'Ṡ N3 D2 P M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['behag', 'Behag', 29, 'S G3 M1 P N3 D2 N3 Ṡ', 'Ṡ N3 D2 P M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['bilahari', 'Bilahari', 29, 'S R2 G3 P D2 Ṡ', 'Ṡ N3 D2 P M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['budhamanohari', 'Budhamanohari', 29, 'S R2 G3 M1 Ṡ P Ṡ', 'Ṡ P M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['devagandhari', 'Devagandhari', 29, 'S R2 M1 P D2 Ṡ', 'Ṡ N3 D2 P M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['garudadhwani', 'Garudadhwani', 29, 'S R2 G3 M1 P D2 N3 Ṡ', 'Ṡ D2 P G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['hamsadhwani', 'Hamsadhwani', 29, 'S R2 G3 P N3 Ṡ', 'Ṡ N3 P G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['janaranjani', 'Janaranjani', 29, 'S R2 G3 M1 P D2 P N3 Ṡ', 'Ṡ D2 P M1 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['kannada', 'Kannada', 29, 'S G3 M1 P M1 D2 N3 Ṡ', 'Ṡ N3 Ṡ D2 P M1 G3 M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['kathanakutuhalam', 'Kathanakutuhalam', 29, 'S R2 M1 D2 N3 G3 P Ṡ', 'Ṡ N3 D2 P M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['kedaram', 'Kedaram', 29, 'S M1 G3 M1 P N3 Ṡ', 'Ṡ N3 P M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['kurinji', 'Kurinji', 29, 'S N3 S R2 G3 M1 P D2', 'D2 P M1 G3 R2 S N3 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['mand', 'Mand', 29, 'S G3 M1 D2 N3 Ṡ', 'Ṡ N3 D2 P M1 G3 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['nagadhwani', 'Nagadhwani', 29, 'S R2 S M1 G3 M1 P N3 D2 N3 Ṡ', 'Ṡ N3 D2 N3 P M1 G3 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['navaroj', 'Navaroj', 29, 'P D2 N3 S R2 G3 M1 P', 'M1 G3 R2 S N3 D2 P', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['neelambari', 'Neelambari', 29, 'S R2 G3 M1 P D2 P N3 Ṡ', 'Ṡ N3 P M1 G3 R2 G3 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['poornachandrika', 'Poornachandrika', 29, 'S R2 G3 M1 P D2 P Ṡ', 'Ṡ N3 P M1 R2 G3 M1 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],
  ['shuddha_saveri', 'Shuddha Saveri', 29, 'S R2 M1 P D2 Ṡ', 'Ṡ D2 P M1 R2 S', { R: 'R2', G: 'G3', M: 'M1', D: 'D2', N: 'N3' }],

  // Mela 34 & 36
  ['chayanata', 'Chayanata', 34, 'S R3 G3 M1 P M1 P Ṡ', 'Ṡ N2 D2 N2 P M1 R3 S', { R: 'R3', G: 'G3', M: 'M1', D: 'D2', N: 'N2' }],
  ['gambhiranata', 'Gambhiranata', 36, 'S G3 M1 P N3 Ṡ', 'Ṡ N3 P M1 G3 S', { R: 'R3', G: 'G3', M: 'M1', D: 'D3', N: 'N3' }],
  ['nata', 'Nata', 36, 'S R3 G3 M1 P D3 N3 Ṡ', 'Ṡ N3 P M1 R3 S', { R: 'R3', G: 'G3', M: 'M1', D: 'D3', N: 'N3' }],

  // Mela 45-64 (Prati Madhyama Janyas)
  ['mandari', 'Mandari', 51, 'S R1 G3 M2 P N3 Ṡ', 'Ṡ N3 P M2 G3 R1 S', { R: 'R1', G: 'G3', M: 'M2', D: 'D1', N: 'N3' }],
  ['pantuvarali', 'Pantuvarali', 51, 'S R1 G3 M2 P D1 N3 Ṡ', 'Ṡ N3 D1 P M2 G3 R1 S', { R: 'R1', G: 'G3', M: 'M2', D: 'D1', N: 'N3' }],
  ['hamsanandi', 'Hamsanandi', 53, 'S R1 G3 M2 D2 N3 Ṡ', 'Ṡ N3 D2 M2 G3 R1 S', { R: 'R1', G: 'G3', M: 'M2', D: 'D2', N: 'N3' }],
  ['poorvikalyani', 'Poorvikalyani', 53, 'S R1 G3 M2 P D2 P Ṡ', 'Ṡ N3 D2 P M2 G3 R1 S', { R: 'R1', G: 'G3', M: 'M2', D: 'D2', N: 'N3' }],
  ['chintamani', 'Chintamani', 56, 'S G2 R2 G2 M2 G2 R2 G2 P M2 D1 N2 Ṡ', 'Ṡ N2 D1 P M2 G2 R2 S', { R: 'R2', G: 'G2', M: 'M2', D: 'D1', N: 'N2' }],
  ['madhuvanti', 'Madhuvanti', 59, 'S G2 M2 P N3 Ṡ', 'Ṡ N3 D2 P M2 G2 R2 S', { R: 'R2', G: 'G2', M: 'M2', D: 'D2', N: 'N3' }],
  ['ranjani', 'Ranjani', 59, 'S R2 G2 M2 D2 Ṡ', 'Ṡ N3 D2 M2 G2 S', { R: 'R2', G: 'G2', M: 'M2', D: 'D2', N: 'N3' }],
  ['vijayanagari', 'Vijayanagari', 59, 'S R2 G2 M2 P D2 Ṡ', 'Ṡ D2 P M2 G2 R2 S', { R: 'R2', G: 'G2', M: 'M2', D: 'D2', N: 'N3' }],
  ['hamsanadam', 'Hamsanadam', 60, 'S R2 M2 P N3 Ṡ', 'Ṡ N3 P M2 R2 S', { R: 'R2', G: 'G2', M: 'M2', D: 'D3', N: 'N3' }],
  ['bhushavali', 'Bhushavali', 64, 'S R2 G3 M2 P D2 Ṡ', 'Ṡ N2 D2 P M2 G3 R2 S', { R: 'R2', G: 'G3', M: 'M2', D: 'D2', N: 'N2' }],
  ['saraswati', 'Saraswati', 64, 'S R2 M2 P D2 Ṡ', 'Ṡ N2 D2 P M2 R2 S', { R: 'R2', G: 'G3', M: 'M2', D: 'D2', N: 'N2' }],

  // Mela 65-72 (Mechakalyani & Rasikapriya Janyas)
  ['amritavarshini', 'Amritavarshini', 65, 'S G3 M2 P N3 Ṡ', 'Ṡ N3 P M2 G3 S', { R: 'R2', G: 'G3', M: 'M2', D: 'D2', N: 'N3' }],
  ['hamir_kalyani', 'Hamir Kalyani', 65, 'S P M2 P D2 N3 Ṡ', 'Ṡ N3 D2 P M2 M1 G3 P G3 R2 S', { R: 'R2', G: 'G3', M: 'M2', D: 'D2', N: 'N3' }],
  ['mohanakalyani', 'Mohanakalyani', 65, 'S R2 G3 P D2 Ṡ', 'Ṡ N3 D2 P M2 G3 R2 S', { R: 'R2', G: 'G3', M: 'M2', D: 'D2', N: 'N3' }],
  ['saranga', 'Saranga', 65, 'S R2 G3 M2 P D2 N3 Ṡ', 'Ṡ N3 D2 P M2 R2 G3 M1 R2 S', { R: 'R2', G: 'G3', M: 'M2', D: 'D2', N: 'N3' }],
  ['sunadavinodini', 'Sunadavinodini', 65, 'S G3 M2 D2 N3 Ṡ', 'Ṡ N3 D2 M2 G3 S', { R: 'R2', G: 'G3', M: 'M2', D: 'D2', N: 'N3' }],
  ['yamuna_kalyani', 'Yamuna Kalyani', 65, 'S R2 G3 P M2 P D2 Ṡ', 'Ṡ D2 P M2 P G3 R2 S', { R: 'R2', G: 'G3', M: 'M2', D: 'D2', N: 'N3' }],
  ['rasamanjari', 'Rasamanjari', 72, 'S R3 G3 M2 P N3 Ṡ', 'Ṡ N3 P M2 G3 R3 S', { R: 'R3', G: 'G3', M: 'M2', D: 'D3', N: 'N3' }],
];

function buildJanyaRagas() {
  const result = {};
  const sorted = [...JANYA_SPECS].sort((a, b) => a[1].localeCompare(b[1]));
  for (const [id, name, parentMela, arohanam, avarohanam, rgmdn] of sorted) {
    result[id] = {
      id,
      category: 'janya',
      parentMela,
      name: `${name} (Janya of Mela ${parentMela})`,
      shortName: name,
      arohanam,
      avarohanam,
      map: { S: 'S', P: 'P', ...rgmdn },
    };
  }
  return result;
}

export const MELAKARTA_RAGAS = buildAll72Melakartas();
export const JANYA_RAGAS = buildJanyaRagas();
export const RAGAS = {
  ...MELAKARTA_RAGAS,
  ...JANYA_RAGAS,
};
