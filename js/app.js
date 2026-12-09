import {
  JANYA_RAGAS,
  KATTAIS,
  MELAKARTA_RAGAS,
  MUSIC_FORMS,
  RAGAS,
  SAMPLE_COMPOSITIONS,
  SCRIPTS,
  TALAS,
} from './carnatic-data.js';
import {
  GAMAKA_DEFS,
  GATI_DEFS,
  alignSwaraAndSahitya,
  appendLineToSection,
  autoAlignSahityaToSwaraText,
  extractSahityaWords,
  formatSwaraBaseDisplay,
  formatSwaraEditable,
  generateBlankTalaTemplate,
  isLikelySwaraLine,
  parseCompositionText,
  parseSwaraToken,
  transliterateCompositionText,
} from './notation-parser.js';
import {
  buildCustomStepFromSection,
  buildPerformancePlan,
  createDefaultPerformanceConfig,
  resolveCustomStepSection,
  seedCustomStepsFromPlan,
} from './performance-engine.js';
import { CarnaticAudioEngine } from './audio-engine.js';
import { transliterateSahityaText } from './indic-transliterator.js';
import { initAppearanceController } from './theme-manager.js';

const STORAGE_KEY = 'sangeeta_scanner_library_v1';
const CUSTOM_FORMATS_KEY = 'sangeeta_custom_formats_v1';

class SangeetaApp {
  constructor() {
    this.audio = new CarnaticAudioEngine();

    this.library = this.loadLibrary();
    this.state = {
      pieceId: this.library[0].id,
      title: this.library[0].title,
      composer: this.library[0].composer || '',
      form: this.library[0].form || 'varnam',
      raga: this.library[0].raga || 'mohanam',
      tala: this.library[0].tala || 'adi',
      tempo: this.library[0].tempo || 84,
      editScript: this.library[0].script || 'roman',
      displayScript: this.library[0].script || 'roman',
      capsMeansUpperOctave: true,
      text: this.library[0].text,
    };

    this.sections = [];
    this.perfConfig = null;
    this.plan = [];
    this.activeStepIdx = -1;
    this.draggedCustomStepIdx = null;
    this.previousNonCustomMode = 'varnam';

    this.cacheDom();
    this.appearance = initAppearanceController({
      schemeSelect: this.dom.colorSchemeSelect,
      modeSelect: this.dom.colorModeSelect,
      statusBadge: this.dom.themeStatusBadge,
      swatchEl: this.dom.themeSwatch,
    });
    this.populateStaticDropdowns();
    this.populateSavedFormatsDropdown();
    this.bindEvents();
    this.loadPieceIntoState(this.library[0]);
    this.consumeHelpDraft();
    this.registerServiceWorker();
  }

  consumeHelpDraft() {
    try {
      const raw = sessionStorage.getItem('sangeeta_help_draft_v1');
      if (!raw) return;
      sessionStorage.removeItem('sangeeta_help_draft_v1');
      const draft = JSON.parse(raw);
      if (draft && draft.text) {
        this.loadPieceIntoState({
          id: `custom-${Date.now()}`,
          title: draft.title || 'Converted Script',
          composer: '',
          form: this.state.form || 'varnam',
          raga: this.state.raga || 'mohanam',
          tala: this.state.tala || 'adi',
          tempo: this.state.tempo || 84,
          script: draft.script || 'kannada',
          text: draft.text,
        });
        this.switchTab('editor');
      }
    } catch {
      // ignore invalid draft
    }
  }

  cacheDom() {
    this.dom = {
      tabBtns: document.querySelectorAll('.tab-btn'),
      tabPanels: document.querySelectorAll('.tab-panel'),

      sampleSelect: document.getElementById('sampleSelect'),
      newPieceBtn: document.getElementById('newPieceBtn'),
      saveLocalBtn: document.getElementById('saveLocalBtn'),
      deleteSavedBtn: document.getElementById('deleteSavedBtn'),
      exportJsonBtn: document.getElementById('exportJsonBtn'),
      colorSchemeSelect: document.getElementById('colorSchemeSelect'),
      colorModeSelect: document.getElementById('colorModeSelect'),
      themeStatusBadge: document.getElementById('themeStatusBadge'),
      themeSwatch: document.getElementById('themeSwatch'),

      // Perform view
      pieceTitleDisplay: document.getElementById('pieceTitleDisplay'),
      metaFormPill: document.getElementById('metaFormPill'),
      metaRagaPill: document.getElementById('metaRagaPill'),
      metaTalaPill: document.getElementById('metaTalaPill'),
      ragaScaleInfo: document.getElementById('ragaScaleInfo'),
      displayScriptSelect: document.getElementById('displayScriptSelect'),
      playStatusBadge: document.getElementById('playStatusBadge'),
      currentStepLabel: document.getElementById('currentStepLabel'),
      talaVisualizer: document.getElementById('talaVisualizer'),
      notationSheet: document.getElementById('notationSheet'),

      // Customizer
      formSelect: document.getElementById('formSelect'),
      formDescription: document.getElementById('formDescription'),
      perfModeSelect: document.getElementById('perfModeSelect'),
      savedFormatSelect: document.getElementById('savedFormatSelect'),
      applySavedFormatBtn: document.getElementById('applySavedFormatBtn'),
      deleteSavedFormatBtn: document.getElementById('deleteSavedFormatBtn'),
      customFormatNameInput: document.getElementById('customFormatNameInput'),
      saveCustomFormatBtn: document.getElementById('saveCustomFormatBtn'),
      customFormatBuilder: document.getElementById('customFormatBuilder'),
      seedCustomStepsBtn: document.getElementById('seedCustomStepsBtn'),
      customAddSectionSelect: document.getElementById('customAddSectionSelect'),
      customAddStepBtn: document.getElementById('customAddStepBtn'),
      customStepsList: document.getElementById('customStepsList'),
      standardRepeatsWrap: document.getElementById('standardRepeatsWrap'),
      flowOptionsPanel: document.getElementById('flowOptionsPanel'),
      sectionRepeatsList: document.getElementById('sectionRepeatsList'),
      queueStepCount: document.getElementById('queueStepCount'),
      performanceQueueList: document.getElementById('performanceQueueList'),
      resetPerfBtn: document.getElementById('resetPerfBtn'),

      // Editor view
      capsOctaveToggle: document.getElementById('capsOctaveToggle'),
      editTitleInput: document.getElementById('editTitleInput'),
      editComposerInput: document.getElementById('editComposerInput'),
      editScriptSelect: document.getElementById('editScriptSelect'),
      editorTalaSelect: document.getElementById('editorTalaSelect'),
      editorKaalaSelect: document.getElementById('editorKaalaSelect'),
      editorAvartanamSelect: document.getElementById('editorAvartanamSelect'),
      editorSectionSelect: document.getElementById('editorSectionSelect'),
      addLineToSectionBtn: document.getElementById('addLineToSectionBtn'),
      insertBlankTalaBtn: document.getElementById('insertBlankTalaBtn'),
      toggleBeatGridBtn: document.getElementById('toggleBeatGridBtn'),
      autoAlignSahityaBtn: document.getElementById('autoAlignSahityaBtn'),
      quickBeatGridWrap: document.getElementById('quickBeatGridWrap'),
      quickBeatGrid: document.getElementById('quickBeatGrid'),
      insertBeatGridBtn: document.getElementById('insertBeatGridBtn'),
      clearBeatGridBtn: document.getElementById('clearBeatGridBtn'),
      virtualSwaraKeypad: document.getElementById('virtualSwaraKeypad'),
      shiftLowerBtn: document.getElementById('shiftLowerBtn'),
      shiftMiddleBtn: document.getElementById('shiftMiddleBtn'),
      shiftUpperBtn: document.getElementById('shiftUpperBtn'),
      notationTextarea: document.getElementById('notationTextarea'),
      convertTargetScript: document.getElementById('convertTargetScript'),
      convertScriptBtn: document.getElementById('convertScriptBtn'),
      saveEditorBtn: document.getElementById('saveEditorBtn'),
      applyToPlayerBtn: document.getElementById('applyToPlayerBtn'),
      previewSectionCount: document.getElementById('previewSectionCount'),
      editorLivePreview: document.getElementById('editorLivePreview'),

      // Bottom transport
      playPauseBtn: document.getElementById('playPauseBtn'),
      stopBtn: document.getElementById('stopBtn'),
      tanpuraBtn: document.getElementById('tanpuraBtn'),
      ragaSelect: document.getElementById('ragaSelect'),
      talaSelect: document.getElementById('talaSelect'),
      playKaalaSelect: document.getElementById('playKaalaSelect'),
      kattaiSelect: document.getElementById('kattaiSelect'),
      instrumentSelect: document.getElementById('instrumentSelect'),
      tempoSlider: document.getElementById('tempoSlider'),
      tempoValue: document.getElementById('tempoValue'),
      metronomeToggle: document.getElementById('metronomeToggle'),
    };
  }

