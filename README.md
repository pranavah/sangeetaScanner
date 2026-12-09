# Sangīta Studio

A browser-based Carnatic music web application (desktop & mobile PWA) for authoring Swaras & Sahitya across Roman and 5 Indian scripts, practicing across 72 Melakarta and 137 Janya ragas, customizing standard or drag-and-drop concert performance flows, and playing expressively with Gamakas, Gatis, live Taala Kaala switching, and synthesized instruments.

---

## Key Features

### 1. Multi-Script Notation & Sahitya Editor (`Edit & Scripts`)
- **Roman Octave Convention**:
  - **Middle Octave (Madhya Sthayi):** lowercase `s r g m p d n` → displayed as `S R G M P D N`
  - **Higher Octave (Tara Sthayi):** uppercase `S R G M P D N` → displayed with a dot above (`Ṡ Ṙ Ġ Ṁ Ṗ Ḋ Ṅ`)
  - **Lower Octave (Mandra Sthayi):** dot prefix/suffix `.s .r .g` or `s.` → displayed with a dot below (`Ṣ Ṛ G̣ Ṃ P̣ Ḍ Ṇ`)
  - **Indian Script Input:** In Devanagari, Telugu, Tamil, Kannada, and Malayalam textboxes, type `'` for upper octave (e.g. `ಸ'`) and `.` for lower octave (e.g. `ಸ.`) cleanly without broken combining characters; visual sheets render positioned octave dots cleanly.
- **Deergha Swaras & Sustains**:
  - Add `a` or `i` (`sa, ri, ga, ma, pa, da/dha, ni` or Indic vowel lengths `ಸಾ, ರೀ, ಗಾ...`) for a 2-beat Deergha swara (`g ,`); attach `,` (`ga,`, `ri,`) for 4 beats (`g , , ,`).
  - Use `,` (+1 beat) and `;` (+2 beats) for continuous sustains during playback.
  - All generated template lines end with double bars (`||`), and multi-line sections can be appended via **+ Add Line to Section** (Pallavi, Anupallavi, Muktayi Swaram, Charanam, Ettugada Swaram, Verse).
- **Sahitya Alignment & Word Spaces**:
  - Spaces between note groups (e.g. `ggr, ssrr`) and Sahitya words (`Nin,nu, ko,ri,`) create linked phrase gaps and support **Align Sahitya ↔ Swara Spaces**.
  - Commas (`,`) and periods (`.`) in Sahitya mark syllable continuations across multiple notes, played smoothly inside a **single bow** when Violin is selected.
- **Gamakas (Ornaments)**:
  - `~` **Kampita** (oscillation / vibrato), `/` **Eru Jaru** (ascending slide `↗`), `\` **Iraku Jaru** (descending slide `↘`), `!` **Nokku / Spurita** (upper-neighbor grace accent `ˆ`).
  - Works in both Roman and Indic notation (`g~`, `R'~`, `.p\`, `ಗ~`), preserves across script transliteration, and shapes live Web Audio pitch envelopes.
- **Inline Gatis (Nadai) & Speed Variants in a Single Line**:
  - 1-beat subdivision groups `( ... )`: `(s r)` `2x`, `(s r g)` `3g Tisra`, `(s r g m)` `4g Chatusra`, `(s r g m p)` `5g Khanda`, `(s r g m p d n)` `7g Misra`, `(s r g m p d n S R)` `9g Sankeerna`.
  - Multi-beat Gati prefixes (`2:(...)`, `3:(...)` / `tisra:(...)`, `4:(...)`, `5:(...)` / `khanda:(...)`, `7:(...)` / `misra:(...)`, `9:(...)` / `sankeerna:(...)`) allow mixing multiple Gatis within the same line with corner speed badges.
- **Taala Kaala Templates & Quick-Fill Beat Grid**:
  - Generate blank barline templates in **Vilamba (0.5x)**, **1st Kaalam (1x)**, **2nd Kaalam (2x)**, **Tishra (3x)**, or **3rd Kaalam (4x)** for any Tala, or Tab through an interactive beat-by-beat Swara/Sahitya grid.
- **Script Library & 1-Click Transliteration**:
  - Create **+ New Script**, save custom scripts locally (`localStorage`), delete saved custom scripts, or export JSON.
  - Converts section headings, Swaras, Sahitya (including vocalic `Ru` / `ಋ` / `ಕೃ`), Gamakas, and Gatis across Roman, Devanagari, Telugu, Tamil, Kannada, and Malayalam.

