import { SCRIPTS } from './carnatic-data.js';
import { transliterateSahityaText } from './indic-transliterator.js';
import { initAppearanceController } from './theme-manager.js';
import {
  GAMAKA_DEFS,
  GATI_DEFS,
  alignSwaraAndSahitya,
  extractSahityaWords,
  formatSwaraBaseDisplay,
  parseCompositionText,
  transliterateCompositionText,
} from './notation-parser.js';

const HELP_SAMPLES = {
  varnam: `# Pallavi
Swara:   ggr, | ssrr | ggrs | rgpg | p,dp | S, dp | gdpg | rsrg ||
Sahitya: Nin,nu, | ko,ri, | yun,na, | nu,ra, | ni,khi,- | la, lo,- | ka,na,- | ya,ka, ||

# Anupallavi
Swara:   p,p, | gpdp | S,S, | dSRG | RS dS | RS dp | gdpg | rsrg ||
Sahitya: Nan,nu, | pa,lim, | pa,sa, | ma,ya, | mu,ra, na,me,- | la,je,- | si,na, ||`,
  geetham: `# Pallavi
Swara:   m p | dSSR | R S | d p mp ||
Sahitya: Sri ga- | na-na,-,tha | sin-dhu- | ra var,-,na ||
Swara:   r m | pdmp | d p | mgrs ||
Sahitya: ka-ru- | na-sa,-,ga- | ra ka- | ri-va-da-na ||`,
  deergha: `# Pallavi
Swara:   sa ri ga ma | pa da ni S | .n .d .p , ||
Sahitya: Saa . rii . | gaa . maa . | paa . daa - ||

# Charanam
Swara:   ga, | ri, | p d S r ||
Sahitya: Va . . . | ta . . . | ga-Na . pa ||`,
  gamaka_gati: `# Pallavi
Swara:   s r~ 3:(g/ m p) | (p\\ d) 5:(d n S R G) | 4:(R\\ S n d) p! ||
Sahitya: Sa ri - ga ma pa | pa dha da ni Sa ri ga | ri Sa ni dha pa ||

# Anupallavi
Swara:   7:(s r g~ m p/ d\\ n) S~ ||
Sahitya: sa ri ga ma pa dha ni Sa ||`,
};

const DRAFT_STORAGE_KEY = 'sangeeta_help_draft_v1';

const sourceEl = document.getElementById('helpSourceInput');
const targetSel = document.getElementById('helpTargetScript');
const outEl = document.getElementById('helpConvertedOut');
const previewEl = document.getElementById('helpVisualPreview');
const copyBtn = document.getElementById('helpCopyBtn');
const sendBtn = document.getElementById('helpSendToStudioBtn');

function renderSwaraGlyph(containerEl, swaraNode, scriptId) {
  containerEl.dataset.script = scriptId;
  const charSpan = document.createElement('span');
  charSpan.className = 'swara-char';
  charSpan.textContent = formatSwaraBaseDisplay(swaraNode, scriptId);
  containerEl.appendChild(charSpan);

  if (swaraNode.octave > 0) {
    containerEl.classList.add('oct-up');
    const dot = document.createElement('span');
    dot.className = 'oct-dot oct-dot-up';
    containerEl.appendChild(dot);
  } else if (swaraNode.octave < 0) {
    containerEl.classList.add('oct-down');
    const dot = document.createElement('span');
    dot.className = 'oct-dot oct-dot-down';
    containerEl.appendChild(dot);
  }
  if (swaraNode.gamaka && GAMAKA_DEFS[swaraNode.gamaka]) {
    const gDef = GAMAKA_DEFS[swaraNode.gamaka];
    const gBadge = document.createElement('span');
    gBadge.className = 'gamaka-mark';
    gBadge.textContent = gDef.display;
    gBadge.title = gDef.name;
    containerEl.appendChild(gBadge);
  }
}

