# Sangīta Studio

A mobile-friendly Carnatic music web application for authoring Swaras & Sahitya in Roman or Indian scripts, practicing across 72 Melakarta and 137 Janya ragas, and playing customizable Carnatic performance forms (Varnam, Kirtanam/Kriti, Sarali Varisai, Janta Varisai, Dhatu Varisai, Alankaram, Geetham, Swarajathi, Padam, Tillana, and Verses).

## Features

- **Roman Octave, Deergha & Multi-Script Editor (`Edit & Scripts`)**:
  - **Middle Octave (Madhya Sthayi)**: lowercase `s r g m p d n` → displayed as `S R G M P D N`
  - **Higher Octave (Tara Sthayi)**: **CAPS** `S R G M P D N` → automatically rendered with a dot above (`Ṡ Ṙ Ġ Ṁ Ṗ Ḋ Ṅ`)
  - **Lower Octave (Mandra Sthayi)**: dot prefix/suffix `.s .r .g` or `s.` → rendered with a dot below (`Ṣ Ṛ G̣ Ṃ P̣ Ḍ Ṇ`)
  - **Deergha Swaras**: adding `a` or `i` (`sa, ri, ga, ma, pa, da/dha, ni` or `सा, री, गा...` / `సా, రీ, గా...`) makes a 2-beat Deergha swara (`g ,`); attaching `,` (`ga,`, `ri,`) extends to 4 beats (`g , , ,`).
  - **Sustains, Sahitya Continuation & Word Spaces**: `,` (+1 beat) and `;` (+2 beats) sustain continuously during playback; `,` and `.` in Sahitya continue the previous syllable (played in a single continuous bow on Violin). Word spaces link Swara and Sahitya words cleanly, with an **Align Sahitya ↔ Swara Spaces** helper.
  - **Taala Kaala Blank Templates & Quick-Fill Beat Grid**: Generate blank Tala grids by Tala and Kaala (`1x`, `2x`, `3x Tishra`, `4x`) or tab through an interactive beat-by-beat Swara/Sahitya grid.
  - **1-Click Transliteration**: Converts sections, Swaras, and Sahitya across Roman, Devanagari, Telugu, Tamil, Kannada, and Malayalam.
- **Carnatic Performance Customizer & Web Audio Player (`Perform & Customize`)**:
  - **Varnam Mode**: Plays Purvanga (`Pallavi` × *n* → `Anupallavi` × *n* → `Muktayi Swaram` × *n* → optional `Return to Pallavi`) and Uttaranga (`Charanam` × *n* → `Ettugada Swaram k` → `Charanam` × *m*).
  - **Kirtanam / Kriti & Trikala Varisai Modes**: Customizable Pallavi returns and `1x → 2x → 4x` Trikala progression.
  - **209 Ragas & Synthesized Audio**: All 72 Melakarta ragas and 137 Carnatic Janya ragas tuned to Carnatic Just Intonation ratios, with Veena, Venu (Flute), Violin (including single-bow multi-note legato), and Harmonium timbres, Tanpura drone, and Tala metronome.

## Running Locally

```powershell
python server.py --port 8080
```

Then open `http://localhost:8080/` in your browser. For automated unit tests, open `http://localhost:8080/tests/test-runner.html`.
