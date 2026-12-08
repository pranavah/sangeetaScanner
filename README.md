# Sangīta Scanner

A mobile-friendly Carnatic music web application for scanning printed Sangita books with your phone camera, editing Swaras & Sahitya in Roman or Indian scripts, and playing customizable Carnatic performance forms (Varnam, Kirtanam/Kriti, Sarali Varisai, Janta Varisai, Dhatu Varisai, Alankaram, Geetham, Swarajathi, Padam, Tillana, and Verses).

## Features

- **Mobile Camera & Book OCR (`Camera & Book Scan`)**:
  - Opens the rear mobile camera (`facingMode: 'environment'`) or accepts camera/gallery image uploads.
  - Includes contrast enhancement, binarization threshold, 90° rotation, and sample printed book pages for instant testing.
  - Multi-script OCR via Tesseract.js supporting Roman (`eng`), Telugu (`tel+eng`), Tamil (`tam+eng`), Sanskrit/Devanagari (`san+hin+eng`), Kannada (`kan+eng`), and Malayalam (`mal+eng`), with automatic Swara vs. Sahitya separation and section detection.
- **Roman Octave Convention & Multi-Script Editor (`Edit & Scripts`)**:
  - **Middle Octave (Madhya Sthayi)**: lowercase `s r g m p d n` → displayed as `S R G M P D N`
  - **Higher Octave (Tara Sthayi)**: **CAPS** `S R G M P D N` → automatically rendered with a dot on top (`Ṡ Ṙ Ġ Ṁ Ṗ Ḋ Ṅ`)
  - **Lower Octave (Mandra Sthayi)**: dot prefix/suffix `.s .r .g` or `s.` → rendered with a dot below (`Ṣ Ṛ G̣ Ṃ P̣ Ḍ Ṇ`)
  - **Sustains & Word Spaces**: `,` extends the preceding swara by 1 beat and `;` by 2 beats (continuously sustained during playback). Word spaces between clusters (`ggr, ssrr`) or double spaces (`  `) and syllable-linked Sahitya (`Nin,nu, ko,ri,`) create synchronized word gaps across both Swara and Sahitya rows.
  - **1-Click Transliteration** across Roman, Devanagari (`स रि ग म प ध नि`), Telugu (`స రి గ మ ప ద ని`), Tamil (`ஸ ரி க ம ப த நி`), Kannada (`ಸ ರಿ ಗ ಮ ಪ ದ ನಿ`), and Malayalam (`സ രി ഗ മ പ ധ നി`), plus an interactive 3-octave Virtual Swara Keypad.
- **Carnatic Performance Customizer & Web Audio Player (`Perform & Customize`)**:
  - **Varnam Mode**: Plays Purvanga (`Pallavi` × *n* → `Anupallavi` × *n* → `Muktayi Swaram` × *n* → optional `Return to Pallavi`) and Uttaranga (`Charanam` × *n* → `Ettugada Swaram k` → `Charanam` × *m*).
  - **Kirtanam / Kriti Mode**: `Pallavi` → `Anupallavi` → `Pallavi` → `Charanam` → `Pallavi` with customizable repeats.
  - **Trikala Varisai Mode**: Supports `1x → 2x → 4x` speeds for Sarali Varisai, Janta/Chanda Varisai, Dhatu Varisai, and Alankaram.
  - **Synthesized Audio**: Veena, Venu (Flute), Violin, and Harmonium timbres tuned to Carnatic Just Intonation ratios, with Raga swarasthana selection, Kattai (Shruti) selector, Tanpura drone, and Tala metronome (`Adi`, `Rupaka`, `Misra Chapu`, `Khanda Chapu`, `Jhampa`, `Triputa`, `Ata`, `Eka`).

## Running Locally

```powershell
python server.py --port 8080
```

Then open `http://localhost:8080/` in your browser. For automated unit tests, open `http://localhost:8080/tests/test-runner.html`.