function updateConversion() {
  const raw = sourceEl.value;
  const targetScript = targetSel.value;
  const converted = transliterateCompositionText(raw, targetScript, {
    capsMeansUpperOctave: true,
  });
  outEl.value = converted;
  outEl.dataset.script = targetScript;

  const sections = parseCompositionText(raw, { capsMeansUpperOctave: true });
  previewEl.innerHTML = '';

  for (const sec of sections) {
    const secEl = document.createElement('div');
    secEl.className = 'notation-section';

    const numMatch = sec.title.match(/(\d+)\s*$/);
    const scriptSecBase = SCRIPTS[targetScript]?.sectionNames?.[sec.kind];
    const displayTitle =
      scriptSecBase && sec.kind !== 'exercise'
        ? `${scriptSecBase}${numMatch ? ' ' + numMatch[1] : ''}`
        : transliterateSahityaText(sec.title, targetScript);

    const head = document.createElement('div');
    head.className = 'notation-section-head';
    head.innerHTML = `<span class="notation-section-title">${displayTitle}</span><span class="notation-section-kind">${sec.kind.replace('_', ' ')}</span>`;
    secEl.appendChild(head);

    for (const lineObj of sec.lines) {
      const row = document.createElement('div');
      row.className = 'notation-line-row';
      const aligned = alignSwaraAndSahitya(lineObj);
      const endsWithDouble =
        aligned.length > 0 &&
        aligned[aligned.length - 1].type === 'bar' &&
        aligned[aligned.length - 1].symbol === '||';

      let lastRenderedGroupId = null;
      for (const item of aligned) {
        if (item.type === 'bar') {
          lastRenderedGroupId = null;
          const bar = document.createElement('span');
          bar.className = 'bar-cell';
          bar.textContent = item.symbol;
          row.appendChild(bar);
          continue;
        }
        if (item.type === 'space') {
          lastRenderedGroupId = null;
          const sp = document.createElement('span');
          sp.className = 'word-space-cell';
          row.appendChild(sp);
          continue;
        }

        const cell = document.createElement('div');
        cell.className = 'note-cell';
        if (item.grouped) cell.classList.add('grouped');
        if (item.continued && item.type === 'swara') cell.classList.add('bow-continued');

        if (item.groupId && item.groupId !== lastRenderedGroupId && item.groupLabel) {
          const gBadge = document.createElement('span');
          gBadge.className = 'gati-pill-badge';
          gBadge.textContent = item.groupLabel;
          gBadge.title = GATI_DEFS[item.gati]?.name || `${item.gati} notes/beat`;
          cell.appendChild(gBadge);
          lastRenderedGroupId = item.groupId;
        }

        const swaraSpan = document.createElement('span');
        swaraSpan.className = 'swara-glyph';
        if (item.type === 'swara') {
          renderSwaraGlyph(swaraSpan, item, targetScript);
        } else if (item.type === 'sustain') {
          swaraSpan.textContent = item.raw || ',';
        } else {
          swaraSpan.textContent = '·';
        }

        const sylSpan = document.createElement('span');
        sylSpan.className = 'sahitya-syl';
        sylSpan.textContent = item.syllable ? transliterateSahityaText(item.syllable, targetScript) : '\u00A0';

        cell.appendChild(swaraSpan);
        cell.appendChild(sylSpan);
        row.appendChild(cell);
      }

      if (aligned.length > 0 && !endsWithDouble) {
        const lastEl = row.lastElementChild;
        if (lastEl && lastEl.classList.contains('bar-cell')) {
          lastEl.textContent = '||';
        } else {
          const endBar = document.createElement('span');
          endBar.className = 'bar-cell';
          endBar.textContent = '||';
          row.appendChild(endBar);
        }
      }
      secEl.appendChild(row);
    }

    const wordsText = extractSahityaWords(sec.lines);
    if (wordsText) {
      const wordsBar = document.createElement('div');
      wordsBar.className = 'sahitya-words-bar';
      wordsBar.innerHTML = `<span class="words-label">Sahitya Words:</span> <span>${transliterateSahityaText(wordsText, targetScript)}</span>`;
      secEl.appendChild(wordsBar);
    }

    previewEl.appendChild(secEl);
  }
}

document.querySelectorAll('[data-help-sample]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.helpSample;
    if (HELP_SAMPLES[key]) {
      sourceEl.value = HELP_SAMPLES[key];
      updateConversion();
    }
  });
});

sourceEl.addEventListener('input', updateConversion);
targetSel.addEventListener('change', updateConversion);

copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(outEl.value);
    const orig = copyBtn.textContent;
    copyBtn.textContent = 'Copied ✓';
    setTimeout(() => {
      copyBtn.textContent = orig;
    }, 1200);
  } catch {
    outEl.select();
    document.execCommand('copy');
  }
});

sendBtn.addEventListener('click', () => {
  sessionStorage.setItem(
    DRAFT_STORAGE_KEY,
    JSON.stringify({
      script: targetSel.value,
      text: outEl.value,
      title: `Converted (${SCRIPTS[targetScriptNameKey()]?.name?.split(' ')[0] || targetSel.value})`,
    })
  );
  window.location.href = './index.html';
});

function targetScriptNameKey() {
  return targetSel.value;
}

function populateHelpSwaraTableRows() {
  const bases = ['S', 'R', 'G', 'M', 'P', 'D', 'N'];
  document.querySelectorAll('[data-swara-row]').forEach((td) => {
    const [scriptId, octStr] = td.dataset.swaraRow.split(':');
    const octave = Number(octStr);
    td.innerHTML = '';

    const visualWrap = document.createElement('div');
    visualWrap.className = 'help-swara-list';
    for (const b of bases) {
      const span = document.createElement('span');
      span.className = 'swara-glyph';
      renderSwaraGlyph(span, { type: 'swara', base: b, octave }, scriptId);
      visualWrap.appendChild(span);
    }
    td.appendChild(visualWrap);

    const mark = octave > 0 ? "'" : '.';
    const sampleBase = SCRIPTS[scriptId]?.swaras?.S || 'S';
    const hint = document.createElement('div');
    hint.className = 'help-text';
    hint.style.margin = '2px 0 0';
    hint.innerHTML = `<small>Text: <code>${sampleBase}${mark}</code></small>`;
    td.appendChild(hint);
  });
}

// Initialize with Ninnu Kori sample -> Kannada
initAppearanceController({
  schemeSelect: document.getElementById('colorSchemeSelect'),
  modeSelect: document.getElementById('colorModeSelect'),
  statusBadge: document.getElementById('themeStatusBadge'),
  swatchEl: document.getElementById('themeSwatch'),
});
populateHelpSwaraTableRows();
sourceEl.value = HELP_SAMPLES.varnam;
updateConversion();