  loadLibrary() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(saved) && saved.length) {
        const merged = [...SAMPLE_COMPOSITIONS];
        for (const item of saved) {
          const idx = merged.findIndex((m) => m.id === item.id);
          if (idx >= 0) merged[idx] = item;
          else merged.unshift(item);
        }
        return merged;
      }
    } catch {
      // ignore corrupt storage
    }
    return [...SAMPLE_COMPOSITIONS];
  }

  saveToLibrary() {
    const entry = {
      id: this.state.pieceId || `custom-${Date.now()}`,
      title: this.state.title || 'Untitled Carnatic Piece',
      composer: this.state.composer || '',
      form: this.state.form,
      raga: this.state.raga,
      tala: this.state.tala,
      tempo: this.state.tempo,
      script: this.state.editScript,
      text: this.state.text,
    };
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const idx = existing.findIndex((p) => p.id === entry.id);
    if (idx >= 0) existing[idx] = entry;
    else existing.unshift(entry);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));

    this.library = this.loadLibrary();
    this.populateSampleDropdown(entry.id);
    this.updateDeleteButtonVisibility();
    this.flashButton(this.dom.saveLocalBtn, 'Saved ✓');
    if (this.dom.saveEditorBtn) this.flashButton(this.dom.saveEditorBtn, 'Saved ✓');
  }

  createNewScript() {
    const newId = `custom-${Date.now()}`;
    const talaId = this.state.tala || 'adi';
    const kaala = Number(this.dom.editorKaalaSelect?.value) || 1;
    const starterText = generateBlankTalaTemplate({
      talaId,
      kaala,
      avartanams: 1,
      sectionName: 'Pallavi',
    });
    this.loadPieceIntoState({
      id: newId,
      title: 'New Carnatic Script',
      composer: '',
      form: this.state.form || 'varnam',
      raga: this.state.raga || 'mohanam',
      tala: talaId,
      tempo: this.state.tempo || 84,
      script: this.state.editScript || 'roman',
      text: starterText,
    });
    this.switchTab('editor');
    this.dom.editTitleInput.focus();
    this.dom.editTitleInput.select();
  }

  deleteCurrentSavedScript() {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const filtered = existing.filter((p) => p.id !== this.state.pieceId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    this.library = this.loadLibrary();
    this.populateSampleDropdown(this.library[0].id);
    this.loadPieceIntoState(this.library[0]);
  }

  updateDeleteButtonVisibility() {
    if (!this.dom.deleteSavedBtn) return;
    const isBuiltIn = SAMPLE_COMPOSITIONS.some((c) => c.id === this.state.pieceId);
    let hasSavedOverride = false;
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      hasSavedOverride = saved.some((p) => p.id === this.state.pieceId);
    } catch {
      hasSavedOverride = false;
    }
    this.dom.deleteSavedBtn.hidden = isBuiltIn && !hasSavedOverride;
  }

  addLineToTargetSection(sectionName) {
    const kaala = Number(this.dom.editorKaalaSelect.value) || 1;
    const avartanams = Number(this.dom.editorAvartanamSelect.value) || 1;
    const lineBlock = generateBlankTalaTemplate({
      talaId: this.dom.editorTalaSelect.value || this.state.tala,
      kaala,
      avartanams,
      sectionName: '',
    });
    this.dom.notationTextarea.value = appendLineToSection(
      this.dom.notationTextarea.value,
      sectionName,
      lineBlock
    );
    this.onEditorInput();
  }

  flashButton(btn, msg) {
    const orig = btn.textContent;
    btn.textContent = msg;
    setTimeout(() => {
      btn.textContent = orig;
    }, 1300);
  }

  populateStaticDropdowns() {
    this.populateSampleDropdown(this.state.pieceId);

    this.dom.formSelect.innerHTML = '';
    for (const form of Object.values(MUSIC_FORMS)) {
      this.dom.formSelect.add(new Option(form.name, form.id));
    }

    this.dom.ragaSelect.innerHTML = '';
    const melaGroup = document.createElement('optgroup');
    melaGroup.label = `72 Melakarta Ragas (1–72)`;
    for (const raga of Object.values(MELAKARTA_RAGAS)) {
      melaGroup.appendChild(new Option(raga.name, raga.id));
    }
    this.dom.ragaSelect.appendChild(melaGroup);

    const janyaGroup = document.createElement('optgroup');
    const janyaList = Object.values(JANYA_RAGAS);
    janyaGroup.label = `Carnatic Janya Ragas (${janyaList.length})`;
    for (const raga of janyaList) {
      janyaGroup.appendChild(new Option(raga.name, raga.id));
    }
    this.dom.ragaSelect.appendChild(janyaGroup);

    this.dom.talaSelect.innerHTML = '';
    this.dom.editorTalaSelect.innerHTML = '';
    for (const tala of Object.values(TALAS)) {
      this.dom.talaSelect.add(new Option(tala.name, tala.id));
      this.dom.editorTalaSelect.add(new Option(tala.name, tala.id));
    }

    this.dom.kattaiSelect.innerHTML = '';
    for (const k of KATTAIS) {
      this.dom.kattaiSelect.add(new Option(k.label, k.id));
    }
    this.dom.kattaiSelect.value = this.audio.kattai;
  }

  populateSampleDropdown(selectedId) {
    this.dom.sampleSelect.innerHTML = '';
    for (const item of this.library) {
      const formLabel = MUSIC_FORMS[item.form]?.name.split(' ')[0] || item.form;
      this.dom.sampleSelect.add(new Option(`${item.title} [${formLabel}]`, item.id));
    }
    if (selectedId) this.dom.sampleSelect.value = selectedId;
  }

  loadPieceIntoState(piece) {
    this.audio.stop();
    this.state = {
      ...this.state,
      pieceId: piece.id,
      title: piece.title,
      composer: piece.composer || '',
      form: piece.form || 'varnam',
      raga: piece.raga || 'mohanam',
      tala: piece.tala || 'adi',
      tempo: piece.tempo || 84,
      editScript: piece.script || 'roman',
      displayScript: piece.script || 'roman',
      text: piece.text || '',
    };

    // Sync controls
    this.dom.formSelect.value = this.state.form;
    this.dom.ragaSelect.value = this.state.raga;
    this.dom.talaSelect.value = this.state.tala;
    this.dom.editorTalaSelect.value = this.state.tala;
    this.dom.tempoSlider.value = this.state.tempo;
    this.dom.tempoValue.textContent = this.state.tempo;
    this.dom.displayScriptSelect.value = this.state.displayScript;
    this.dom.editScriptSelect.value = this.state.editScript;
    this.dom.editTitleInput.value = this.state.title;
    this.dom.editComposerInput.value = this.state.composer;
    this.dom.notationTextarea.value = this.state.text;
    this.dom.notationTextarea.dataset.script = this.state.editScript;

    this.audio.ragaId = this.state.raga;
    this.audio.talaId = this.state.tala;
    this.audio.tempo = this.state.tempo;

    this.reparseAndBuildPlan(true);
    this.renderVirtualSwaraKeypad();
    this.renderQuickBeatGrid();
    this.updateDeleteButtonVisibility();
  }

  reparseAndBuildPlan(resetConfig = false) {
    this.sections = parseCompositionText(this.state.text, {
      capsMeansUpperOctave: this.state.capsMeansUpperOctave,
    });

    if (resetConfig || !this.perfConfig) {
      this.perfConfig = createDefaultPerformanceConfig(this.state.form, this.sections);
    } else {
      // Ensure newly added sections get defaults
      const fresh = createDefaultPerformanceConfig(this.state.form, this.sections);
      for (const sec of this.sections) {
        if (this.perfConfig.sectionRepeats[sec.id] == null) {
          this.perfConfig.sectionRepeats[sec.id] = fresh.sectionRepeats[sec.id];
        }
        if (this.perfConfig.sectionSpeeds[sec.id] == null) {
          this.perfConfig.sectionSpeeds[sec.id] = fresh.sectionSpeeds[sec.id];
        }
      }
    }

    this.rebuildPlanOnly();
    this.renderPerformHeader();
    this.renderNotationSheet(this.dom.notationSheet, this.state.displayScript, true);
    this.renderNotationSheet(this.dom.editorLivePreview, this.state.editScript, false);
    this.dom.previewSectionCount.textContent = `${this.sections.length} sections`;
    this.renderCustomizer();
    this.renderTalaVisualizer(-1);
  }

  rebuildPlanOnly() {
    this.plan = buildPerformancePlan(this.sections, this.perfConfig);
    this.audio.loadPlan(this.plan);
    this.renderPerformanceQueue();
  }

  // ========================
  // RENDERING: PERFORM VIEW
  // ========================
  renderPerformHeader() {
    this.dom.pieceTitleDisplay.textContent = this.state.title || 'Untitled Piece';
    const ragaObj = RAGAS[this.state.raga];
    this.dom.metaFormPill.textContent = MUSIC_FORMS[this.state.form]?.name || this.state.form;
    this.dom.metaRagaPill.textContent = ragaObj?.name || this.state.raga;
    this.dom.metaTalaPill.textContent = TALAS[this.state.tala]?.name || this.state.tala;
    if (this.dom.ragaScaleInfo) {
      this.dom.ragaScaleInfo.textContent = ragaObj
        ? `Aro: ${ragaObj.arohanam}  ·  Ava: ${ragaObj.avarohanam}`
        : '';
    }
    this.dom.formDescription.textContent = MUSIC_FORMS[this.state.form]?.description || '';
    this.dom.perfModeSelect.value = this.perfConfig.mode;
    if (this.perfConfig.mode !== 'custom') {
      this.previousNonCustomMode = this.perfConfig.mode;
    }
  }

  renderTalaVisualizer(activeBeat) {
    const tala = TALAS[this.state.tala] || TALAS.adi;
    this.dom.talaVisualizer.innerHTML = '';
    const bIdx = activeBeat >= 0 ? activeBeat % tala.beats : -1;
    for (let i = 0; i < tala.beats; i++) {
      const dot = document.createElement('span');
      dot.className = 'tala-beat-dot';
      if (i === 0) dot.classList.add('samam');
      else if (tala.accentBeats.includes(i)) dot.classList.add('accent');
      if (i === bIdx) dot.classList.add('active');
      dot.textContent = i + 1;
      dot.title = i === 0 ? 'Samam (Beat 1)' : `Beat ${i + 1}`;
      this.dom.talaVisualizer.appendChild(dot);
    }
  }

  renderSwaraGlyphEl(containerEl, swaraNode, scriptId) {
    containerEl.dataset.script = scriptId;
    const baseText = formatSwaraBaseDisplay(swaraNode, scriptId);
    const charSpan = document.createElement('span');
    charSpan.className = 'swara-char';
    charSpan.textContent = baseText;
    containerEl.appendChild(charSpan);

    if (swaraNode.octave > 0) {
      containerEl.classList.add('oct-up');
      const dot = document.createElement('span');
      dot.className = 'oct-dot oct-dot-up';
      dot.setAttribute('aria-label', 'Tara sthayi (upper octave)');
      containerEl.appendChild(dot);
    } else if (swaraNode.octave < 0) {
      containerEl.classList.add('oct-down');
      const dot = document.createElement('span');
      dot.className = 'oct-dot oct-dot-down';
      dot.setAttribute('aria-label', 'Mandra sthayi (lower octave)');
      containerEl.appendChild(dot);
    }

    if (swaraNode.gamaka && GAMAKA_DEFS[swaraNode.gamaka]) {
      const gDef = GAMAKA_DEFS[swaraNode.gamaka];
      containerEl.classList.add('has-gamaka', `gamaka-${gDef.id}`);
      containerEl.dataset.gamaka = gDef.id;
      const gBadge = document.createElement('span');
      gBadge.className = 'gamaka-mark';
      gBadge.textContent = gDef.display;
      gBadge.title = gDef.name;
      containerEl.appendChild(gBadge);
    }
  }

  renderNotationSheet(container, scriptId, interactive = true) {
    container.innerHTML = '';
    if (!this.sections.length) {
      container.innerHTML = '<p class="help-text">No swaras or sahitya detected yet. Add notation in the Editor or choose a composition from the Repertoire menu.</p>';
      return;
    }

    for (const sec of this.sections) {
      const secEl = document.createElement('div');
      secEl.className = 'notation-section';
      secEl.dataset.sectionId = sec.id;

      const head = document.createElement('div');
      head.className = 'notation-section-head';
      const numMatch = sec.title.match(/(\d+)\s*$/);
      const scriptSecBase = SCRIPTS[scriptId]?.sectionNames?.[sec.kind];
      const displayTitle =
        scriptSecBase && sec.kind !== 'exercise'
          ? `${scriptSecBase}${numMatch ? ' ' + numMatch[1] : ''}`
          : transliterateSahityaText(sec.title, scriptId);
      head.innerHTML = `<span class="notation-section-title">${this.escapeHtml(displayTitle)}</span><span class="notation-section-kind">${sec.kind.replace('_', ' ')}</span>`;
      if (!interactive) {
        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'btn btn-xs btn-outline';
        addBtn.textContent = '+ Add Line';
        addBtn.title = `Add another line to ${sec.title}`;
        addBtn.addEventListener('click', () => this.addLineToTargetSection(sec.title));
        head.appendChild(addBtn);
      }
      secEl.appendChild(head);

      sec.lines.forEach((lineObj, lineIdx) => {
        const row = document.createElement('div');
        row.className = 'notation-line-row';
        const aligned = alignSwaraAndSahitya(lineObj);
        const endsWithDoubleBar =
          aligned.length > 0 &&
          aligned[aligned.length - 1].type === 'bar' &&
          aligned[aligned.length - 1].symbol === '||';

        let lastRenderedGroupId = null;
        aligned.forEach((item, tokIdx) => {
          if (item.type === 'bar') {
            lastRenderedGroupId = null;
            const bar = document.createElement('span');
            bar.className = 'bar-cell';
            bar.textContent = item.symbol;
            row.appendChild(bar);
            return;
          }
          if (item.type === 'space') {
            lastRenderedGroupId = null;
            const sp = document.createElement('span');
            sp.className = 'word-space-cell';
            sp.setAttribute('aria-hidden', 'true');
            row.appendChild(sp);
            return;
          }

          const cell = document.createElement('div');
          cell.className = 'note-cell';
          if (item.grouped) cell.classList.add('grouped');
          if (item.gati) cell.dataset.gati = String(item.gati);
          if (item.continued && item.type === 'swara') cell.classList.add('bow-continued');
          cell.dataset.loc = `${sec.id}:${lineIdx}:${tokIdx}`;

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
            this.renderSwaraGlyphEl(swaraSpan, item, scriptId);
          } else if (item.type === 'sustain') {
            swaraSpan.textContent = item.raw || ',';
          } else {
            swaraSpan.textContent = '·';
          }

          const sylSpan = document.createElement('span');
          sylSpan.className = 'sahitya-syl';
          const displaySyl = item.syllable ? transliterateSahityaText(item.syllable, scriptId) : '';
          sylSpan.textContent = displaySyl || '\u00A0';

          cell.appendChild(swaraSpan);
          cell.appendChild(sylSpan);

          if (interactive && item.type === 'swara') {
            cell.style.cursor = 'pointer';
            const gName = item.gamaka && GAMAKA_DEFS[item.gamaka] ? ` · ${GAMAKA_DEFS[item.gamaka].name}` : '';
            cell.title = `Click to preview swara pitch${gName}`;
            cell.addEventListener('click', () => {
              this.audio.ensureContext();
              const hz = this.audio.resolveSwaraHz(item);
              this.audio.triggerSwara(hz, this.audio.ctx.currentTime + 0.01, 0.45, item);
            });
          }

          row.appendChild(cell);
        });

        if (aligned.length > 0 && !endsWithDoubleBar) {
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
      });

      const wordsText = extractSahityaWords(sec.lines);
      if (wordsText) {
        const displayWords = transliterateSahityaText(wordsText, scriptId);
        const wordsBar = document.createElement('div');
        wordsBar.className = 'sahitya-words-bar';
        wordsBar.innerHTML = `<span class="words-label">Sahitya Words:</span> <span>${this.escapeHtml(displayWords)}</span>`;
        secEl.appendChild(wordsBar);
      }

      container.appendChild(secEl);
    }
  }

  renderCustomizer() {
    const mode = this.perfConfig.mode;
    const panel = this.dom.flowOptionsPanel;
    panel.innerHTML = '';

    if (mode === 'varnam') {
      panel.hidden = false;
      panel.innerHTML = `
        <div class="flow-check">
          <label>
            <input type="checkbox" id="optReturnPallaviMuktayi" ${this.perfConfig.returnToPallaviAfterMuktayi ? 'checked' : ''} />
            <span>Return to Pallavi after Muktayi Swaram</span>
          </label>
          <span>(${this.perfConfig.pallaviReturnRepeats}x)</span>
        </div>
        <div class="flow-check">
          <label>
            <input type="checkbox" id="optInterleaveCharanam" ${this.perfConfig.interleaveCharanam ? 'checked' : ''} />
            <span>Sing Charanam after each Ettugada Swaram</span>
          </label>
          <div class="stepper">
            <button type="button" data-char-ret="-1">−</button>
            <span>${this.perfConfig.charanamReturnRepeats}x</span>
            <button type="button" data-char-ret="1">+</button>
          </div>
        </div>
      `;

      panel.querySelector('#optReturnPallaviMuktayi').addEventListener('change', (e) => {
        this.perfConfig.returnToPallaviAfterMuktayi = e.target.checked;
        this.rebuildPlanOnly();
      });
      panel.querySelector('#optInterleaveCharanam').addEventListener('change', (e) => {
        this.perfConfig.interleaveCharanam = e.target.checked;
        this.rebuildPlanOnly();
      });
      panel.querySelectorAll('[data-char-ret]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const delta = Number(btn.dataset.charRet);
          this.perfConfig.charanamReturnRepeats = Math.max(1, Math.min(6, (this.perfConfig.charanamReturnRepeats || 1) + delta));
          this.renderCustomizer();
          this.rebuildPlanOnly();
        });
      });
    } else if (mode === 'kirtanam') {
      panel.hidden = false;
      panel.innerHTML = `
        <div class="flow-check">
          <label>
            <input type="checkbox" id="optReturnPallaviAnu" ${this.perfConfig.returnToPallaviAfterAnupallavi ? 'checked' : ''} />
            <span>Return to Pallavi after Anupallavi</span>
          </label>
        </div>
        <div class="flow-check">
          <label>
            <input type="checkbox" id="optReturnPallaviChar" ${this.perfConfig.returnToPallaviAfterCharanam ? 'checked' : ''} />
            <span>Conclude with Pallavi after Charanam</span>
          </label>
        </div>
      `;
      panel.querySelector('#optReturnPallaviAnu').addEventListener('change', (e) => {
        this.perfConfig.returnToPallaviAfterAnupallavi = e.target.checked;
        this.rebuildPlanOnly();
      });
      panel.querySelector('#optReturnPallaviChar').addEventListener('change', (e) => {
        this.perfConfig.returnToPallaviAfterCharanam = e.target.checked;
        this.rebuildPlanOnly();
      });
    } else if (mode === 'trikala') {
      panel.hidden = false;
      const spds = this.perfConfig.trikalaSpeeds || [1, 2, 4];
      panel.innerHTML = `
        <div class="flow-check">
          <span>Trikala Speeds:</span>
          <div style="display:flex;gap:10px;">
            ${[0.5, 1, 2, 4]
              .map(
                (s) => `<label><input type="checkbox" data-trikala-spd="${s}" ${spds.includes(s) ? 'checked' : ''} /> ${s === 0.5 ? '0.5x (Vilamba)' : `${s}x`}</label>`
              )
              .join('')}
          </div>
        </div>
        <div class="flow-check">
          <span>Progression Order:</span>
          <select id="optTrikalaScope">
            <option value="per_section" ${this.perfConfig.trikalaScope === 'per_section' ? 'selected' : ''}>Each Exercise Selected Speeds</option>
            <option value="whole_piece" ${this.perfConfig.trikalaScope === 'whole_piece' ? 'selected' : ''}>Full Set per Speed</option>
          </select>
        </div>
      `;
      panel.querySelectorAll('[data-trikala-spd]').forEach((cb) => {
        cb.addEventListener('change', () => {
          const chosen = Array.from(panel.querySelectorAll('[data-trikala-spd]:checked')).map((el) =>
            Number(el.dataset.trikalaSpd)
          );
          this.perfConfig.trikalaSpeeds = chosen.length ? chosen : [1];
          this.rebuildPlanOnly();
        });
      });
      panel.querySelector('#optTrikalaScope').addEventListener('change', (e) => {
        this.perfConfig.trikalaScope = e.target.value;
        this.rebuildPlanOnly();
      });
    } else {
      panel.hidden = true;
    }

    const isCustom = mode === 'custom';
    if (this.dom.customFormatBuilder) {
      this.dom.customFormatBuilder.hidden = !isCustom;
    }
    if (this.dom.standardRepeatsWrap) {
      this.dom.standardRepeatsWrap.hidden = isCustom;
    }
    if (isCustom) {
      this.renderCustomFormatBuilder();
      return;
    }

    // Per-section repeat & speed steppers
    this.dom.sectionRepeatsList.innerHTML = '';
    for (const sec of this.sections) {
      const count = this.perfConfig.sectionRepeats[sec.id] ?? 1;
      const speed = this.perfConfig.sectionSpeeds[sec.id] ?? 1;

      const row = document.createElement('div');
      row.className = 'repeat-row';
      row.innerHTML = `
        <span class="repeat-row-title">${this.escapeHtml(sec.title)}</span>
        <div class="stepper">
          <button type="button" class="rep-dec" title="Decrease repeats">−</button>
          <span>${count}×</span>
          <button type="button" class="rep-inc" title="Increase repeats">+</button>
        </div>
        <select class="sec-speed-sel" aria-label="Speed for ${this.escapeHtml(sec.title)}">
          <option value="0.5" ${speed === 0.5 ? 'selected' : ''}>0.5x (Vilamba)</option>
          <option value="1" ${speed === 1 ? 'selected' : ''}>1x</option>
          <option value="2" ${speed === 2 ? 'selected' : ''}>2x</option>
          <option value="4" ${speed === 4 ? 'selected' : ''}>4x</option>
          <option value="trikala" ${speed === 'trikala' ? 'selected' : ''}>Trikala</option>
        </select>
      `;

      row.querySelector('.rep-dec').addEventListener('click', () => {
        this.perfConfig.sectionRepeats[sec.id] = Math.max(0, (this.perfConfig.sectionRepeats[sec.id] ?? 1) - 1);
        this.renderCustomizer();
        this.rebuildPlanOnly();
      });
      row.querySelector('.rep-inc').addEventListener('click', () => {
        this.perfConfig.sectionRepeats[sec.id] = Math.min(12, (this.perfConfig.sectionRepeats[sec.id] ?? 1) + 1);
        this.renderCustomizer();
        this.rebuildPlanOnly();
      });
      row.querySelector('.sec-speed-sel').addEventListener('change', (e) => {
        const v = e.target.value;
        this.perfConfig.sectionSpeeds[sec.id] = v === 'trikala' ? 'trikala' : Number(v);
        this.rebuildPlanOnly();
      });

      this.dom.sectionRepeatsList.appendChild(row);
    }
  }

  loadSavedCustomFormats() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CUSTOM_FORMATS_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  populateSavedFormatsDropdown(selectedId = '') {
    if (!this.dom.savedFormatSelect) return;
    const formats = this.loadSavedCustomFormats();
    this.dom.savedFormatSelect.innerHTML = '';
    this.dom.savedFormatSelect.add(
      new Option(`-- Saved Custom Formats (${formats.length}) --`, '')
    );
    for (const fmt of formats) {
      const count = fmt.steps?.length || 0;
      this.dom.savedFormatSelect.add(new Option(`${fmt.name} (${count} steps)`, fmt.id));
    }
    if (selectedId && formats.some((f) => f.id === selectedId)) {
      this.dom.savedFormatSelect.value = selectedId;
    }
    this.updateSavedFormatButtons();
  }

  updateSavedFormatButtons() {
    const selId = this.dom.savedFormatSelect?.value || '';
    if (this.dom.deleteSavedFormatBtn) {
      this.dom.deleteSavedFormatBtn.hidden = !selId;
    }
    if (this.dom.applySavedFormatBtn) {
      this.dom.applySavedFormatBtn.disabled = !selId;
    }
  }

  saveCurrentCustomFormat() {
    if (!this.sections.length) return;
    const nameRaw = (this.dom.customFormatNameInput?.value || '').trim();
    const fallbackName = `${this.state.title || 'Piece'} Format`;
    const name = nameRaw || fallbackName;

    let stepsToSave = this.perfConfig.customSteps || [];
    if (this.perfConfig.mode !== 'custom' || !stepsToSave.length) {
      stepsToSave = seedCustomStepsFromPlan(this.sections, this.perfConfig);
      this.perfConfig.customSteps = stepsToSave;
    }

    const formats = this.loadSavedCustomFormats();
    const existingIdx = formats.findIndex(
      (f) => f.name.toLowerCase() === name.toLowerCase() || (this.perfConfig.customFormatId && f.id === this.perfConfig.customFormatId && f.name === name)
    );
    const formatId = existingIdx >= 0 ? formats[existingIdx].id : `fmt-${Date.now()}`;
    const record = {
      id: formatId,
      name,
      formId: this.state.form,
      updatedAt: new Date().toISOString(),
      steps: stepsToSave.map((st) => ({
        sectionId: st.sectionId,
        sectionKind: st.sectionKind,
        kindOccurrenceIndex: st.kindOccurrenceIndex ?? 0,
        sectionTitle: st.sectionTitle,
        repeats: st.repeats || 1,
        speed: st.speed ?? 1,
        roleLabel: st.roleLabel || '',
      })),
    };

    if (existingIdx >= 0) formats[existingIdx] = record;
    else formats.unshift(record);

    localStorage.setItem(CUSTOM_FORMATS_KEY, JSON.stringify(formats));
    this.perfConfig.customFormatId = formatId;
    this.perfConfig.customFormatName = name;
    if (this.dom.customFormatNameInput) this.dom.customFormatNameInput.value = name;
    this.populateSavedFormatsDropdown(formatId);
    if (this.dom.saveCustomFormatBtn) this.flashButton(this.dom.saveCustomFormatBtn, 'Saved ✓');
  }

  applySavedCustomFormat(formatId) {
    const id = formatId || this.dom.savedFormatSelect?.value;
    if (!id) return;
    const formats = this.loadSavedCustomFormats();
    const fmt = formats.find((f) => f.id === id);
    if (!fmt) return;

    const hydratedSteps = (fmt.steps || []).map((st, idx) => {
      const matchedSec = resolveCustomStepSection(st, this.sections);
      const baseSec = matchedSec || {
        id: st.sectionId || `missing-${idx}`,
        kind: st.sectionKind || '',
        title: st.sectionTitle || 'Section',
      };
      return buildCustomStepFromSection(baseSec, this.sections, {
        repeats: st.repeats || 1,
        speed: st.speed ?? 1,
        roleLabel: st.roleLabel || 'Custom',
        kindOccurrenceIndex: st.kindOccurrenceIndex,
      });
    });

    this.perfConfig.mode = 'custom';
    this.perfConfig.customSteps = hydratedSteps;
    this.perfConfig.customFormatId = fmt.id;
    this.perfConfig.customFormatName = fmt.name;
    if (this.dom.perfModeSelect) this.dom.perfModeSelect.value = 'custom';
    if (this.dom.customFormatNameInput) this.dom.customFormatNameInput.value = fmt.name;
    this.renderCustomizer();
    this.rebuildPlanOnly();
  }

  deleteSelectedCustomFormat() {
    const id = this.dom.savedFormatSelect?.value;
    if (!id) return;
    const remaining = this.loadSavedCustomFormats().filter((f) => f.id !== id);
    localStorage.setItem(CUSTOM_FORMATS_KEY, JSON.stringify(remaining));
    if (this.perfConfig.customFormatId === id) {
      this.perfConfig.customFormatId = '';
      this.perfConfig.customFormatName = '';
    }
    this.populateSavedFormatsDropdown('');
  }

  moveCustomStep(fromIdx, toIdx) {
    const list = this.perfConfig.customSteps;
    if (!Array.isArray(list)) return;
    if (fromIdx < 0 || fromIdx >= list.length || toIdx < 0 || toIdx >= list.length || fromIdx === toIdx) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    this.renderCustomFormatBuilder();
    this.rebuildPlanOnly();
  }

  renderCustomFormatBuilder() {
    if (!this.dom.customStepsList || !this.dom.customAddSectionSelect) return;

    this.dom.customAddSectionSelect.innerHTML = '';
    for (const sec of this.sections) {
      this.dom.customAddSectionSelect.add(new Option(sec.title, sec.id));
    }

    const steps = this.perfConfig.customSteps || [];
    this.dom.customStepsList.innerHTML = '';

    if (!steps.length) {
      const empty = document.createElement('li');
      empty.className = 'help-text';
      empty.style.padding = '8px';
      empty.textContent = 'No custom steps yet. Click "Load Standard Flow" or "+ Add Step" above.';
      this.dom.customStepsList.appendChild(empty);
      return;
    }

    steps.forEach((step, idx) => {
      const resolvedSec = resolveCustomStepSection(step, this.sections);
      const displayTitle = resolvedSec ? resolvedSec.title : `${step.sectionTitle || 'Missing section'} (unmatched)`;
      const li = document.createElement('li');
      li.className = 'custom-step-card';
      li.draggable = true;
      li.dataset.stepIndex = String(idx);

      li.innerHTML = `
        <span class="drag-handle" title="Drag to reorder">⋮⋮</span>
        <div class="custom-step-info">
          <span class="custom-step-title">${idx + 1}. ${this.escapeHtml(displayTitle)}</span>
          <span class="custom-step-meta">${this.escapeHtml(step.roleLabel || 'Custom step')}${resolvedSec ? '' : ' · no matching section'}</span>
        </div>
        <div class="custom-step-actions">
          <div class="stepper">
            <button type="button" class="cstep-rep-dec" title="Decrease repeats">−</button>
            <span>${step.repeats || 1}×</span>
            <button type="button" class="cstep-rep-inc" title="Increase repeats">+</button>
          </div>
          <select class="sec-speed-sel cstep-speed-sel" aria-label="Speed for step ${idx + 1}">
            <option value="0.5" ${step.speed === 0.5 ? 'selected' : ''}>0.5x</option>
            <option value="1" ${step.speed === 1 ? 'selected' : ''}>1x</option>
            <option value="2" ${step.speed === 2 ? 'selected' : ''}>2x</option>
            <option value="4" ${step.speed === 4 ? 'selected' : ''}>4x</option>
            <option value="trikala" ${step.speed === 'trikala' ? 'selected' : ''}>Trikala</option>
          </select>
          <button type="button" class="step-icon-btn cstep-up" ${idx === 0 ? 'disabled' : ''} title="Move step up">↑</button>
          <button type="button" class="step-icon-btn cstep-down" ${idx === steps.length - 1 ? 'disabled' : ''} title="Move step down">↓</button>
          <button type="button" class="step-icon-btn remove cstep-remove" title="Remove step">×</button>
        </div>
      `;

      li.addEventListener('dragstart', (e) => {
        if (e.target.closest('button, select, input')) {
          e.preventDefault();
          return;
        }
        this.draggedCustomStepIdx = idx;
        li.classList.add('dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', String(idx));
        }
      });

      li.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        if (this.draggedCustomStepIdx !== null && this.draggedCustomStepIdx !== idx) {
          li.classList.add('drag-over');
        }
      });

      li.addEventListener('dragleave', () => {
        li.classList.remove('drag-over');
      });

      li.addEventListener('drop', (e) => {
        e.preventDefault();
        li.classList.remove('drag-over');
        const fromText = e.dataTransfer?.getData('text/plain');
        const fromIdx =
          this.draggedCustomStepIdx !== null
            ? this.draggedCustomStepIdx
            : fromText !== '' && fromText != null
              ? Number(fromText)
              : -1;
        this.draggedCustomStepIdx = null;
        if (Number.isInteger(fromIdx) && fromIdx >= 0 && fromIdx !== idx) {
          this.moveCustomStep(fromIdx, idx);
        }
      });

      li.addEventListener('dragend', () => {
        this.draggedCustomStepIdx = null;
        this.dom.customStepsList.querySelectorAll('.dragging, .drag-over').forEach((el) => {
          el.classList.remove('dragging', 'drag-over');
        });
      });

      li.querySelector('.cstep-rep-dec').addEventListener('click', () => {
        step.repeats = Math.max(1, (step.repeats || 1) - 1);
        this.renderCustomFormatBuilder();
        this.rebuildPlanOnly();
      });
      li.querySelector('.cstep-rep-inc').addEventListener('click', () => {
        step.repeats = Math.min(12, (step.repeats || 1) + 1);
        this.renderCustomFormatBuilder();
        this.rebuildPlanOnly();
      });
      li.querySelector('.cstep-speed-sel').addEventListener('change', (e) => {
        const v = e.target.value;
        step.speed = v === 'trikala' ? 'trikala' : Number(v);
        this.rebuildPlanOnly();
      });
      li.querySelector('.cstep-up').addEventListener('click', () => this.moveCustomStep(idx, idx - 1));
      li.querySelector('.cstep-down').addEventListener('click', () => this.moveCustomStep(idx, idx + 1));
      li.querySelector('.cstep-remove').addEventListener('click', () => {
        this.perfConfig.customSteps.splice(idx, 1);
        this.renderCustomFormatBuilder();
        this.rebuildPlanOnly();
      });

      this.dom.customStepsList.appendChild(li);
    });
  }

  renderPerformanceQueue() {
    this.dom.queueStepCount.textContent = this.plan.length;
    this.dom.performanceQueueList.innerHTML = '';

    for (const step of this.plan) {
      const li = document.createElement('li');
      li.dataset.stepIndex = step.stepIndex;
      if (step.stepIndex === this.activeStepIdx) li.classList.add('active-step');

      const roleText = step.roleLabel ? ` · ${step.roleLabel}` : '';
      const spdText =
        step.speedMultiplier === 0.5
          ? ' (0.5x Vilamba)'
          : step.speedMultiplier > 1
            ? ` (${step.speedMultiplier}x)`
            : '';
      li.innerHTML = `
        <span>${this.escapeHtml(step.sectionTitle)} <em>(${step.repeatNumber}/${step.totalRepeats})${spdText}</em></span>
        <span style="color:var(--text-muted);font-size:0.74rem;">${this.escapeHtml(roleText.replace(/^ · /, ''))}</span>
      `;
      li.addEventListener('click', () => {
        this.audio.play(step.stepIndex);
      });
      this.dom.performanceQueueList.appendChild(li);
    }
  }

  // ========================
  // EDITOR VIRTUAL KEYBOARD
  // ========================
  renderVirtualSwaraKeypad() {
    const scriptId = this.state.editScript;
    const bases = ['S', 'R', 'G', 'M', 'P', 'D', 'N'];
    const wrap = this.dom.virtualSwaraKeypad;
    wrap.innerHTML = '';

    const makeRow = (label, octave, cssClass) => {
      const row = document.createElement('div');
      row.className = 'keypad-row';
      const lbl = document.createElement('span');
      lbl.className = 'keypad-row-label';
      lbl.textContent = label;
      row.appendChild(lbl);

      for (const b of bases) {
        const node = { type: 'swara', base: b, octave };
        const editable = formatSwaraEditable(node, scriptId, {
          capsMeansUpperOctave: this.state.capsMeansUpperOctave,
        });
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `swara-key ${cssClass}`;
        this.renderSwaraGlyphEl(btn, node, scriptId);
        btn.title = `Insert "${editable}"`;
        btn.addEventListener('click', () => this.insertAtCursor(editable + ' '));
        row.appendChild(btn);
      }
      wrap.appendChild(row);
    };

    makeRow('Upper (Ṡ)', 1, 'oct-up');
    makeRow('Middle (S)', 0, 'oct-mid');
    makeRow('Lower (Ṣ)', -1, 'oct-down');

    // Rhythm & bar symbols
    const symRow = document.createElement('div');
    symRow.className = 'keypad-row';
    symRow.innerHTML = '<span class="keypad-row-label">Tala / Rest</span>';
    const symbols = [
      { label: ',', val: ', ', title: 'Sustain 1 beat' },
      { label: ';', val: '; ', title: 'Sustain 2 beats' },
      { label: '␣ Space', val: '  ', title: 'Word space (links swara & sahitya words)' },
      { label: '|', val: '| ', title: 'Single barline' },
      { label: '||', val: '|| ', title: 'Double barline' },
      { label: '( )', val: '()', title: 'Fast-speed group' },
      { label: '-', val: '- ', title: 'Sahitya syllable extension' },
    ];
    for (const s of symbols) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swara-key';
      btn.textContent = s.label;
      btn.title = s.title;
      btn.addEventListener('click', () => this.insertAtCursor(s.val));
      symRow.appendChild(btn);
    }
    wrap.appendChild(symRow);

    // Gamaka ornaments row
    const gamakaRow = document.createElement('div');
    gamakaRow.className = 'keypad-row';
    gamakaRow.innerHTML = '<span class="keypad-row-label">Gamaka</span>';
    const gamakas = [
      { label: '~ Kampita', sym: '~', title: 'Kampita oscillation on swara (e.g. g~)' },
      { label: '↗ Jaru ↑', sym: '/', title: 'Ascending slide into swara (e.g. g/)' },
      { label: '↘ Jaru ↓', sym: '\\', title: 'Descending slide onto swara (e.g. p\\)' },
      { label: 'ˆ Nokku', sym: '!', title: 'Nokku / Spurita grace accent (e.g. r!)' },
    ];
    for (const gm of gamakas) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swara-key';
      btn.textContent = gm.label;
      btn.title = gm.title;
      btn.addEventListener('click', () => this.insertGamakaMark(gm.sym));
      gamakaRow.appendChild(btn);
    }
    wrap.appendChild(gamakaRow);

    // Inline Gatis & Speed Variants row
    const gatiRow = document.createElement('div');
    gatiRow.className = 'keypad-row';
    gatiRow.innerHTML = '<span class="keypad-row-label">Gati / Speed</span>';
    const gatiPresets = [
      { label: '2x (sr)', gati: 2, sample: 's r', title: 'Dvitiya speed (2 notes/beat) — wraps selection or inserts sample' },
      { label: '3g Tisra', gati: 3, sample: 's r g', title: 'Tisra Gati (3 notes/beat) — wraps selection with 3:(...)' },
      { label: '4g Chatusra', gati: 4, sample: 's r g m', title: 'Chatusra Gati (4 notes/beat) — wraps selection with 4:(...)' },
      { label: '5g Khanda', gati: 5, sample: 's r g m p', title: 'Khanda Gati (5 notes/beat) — wraps selection with 5:(...)' },
      { label: '7g Misra', gati: 7, sample: 's r g m p d n', title: 'Misra Gati (7 notes/beat) — wraps selection with 7:(...)' },
      { label: '9g Sankeerna', gati: 9, sample: 's r g m p d n S R', title: 'Sankeerna Gati (9 notes/beat) — wraps selection with 9:(...)' },
    ];
    for (const gp of gatiPresets) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swara-key';
      btn.textContent = gp.label;
      btn.title = gp.title;
      btn.addEventListener('click', () => this.wrapSelectionWithGati(gp.gati, gp.sample));
      gatiRow.appendChild(btn);
    }
    wrap.appendChild(gatiRow);
  }

  insertGamakaMark(sym) {
    const ta = this.dom.notationTextarea;
    const start = ta.selectionStart ?? ta.value.length;
    const end = ta.selectionEnd ?? ta.value.length;
    const before = ta.value.slice(0, start);
    const after = ta.value.slice(end);
    // Attach directly onto swara right before cursor (even if trailing spaces exist)
    const spaceMatch = before.match(/([ \t]+)$/);
    if (spaceMatch && before.length > spaceMatch[1].length) {
      const trimmedBefore = before.slice(0, before.length - spaceMatch[1].length);
      ta.value = `${trimmedBefore}${sym}${spaceMatch[1]}${after}`;
      const pos = trimmedBefore.length + sym.length + spaceMatch[1].length;
      ta.selectionStart = ta.selectionEnd = pos;
    } else {
      ta.value = `${before}${sym}${after}`;
      const pos = before.length + sym.length;
      ta.selectionStart = ta.selectionEnd = pos;
    }
    ta.focus();
    this.onEditorInput();
  }

  wrapSelectionWithGati(gatiDivisor, fallbackSample) {
    const ta = this.dom.notationTextarea;
    const start = ta.selectionStart ?? ta.value.length;
    const end = ta.selectionEnd ?? ta.value.length;
    const selected = ta.value.slice(start, end).trim();
    const inner = selected || fallbackSample;
    const wrapped = `${gatiDivisor}:(${inner})`;
    ta.setRangeText(selected ? wrapped : `${wrapped} `, start, end, 'end');
    ta.focus();
    this.onEditorInput();
  }

  renderQuickBeatGrid() {
    if (!this.dom.quickBeatGrid) return;
    const tala = TALAS[this.dom.editorTalaSelect.value || this.state.tala] || TALAS.adi;
    const rawKaala = Number(this.dom.editorKaalaSelect.value) || 1;
    const isVilamba = rawKaala <= 0.5;
    const kaala = isVilamba ? 1 : Math.max(1, Math.round(rawKaala));
    const grid = this.dom.quickBeatGrid;
    grid.innerHTML = '';

    let beatNum = 1;
    tala.angas.forEach((anga, angaIdx) => {
      const angaEl = document.createElement('div');
      angaEl.className = 'beat-anga-group';
      angaEl.dataset.angaIdx = angaIdx;

      const lbl = document.createElement('div');
      lbl.className = 'beat-anga-label';
      lbl.textContent = `${anga.type} (${anga.symbol})`;
      angaEl.appendChild(lbl);

      const step = isVilamba ? 2 : 1;
      for (let b = 0; b < anga.count; b += step) {
        const box = document.createElement('div');
        box.className = 'beat-cell-box';
        const span = isVilamba && b + 1 < anga.count ? 2 : 1;
        const swPlaceholder = isVilamba
          ? (span === 2 ? ', ,' : ',')
          : (kaala === 1 ? ',' : Array.from({ length: kaala }, () => ',').join(' '));
        const saPlaceholder = isVilamba
          ? (span === 2 ? '-,-' : '-')
          : Array.from({ length: kaala }, () => '-').join(' ');
        box.innerHTML = `
          <input type="text" class="sw-in" data-beat="${beatNum}" data-span="${span}" placeholder="${swPlaceholder}" aria-label="Beat ${beatNum} Swara" />
          <input type="text" class="sah-in" data-beat="${beatNum}" data-span="${span}" placeholder="${saPlaceholder}" aria-label="Beat ${beatNum} Sahitya" />
        `;
        angaEl.appendChild(box);
        beatNum += span;
      }

      grid.appendChild(angaEl);
    });
  }

  insertQuickBeatGridToEditor() {
    const rawKaala = Number(this.dom.editorKaalaSelect.value) || 1;
    const isVilamba = rawKaala <= 0.5;
    const kaala = isVilamba ? 1 : Math.max(1, Math.round(rawKaala));
    const sectionName = this.dom.editorSectionSelect.value;
    const angaEls = Array.from(this.dom.quickBeatGrid.querySelectorAll('.beat-anga-group'));
    const swAngas = [];
    const saAngas = [];

    for (const angaEl of angaEls) {
      const swInputs = Array.from(angaEl.querySelectorAll('.sw-in'));
      const saInputs = Array.from(angaEl.querySelectorAll('.sah-in'));

      const swTokens = swInputs.map((inp) => {
        const span = Number(inp.dataset.span) || 1;
        const raw = inp.value.trim();
        if (isVilamba) {
          if (!raw) return span === 2 ? ', ,' : ',';
          if (span === 2 && !raw.includes(',') && !raw.includes(' ')) return `${raw} ,`;
          return raw;
        }
        const val = raw || (kaala === 1 ? ',' : ','.repeat(kaala));
        if (kaala > 1 && !val.startsWith('(')) return `(${val})`;
        return val;
      });
      const saTokens = saInputs.map((inp) => {
        const span = Number(inp.dataset.span) || 1;
        const val = inp.value.trim();
        if (isVilamba) {
          if (!val) return span === 2 ? '-,-' : '-';
          if (span === 2 && !val.includes(',') && !val.includes('.') && !val.includes(' ')) return `${val},`;
          return val;
        }
        if (val) return val;
        return Array.from({ length: kaala }, () => '-').join(' ');
      });

      swAngas.push(swTokens.join(isVilamba ? '  ' : ' '));
      saAngas.push(saTokens.join(isVilamba ? '  ' : ' '));
    }

    const block = [
      sectionName ? `# ${sectionName}` : null,
      `Swara:   ${swAngas.join(' | ')} ||`,
      `Sahitya: ${saAngas.join(' | ')} ||`,
    ]
      .filter(Boolean)
      .join('\n');

    this.insertAtCursor(`\n${block}\n`);
  }

  insertAtCursor(snippet) {
    const ta = this.dom.notationTextarea;
    const start = ta.selectionStart ?? ta.value.length;
    const end = ta.selectionEnd ?? ta.value.length;
    const before = ta.value.slice(0, start);
    const after = ta.value.slice(end);
    ta.value = before + snippet + after;
    const pos = start + snippet.length;
    ta.focus();
    ta.setSelectionRange(pos, pos);
    this.onEditorInput();
  }

  shiftSelectionOctave(targetOctave) {
    const ta = this.dom.notationTextarea;
    const start = ta.selectionStart ?? 0;
    const end = ta.selectionEnd ?? 0;
    if (start === end) return;

    const selected = ta.value.slice(start, end);
    const opts = { capsMeansUpperOctave: this.state.capsMeansUpperOctave };
    const converted = selected
      .split(/(\s+|\||,|;|\(|\))/)
      .map((part) => {
        const parsed = parseSwaraToken(part, opts);
        if (!parsed) return part;
        parsed.octave = targetOctave;
        return formatSwaraEditable(parsed, this.state.editScript, opts);
      })
      .join('');

    ta.value = ta.value.slice(0, start) + converted + ta.value.slice(end);
    ta.setSelectionRange(start, start + converted.length);
    this.onEditorInput();
  }

  onEditorInput() {
    this.state.text = this.dom.notationTextarea.value;
    this.reparseAndBuildPlan(false);
  }

  // ========================
  // EVENTS & CALLBACKS
  // ========================
  bindEvents() {
    // Tab switching
    this.dom.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        this.switchTab(target);
      });
    });

    // Sample & Save & Export
    this.dom.sampleSelect.addEventListener('change', (e) => {
      const found = this.library.find((p) => p.id === e.target.value);
      if (found) this.loadPieceIntoState(found);
    });
    this.dom.newPieceBtn.addEventListener('click', () => this.createNewScript());
    this.dom.saveLocalBtn.addEventListener('click', () => this.saveToLibrary());
    this.dom.deleteSavedBtn.addEventListener('click', () => this.deleteCurrentSavedScript());
    if (this.dom.saveEditorBtn) {
      this.dom.saveEditorBtn.addEventListener('click', () => this.saveToLibrary());
    }
    this.dom.exportJsonBtn.addEventListener('click', () => {
      const data = {
        ...this.state,
        performanceConfig: this.perfConfig,
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(this.state.title || 'carnatic-piece').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    // Display Script
    this.dom.displayScriptSelect.addEventListener('change', (e) => {
      this.state.displayScript = e.target.value;
      this.renderNotationSheet(this.dom.notationSheet, this.state.displayScript, true);
    });

    // Form & Mode
    this.dom.formSelect.addEventListener('change', (e) => {
      this.state.form = e.target.value;
      this.perfConfig = createDefaultPerformanceConfig(this.state.form, this.sections);
      this.rebuildPlanOnly();
      this.renderPerformHeader();
      this.renderCustomizer();
    });

    this.dom.perfModeSelect.addEventListener('change', (e) => {
      const nextMode = e.target.value;
      if (this.perfConfig.mode !== 'custom') {
        this.previousNonCustomMode = this.perfConfig.mode;
      }
      this.perfConfig.mode = nextMode;
      if (nextMode === 'custom' && (!this.perfConfig.customSteps || !this.perfConfig.customSteps.length)) {
        this.perfConfig.customSteps = seedCustomStepsFromPlan(this.sections, {
          ...this.perfConfig,
          mode: this.previousNonCustomMode || MUSIC_FORMS[this.state.form]?.defaultPerformance?.mode || 'sequential',
        });
      }
      this.renderCustomizer();
      this.rebuildPlanOnly();
    });

    if (this.dom.seedCustomStepsBtn) {
      this.dom.seedCustomStepsBtn.addEventListener('click', () => {
        const baseMode = this.previousNonCustomMode || MUSIC_FORMS[this.state.form]?.defaultPerformance?.mode || 'sequential';
        this.perfConfig.mode = 'custom';
        this.perfConfig.customSteps = seedCustomStepsFromPlan(this.sections, {
          ...this.perfConfig,
          mode: baseMode,
        });
        this.dom.perfModeSelect.value = 'custom';
        this.renderCustomizer();
        this.rebuildPlanOnly();
      });
    }

    if (this.dom.customAddStepBtn) {
      this.dom.customAddStepBtn.addEventListener('click', () => {
        const secId = this.dom.customAddSectionSelect?.value;
        const sec = this.sections.find((s) => s.id === secId) || this.sections[0];
        if (!sec) return;
        if (!Array.isArray(this.perfConfig.customSteps)) this.perfConfig.customSteps = [];
        this.perfConfig.mode = 'custom';
        this.dom.perfModeSelect.value = 'custom';
        this.perfConfig.customSteps.push(
          buildCustomStepFromSection(sec, this.sections, { repeats: 1, speed: 1, roleLabel: 'Custom' })
        );
        this.renderCustomizer();
        this.rebuildPlanOnly();
      });
    }

    if (this.dom.saveCustomFormatBtn) {
      this.dom.saveCustomFormatBtn.addEventListener('click', () => this.saveCurrentCustomFormat());
    }
    if (this.dom.savedFormatSelect) {
      this.dom.savedFormatSelect.addEventListener('change', () => this.updateSavedFormatButtons());
    }
    if (this.dom.applySavedFormatBtn) {
      this.dom.applySavedFormatBtn.addEventListener('click', () => this.applySavedCustomFormat());
    }
    if (this.dom.deleteSavedFormatBtn) {
      this.dom.deleteSavedFormatBtn.addEventListener('click', () => this.deleteSelectedCustomFormat());
    }

    this.dom.resetPerfBtn.addEventListener('click', () => {
      this.perfConfig = createDefaultPerformanceConfig(this.state.form, this.sections);
      if (this.dom.perfModeSelect) this.dom.perfModeSelect.value = this.perfConfig.mode;
      this.renderCustomizer();
      this.rebuildPlanOnly();
    });

    // Editor Tala Kaala Blank Template & Quick-Fill Beat Grid
    this.dom.editorTalaSelect.addEventListener('change', (e) => {
      this.state.tala = e.target.value;
      this.audio.talaId = e.target.value;
      this.dom.talaSelect.value = e.target.value;
      this.renderPerformHeader();
      this.renderTalaVisualizer(-1);
      this.renderQuickBeatGrid();
    });
    this.dom.editorKaalaSelect.addEventListener('change', () => this.renderQuickBeatGrid());
    this.dom.addLineToSectionBtn.addEventListener('click', () => {
      const targetSec = this.dom.editorSectionSelect.value || 'Pallavi';
      this.addLineToTargetSection(targetSec);
    });
    this.dom.insertBlankTalaBtn.addEventListener('click', () => {
      const tpl = generateBlankTalaTemplate({
        talaId: this.dom.editorTalaSelect.value,
        kaala: Number(this.dom.editorKaalaSelect.value) || 1,
        avartanams: Number(this.dom.editorAvartanamSelect.value) || 1,
        sectionName: this.dom.editorSectionSelect.value,
      });
      this.insertAtCursor(`\n${tpl}\n`);
    });
    this.dom.toggleBeatGridBtn.addEventListener('click', () => {
      this.dom.quickBeatGridWrap.hidden = !this.dom.quickBeatGridWrap.hidden;
      if (!this.dom.quickBeatGridWrap.hidden) this.renderQuickBeatGrid();
    });
    this.dom.insertBeatGridBtn.addEventListener('click', () => this.insertQuickBeatGridToEditor());
    this.dom.clearBeatGridBtn.addEventListener('click', () => this.renderQuickBeatGrid());
    this.dom.autoAlignSahityaBtn.addEventListener('click', () => {
      this.dom.notationTextarea.value = autoAlignSahityaToSwaraText(this.dom.notationTextarea.value, {
        capsMeansUpperOctave: this.state.capsMeansUpperOctave,
      });
      this.onEditorInput();
    });

    // Editor Inputs
    this.dom.capsOctaveToggle.addEventListener('change', (e) => {
      this.state.capsMeansUpperOctave = e.target.checked;
      this.renderVirtualSwaraKeypad();
      this.reparseAndBuildPlan(false);
    });
    this.dom.editTitleInput.addEventListener('input', (e) => {
      this.state.title = e.target.value;
      this.renderPerformHeader();
    });
    this.dom.editComposerInput.addEventListener('input', (e) => {
      this.state.composer = e.target.value;
    });
    this.dom.editScriptSelect.addEventListener('change', (e) => {
      this.state.editScript = e.target.value;
      this.dom.notationTextarea.dataset.script = this.state.editScript;
      this.renderVirtualSwaraKeypad();
      this.renderNotationSheet(this.dom.editorLivePreview, this.state.editScript, false);
    });
    this.dom.notationTextarea.addEventListener('input', () => this.onEditorInput());

    document.querySelectorAll('[data-insert-section]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const label = btn.dataset.insertSection;
        if (label === 'SwaraSahityaPair') {
          this.insertAtCursor('\nSwara:   s r g m | p d | n S ||\nSahitya: - - - - | - - | - - ||\n');
        } else {
          this.addLineToTargetSection(label);
        }
      });
    });

    this.dom.shiftLowerBtn.addEventListener('click', () => this.shiftSelectionOctave(-1));
    this.dom.shiftMiddleBtn.addEventListener('click', () => this.shiftSelectionOctave(0));
    this.dom.shiftUpperBtn.addEventListener('click', () => this.shiftSelectionOctave(1));

    this.dom.convertScriptBtn.addEventListener('click', () => {
      const target = this.dom.convertTargetScript.value;
      const converted = transliterateCompositionText(this.dom.notationTextarea.value, target, {
        capsMeansUpperOctave: this.state.capsMeansUpperOctave,
      });
      this.dom.notationTextarea.value = converted;
      this.state.editScript = target;
      this.state.displayScript = target;
      this.dom.editScriptSelect.value = target;
      this.dom.displayScriptSelect.value = target;
      this.dom.notationTextarea.dataset.script = target;
      this.renderVirtualSwaraKeypad();
      this.onEditorInput();
    });

    this.dom.applyToPlayerBtn.addEventListener('click', () => {
      this.onEditorInput();
      this.switchTab('perform');
    });

    // Audio Transport & Settings
    this.dom.playPauseBtn.addEventListener('click', () => {
      if (this.audio.isPlaying) this.audio.pause();
      else this.audio.play();
    });
    this.dom.stopBtn.addEventListener('click', () => {
      this.audio.stop();
      this.clearHighlights();
    });
    this.dom.tanpuraBtn.addEventListener('click', () => {
      const active = this.audio.toggleTanpura();
      this.dom.tanpuraBtn.classList.toggle('active', active);
      this.dom.tanpuraBtn.setAttribute('aria-pressed', String(active));
      this.dom.tanpuraBtn.textContent = active ? '🪕 Tanpura: On' : '🪕 Tanpura: Off';
    });

    this.dom.ragaSelect.addEventListener('change', (e) => {
      this.state.raga = e.target.value;
      this.audio.ragaId = e.target.value;
      this.renderPerformHeader();
    });
    this.dom.talaSelect.addEventListener('change', (e) => {
      this.state.tala = e.target.value;
      this.audio.talaId = e.target.value;
      this.dom.editorTalaSelect.value = e.target.value;
      this.renderPerformHeader();
      this.renderTalaVisualizer(-1);
      this.renderQuickBeatGrid();
    });
    if (this.dom.playKaalaSelect) {
      this.dom.playKaalaSelect.addEventListener('change', (e) => {
        this.audio.playKaala = Number(e.target.value) || 1;
      });
    }
    this.dom.kattaiSelect.addEventListener('change', (e) => {
      this.audio.kattai = e.target.value;
    });
    this.dom.instrumentSelect.addEventListener('change', (e) => {
      this.audio.instrument = e.target.value;
    });
    this.dom.tempoSlider.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      this.state.tempo = val;
      this.audio.tempo = val;
      this.dom.tempoValue.textContent = val;
    });
    this.dom.metronomeToggle.addEventListener('change', (e) => {
      this.audio.metronomeEnabled = e.target.checked;
    });

    // Audio engine live callbacks
    this.audio.onStateChange = ({ isPlaying, isPaused }) => {
      if (isPlaying) {
        this.dom.playPauseBtn.textContent = '⏸ Pause';
        this.dom.playPauseBtn.classList.add('playing');
        this.dom.playStatusBadge.textContent = 'PLAYING';
        this.dom.playStatusBadge.classList.add('playing');
      } else if (isPaused) {
        this.dom.playPauseBtn.textContent = '▶ Resume';
        this.dom.playPauseBtn.classList.remove('playing');
        this.dom.playStatusBadge.textContent = 'PAUSED';
        this.dom.playStatusBadge.classList.remove('playing');
      } else {
        this.dom.playPauseBtn.textContent = '▶ Play';
        this.dom.playPauseBtn.classList.remove('playing');
        this.dom.playStatusBadge.textContent = 'READY';
        this.dom.playStatusBadge.classList.remove('playing');
      }
    };

    this.audio.onStepChange = (step) => {
      this.activeStepIdx = step.stepIndex;
      const spd =
        step.speedMultiplier === 0.5
          ? ' · 0.5x Vilamba'
          : step.speedMultiplier > 1
            ? ` · ${step.speedMultiplier}x Speed`
            : '';
      const role = step.roleLabel ? ` (${step.roleLabel})` : '';
      this.dom.currentStepLabel.textContent = `Step ${step.stepIndex + 1}/${this.plan.length}: ${step.sectionTitle} [${step.repeatNumber}/${step.totalRepeats}]${spd}${role}`;

      this.dom.performanceQueueList.querySelectorAll('li').forEach((li) => {
        li.classList.toggle('active-step', Number(li.dataset.stepIndex) === step.stepIndex);
      });
      this.dom.notationSheet.querySelectorAll('.notation-section').forEach((secEl) => {
        secEl.classList.toggle('active-section', secEl.dataset.sectionId === step.sectionId);
      });
    };

    this.audio.onEvent = ({ event }) => {
      if (event.type !== 'sustain') {
        this.dom.notationSheet.querySelectorAll('.note-cell.active-note, .note-cell.sustaining-origin').forEach((el) => {
          el.classList.remove('active-note', 'sustaining-origin');
        });
      } else {
        this.dom.notationSheet.querySelectorAll('.note-cell.active-note').forEach((el) => {
          el.classList.remove('active-note');
          if (!el.classList.contains('sustaining')) {
            el.classList.add('sustaining-origin');
          }
        });
      }
      const loc = `${event.sectionId}:${event.lineIndex}:${event.tokenIndex}`;
      const cell = this.dom.notationSheet.querySelector(`.note-cell[data-loc="${CSS.escape(loc)}"]`);
      if (cell) {
        cell.classList.add('active-note');
        if (event.type === 'sustain') cell.classList.add('sustaining');
      }
    };

    this.audio.onBeat = ({ beatIndex }) => {
      this.renderTalaVisualizer(beatIndex);
    };

    this.audio.onComplete = () => {
      this.clearHighlights();
      this.dom.currentStepLabel.textContent = 'Performance completed.';
    };
  }

  clearHighlights() {
    this.activeStepIdx = -1;
    this.dom.notationSheet.querySelectorAll('.active-note, .sustaining, .sustaining-origin').forEach((el) => {
      el.classList.remove('active-note', 'sustaining', 'sustaining-origin');
    });
    this.dom.notationSheet.querySelectorAll('.active-section').forEach((el) => el.classList.remove('active-section'));
    this.dom.performanceQueueList.querySelectorAll('.active-step').forEach((el) => el.classList.remove('active-step'));
    this.renderTalaVisualizer(-1);
  }

  switchTab(tabId) {
    this.dom.tabBtns.forEach((b) => {
      const active = b.dataset.tab === tabId;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    this.dom.tabPanels.forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${tabId}`);
    });
  }

  escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  registerServiceWorker() {
    if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
        reg.update().catch(() => {});
      }).catch(() => {});
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.sangeetaApp = new SangeetaApp();
});