### 2. Performance Customizer & Drag-and-Drop Formats (`Perform & Customize`)
- **Carnatic Music Forms:** Varnam, Kirtanam/Kriti, Sarali Varisai, Janta Varisai, Dhatu Varisai, Alankaram, Geetham, Swarajathi, Padam/Javali, Tillana, and Sloka/Viruttam/Verse.
- **Standard Varnam Flow:** Purvanga (`Pallavi` × *n* → `Anupallavi` × *n* → `Muktayi Swaram` × *n* → optional `Return to Pallavi`) followed by Uttaranga (`Charanam` × *n* → each `Ettugada Swaram` → `Charanam` return).
- **Custom Play Format (Drag & Drop + Presets):**
  - Reorder playback steps via drag-and-drop (`⋮⋮`) or `↑`/`↓` buttons, add/remove steps, and set per-step repeat counts and speeds (`0.5x Vilamba`, `1x`, `2x`, `4x`, `Trikala`).
  - Save, apply, and delete named custom play formats (`localStorage`), automatically matching corresponding sections even across different compositions.

### 3. Web Audio Player, Taala Kaala & Display Themes
- **209 Ragas & 9 Talas:** All 72 Melakarta ragas and 137 Carnatic Janya ragas tuned in Just Intonation across 12 Kattai shruti pitches, with Adi, Rupaka, Misra Chapu, Khanda Chapu, Misra Jhampa, Tisra Triputa, Khanda Ata, Chatusra Eka, and Free Meter.
- **Live Controls (`Transport Bar`):**
  - Instruments: Veena, Venu (Flute), Violin (with single-bow legato), and Harmonium.
  - **Taala Kaala:** Switch `0.5x · Vilamba`, `1x · Prathama`, `2x · Dvitiya`, `3x · Tisra`, or `4x · Chaturtha` live during playback while the Tala beat click remains locked to BPM.
  - **Tempo Slider:** **40–240 BPM**, Tanpura drone, and Tala click toggle.
- **Color Schemes & Light/Dark Modes:**
  - **6 Curated Palettes:** Sandalwood Amber, Mayura Peacock, Vani Emerald, Kumkum & Gold, Kamala Lotus, and Concert Ink (Paper).
  - **4 Mode Options:** `Auto · System` (follows OS dark/light preference), `Auto · Day / Night` (Light `06:00–17:59`, Dark `18:00–05:59`), `Light Mode`, and `Dark Mode`.
- **Interactive Help Guide (`help.html`):**
  - Live Roman → Kannada & Indic script converter with presets (including a **Gamakas & Gatis** sample), Swara/Vowel/Consonant transliteration reference tables, Gamaka & Gati tutorials, and direct **Open in Editor →** export.

---

## Project Structure

- `index.html` — Main Sangīta Studio workspace (Perform, Editor, Transport Bar)
- `help.html` — Script Conversion, Vocalic `Ru`, Gamaka, and Gati Help page
- `server.py` — Zero-dependency Python HTTP dev server (`--host 0.0.0.0 --port 8080`)
- `manifest.json` & `sw.js` — PWA manifest and network-first offline Service Worker
- `css/styles.css` — Responsive layout and dark/light CSS token definitions for all 6 palettes
- `js/carnatic-data.js` & `js/ragas-data.js` — 72 Melakartas, 137 Janya ragas, Talas, Scripts, Forms, and sample repertoire
- `js/notation-parser.js` — Swara/Sahitya parser, octave/deergha/gamaka/gati tokenizer, beat templates, and multi-script converter
- `js/indic-transliterator.js` — Phonetic Indic Sahitya transliterator (Kannada, Telugu, Tamil, Devanagari, Malayalam, Roman)
- `js/performance-engine.js` — Varnam/Kirtanam/Trikala/Sequential & Drag-and-Drop Custom playback planner
- `js/audio-engine.js` — Web Audio API synthesis (Tanpura, Tala metronome, Gamaka pitch curves, Violin bow phrasing, Kaala & 240 BPM scheduler)
- `js/theme-manager.js` — Color scheme and System / Day-Night / Light / Dark controller
- `js/app.js` & `js/help.js` — UI controllers for Studio and Help views
- `tests/test-runner.html` — Browser unit test suite (currently 127 assertions)

---

## Running Locally & Tests

```powershell
python server.py --port 8080
```

- Open `http://localhost:8080/` for **Sangīta Studio** (or use the printed LAN IP on mobile devices on the same Wi-Fi network; on Windows, allow Python / TCP port `8080` through Windows Defender Firewall if accessing from a phone).
- Open `http://localhost:8080/help.html` for the **Script Conversion & Notation Help** page.
- Open `http://localhost:8080/tests/test-runner.html` to run the automated browser unit test suite.
