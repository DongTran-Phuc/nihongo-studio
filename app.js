(() => {
  const STORAGE_KEY = "nihongo_studio_progress_v1";
  const RAD_STORAGE_KEY = "nihongo_studio_radicals_progress_v1";
  const VOCAB_STORAGE_KEY = "nihongo_studio_vocab_progress_v1";
  const GRAMMAR_STORAGE_KEY = "nihongo_studio_grammar_progress_v1";
  const EX_STORAGE_KEY = "nihongo_studio_exercise_scores_v1";
  const weeks = (window.KANJI_WEEKS || []).slice().sort((a, b) => a.week - b.week);
  const exercises = window.KANJI_EXERCISES || {};
  const radicals = (window.KANJI_RADICALS || []).slice().sort((a, b) => a.num - b.num);
  const vocabUnits = (window.VOCAB_UNITS || []).slice().sort((a, b) => a.unit - b.unit);
  const grammarUnits = (window.GRAMMAR_UNITS || []).slice().sort((a, b) => a.unit - b.unit);
  const renderRadicalSvg = window.RADICAL_ART || (() => "");
  const VOCAB_CHUNK_SIZE = 30;
  const LEVEL_DATA = {
    N3: { kanjiWeeks: weeks, kanjiExercises: exercises, vocabUnits, grammarUnits },
    N4: {
      kanjiWeeks: window.KANJI_WEEKS_N4 || [],
      kanjiExercises: window.KANJI_EXERCISES_N4 || {},
      vocabUnits: window.VOCAB_UNITS_N4 || [],
      grammarUnits: window.GRAMMAR_UNITS_N4 || []
    },
    N5: {
      kanjiWeeks: window.KANJI_WEEKS_N5 || [],
      kanjiExercises: window.KANJI_EXERCISES_N5 || {},
      vocabUnits: window.VOCAB_UNITS_N5 || [],
      grammarUnits: window.GRAMMAR_UNITS_N5 || []
    }
  };
  const MODULE_LABELS = {
    kanji: "Chữ Hán",
    radicals: "214 Bộ thủ",
    vocab: "Từ vựng",
    grammar: "Ngữ pháp"
  };

  const STROKE_GROUPS = [
    { key: "all", label: "Tất cả", match: () => true },
    { key: "1-2", label: "1–2 nét", match: (r) => r.strokes <= 2 },
    { key: "3", label: "3 nét", match: (r) => r.strokes === 3 },
    { key: "4", label: "4 nét", match: (r) => r.strokes === 4 },
    { key: "5", label: "5 nét", match: (r) => r.strokes === 5 },
    { key: "6", label: "6 nét", match: (r) => r.strokes === 6 },
    { key: "7-8", label: "7–8 nét", match: (r) => r.strokes >= 7 && r.strokes <= 8 },
    { key: "9+", label: "9–17 nét", match: (r) => r.strokes >= 9 }
  ];

  const state = {
    level: "N3",
    module: "kanji",
    weekNum: weeks[0]?.week || 1,
    dayNum: weeks[0]?.days[0]?.day || 1,
    filter: "all",
    view: "flashcard",
    deck: [],
    currentIndex: 0,
    isFlipped: false,
    showBreakdown: false,
    progress: loadJson(STORAGE_KEY),

    ex: {
      answers: {},
      submitted: false,
      scores: loadJson(EX_STORAGE_KEY),
      selectedDay: null
    },

    rad: {
      strokeGroup: "all",
      filter: "all",
      view: "flashcard",
      deck: [],
      currentIndex: 0,
      isFlipped: false,
      showBreakdown: false,
      progress: loadJson(RAD_STORAGE_KEY)
    },

    vocab: {
      unitNum: vocabUnits[0]?.unit || 1,
      chunkIdx: "all",
      filter: "all",
      view: "flashcard",
      deck: [],
      currentIndex: 0,
      isFlipped: false,
      showBreakdown: false,
      progress: loadJson(VOCAB_STORAGE_KEY)
    },

    grammar: {
      unitNum: grammarUnits[0]?.unit || 1,
      filter: "all",
      view: "flashcard",
      deck: [],
      currentIndex: 0,
      isFlipped: false,
      showBreakdown: false,
      progress: loadJson(GRAMMAR_STORAGE_KEY)
    }
  };

  // DOM References
  const el = {
    levelBtns: document.querySelectorAll("[data-level]"),
    brandLevelBadge: document.getElementById("brand-level-badge"),
    levelComingSoon: document.getElementById("level-coming-soon"),
    levelSoonBadge: document.getElementById("level-soon-badge"),
    levelSoonTitle: document.getElementById("level-soon-title"),
    levelSoonDesc: document.getElementById("level-soon-desc"),
    switchToN3Btn: document.getElementById("switch-to-n3-btn"),
    switchToRadicalsBtn: document.getElementById("switch-to-radicals-btn"),
    moduleTabs: document.querySelectorAll(".module-tab"),
    modulePanels: {
      kanji: document.getElementById("module-kanji"),
      radicals: document.getElementById("module-radicals"),
      vocab: document.getElementById("module-vocab"),
      grammar: document.getElementById("module-grammar")
    },
    totalKanjiBadge: document.getElementById("total-kanji-badge"),
    totalRadicalsBadge: document.getElementById("total-radicals-badge"),
    totalVocabBadge: document.getElementById("total-vocab-badge"),
    totalGrammarBadge: document.getElementById("total-grammar-badge"),
    mobileKanjiBadge: document.getElementById("mobile-kanji-badge"),
    mobileRadicalsBadge: document.getElementById("mobile-radicals-badge"),
    mobileVocabBadge: document.getElementById("mobile-vocab-badge"),
    mobileGrammarBadge: document.getElementById("mobile-grammar-badge"),
    mobileMenuBtn: document.getElementById("mobile-menu-btn"),
    mobileNavDrawer: document.getElementById("mobile-nav-drawer"),
    globalProgressText: document.getElementById("global-progress-text"),
    weekPills: document.getElementById("week-pills"),
    dayPills: document.getElementById("day-pills"),
    weekSubtitle: document.getElementById("week-subtitle"),
    kanjiToolbarLeft: document.getElementById("kanji-toolbar-left"),
    filterBtns: document.querySelectorAll("[data-filter]"),
    filterAllCount: document.getElementById("filter-all-count"),
    filterForgotCount: document.getElementById("filter-forgot-count"),
    viewBtns: document.querySelectorAll("[data-view]"),
    shuffleBtn: document.getElementById("shuffle-btn"),
    emptyState: document.getElementById("empty-state"),
    resetFilterBtn: document.getElementById("reset-filter-btn"),
    flashcardView: document.getElementById("flashcard-view"),
    listView: document.getElementById("list-view"),
    exerciseView: document.getElementById("exercise-view"),
    lessonExerciseCta: document.getElementById("lesson-exercise-cta"),
    openLessonExBtn: document.getElementById("open-lesson-ex-btn"),
    kanjiGrid: document.getElementById("kanji-grid"),

    deckContextLabel: document.getElementById("deck-context-label"),
    deckCounter: document.getElementById("deck-counter"),
    deckProgressFill: document.getElementById("deck-progress-fill"),

    cardPerspective: document.getElementById("card-perspective"),
    flashcard: document.getElementById("flashcard"),
    frontLocation: document.getElementById("front-location"),
    frontStatus: document.getElementById("front-status"),
    frontKanji: document.getElementById("front-kanji"),
    backKanjiSmall: document.getElementById("back-kanji-small"),
    backLocation: document.getElementById("back-location"),
    flipBackBtn: document.getElementById("flip-back-btn"),
    backHanviet: document.getElementById("back-hanviet"),
    backReading: document.getElementById("back-reading"),
    backMeaning: document.getElementById("back-meaning"),
    backWordsList: document.getElementById("back-words-list"),

    breakdownCard: document.getElementById("breakdown-card"),
    bdKanji: document.getElementById("bd-kanji"),
    bdHanviet: document.getElementById("bd-hanviet"),
    bdReading: document.getElementById("bd-reading"),
    bdMeaning: document.getElementById("bd-meaning"),
    bdParts: document.getElementById("bd-parts"),
    bdOrigin: document.getElementById("bd-origin"),
    bdMnemonic: document.getElementById("bd-mnemonic"),
    bdWords: document.getElementById("bd-words"),
    bdBackToCardBtn: document.getElementById("bd-back-to-card-btn"),
    bdKeepForgotBtn: document.getElementById("bd-keep-forgot-btn"),
    bdMarkKnownBtn: document.getElementById("bd-mark-known-btn"),

    cardControls: document.getElementById("card-controls"),
    forgotBtn: document.getElementById("forgot-btn"),
    knownBtn: document.getElementById("known-btn"),
    prevBtn: document.getElementById("prev-btn"),
    flipBtn: document.getElementById("flip-btn"),
    nextBtn: document.getElementById("next-btn"),

    // Radicals DOM
    radStrokePills: document.getElementById("rad-stroke-pills"),
    radFilterBtns: document.querySelectorAll("[data-rad-filter]"),
    radFilterAllCount: document.getElementById("rad-filter-all-count"),
    radFilterForgotCount: document.getElementById("rad-filter-forgot-count"),
    radViewBtns: document.querySelectorAll("[data-rad-view]"),
    radShuffleBtn: document.getElementById("rad-shuffle-btn"),
    radEmptyState: document.getElementById("rad-empty-state"),
    radResetFilterBtn: document.getElementById("rad-reset-filter-btn"),
    radFlashcardView: document.getElementById("rad-flashcard-view"),
    radListView: document.getElementById("rad-list-view"),
    radGrid: document.getElementById("rad-grid"),

    radDeckContextLabel: document.getElementById("rad-deck-context-label"),
    radDeckCounter: document.getElementById("rad-deck-counter"),
    radDeckProgressFill: document.getElementById("rad-deck-progress-fill"),

    radCardPerspective: document.getElementById("rad-card-perspective"),
    radFlashcard: document.getElementById("rad-flashcard"),
    radFrontLocation: document.getElementById("rad-front-location"),
    radFrontStatus: document.getElementById("rad-front-status"),
    radFrontChar: document.getElementById("rad-front-char"),
    radFrontVariants: document.getElementById("rad-front-variants"),
    radBackCharSmall: document.getElementById("rad-back-char-small"),
    radBackLocation: document.getElementById("rad-back-location"),
    radFlipBackBtn: document.getElementById("rad-flip-back-btn"),
    radBackHanviet: document.getElementById("rad-back-hanviet"),
    radBackVariants: document.getElementById("rad-back-variants"),
    radBackMeaning: document.getElementById("rad-back-meaning"),
    radBackSvg: document.getElementById("rad-back-svg"),
    radBackExamples: document.getElementById("rad-back-examples"),

    radBreakdownCard: document.getElementById("rad-breakdown-card"),
    radBdChar: document.getElementById("rad-bd-char"),
    radBdHanviet: document.getElementById("rad-bd-hanviet"),
    radBdMeta: document.getElementById("rad-bd-meta"),
    radBdMeaning: document.getElementById("rad-bd-meaning"),
    radBdSvg: document.getElementById("rad-bd-svg"),
    radBdModern: document.getElementById("rad-bd-modern"),
    radBdVariantsLabel: document.getElementById("rad-bd-variants-label"),
    radBdOrigin: document.getElementById("rad-bd-origin"),
    radBdMnemonic: document.getElementById("rad-bd-mnemonic"),
    radBdExamples: document.getElementById("rad-bd-examples"),
    radBdBackBtn: document.getElementById("rad-bd-back-btn"),
    radBdKeepForgotBtn: document.getElementById("rad-bd-keep-forgot-btn"),
    radBdMarkKnownBtn: document.getElementById("rad-bd-mark-known-btn"),

    radCardControls: document.getElementById("rad-card-controls"),
    radForgotBtn: document.getElementById("rad-forgot-btn"),
    radKnownBtn: document.getElementById("rad-known-btn"),
    radPrevBtn: document.getElementById("rad-prev-btn"),
    radFlipBtn: document.getElementById("rad-flip-btn"),
    radNextBtn: document.getElementById("rad-next-btn"),

    openSearchBtn: document.getElementById("open-search-btn"),
    searchModal: document.getElementById("search-modal"),
    closeSearchBtn: document.getElementById("close-search-btn"),
    searchInput: document.getElementById("search-input"),
    searchResults: document.getElementById("search-results"),

    // Vocabulary DOM
    vocabUnitPills: document.getElementById("vocab-unit-pills"),
    vocabUnitSubtitle: document.getElementById("vocab-unit-subtitle"),
    vocabChunkPills: document.getElementById("vocab-chunk-pills"),
    vocabFilterBtns: document.querySelectorAll("[data-vocab-filter]"),
    vocabFilterAllCount: document.getElementById("vocab-filter-all-count"),
    vocabFilterForgotCount: document.getElementById("vocab-filter-forgot-count"),
    vocabViewBtns: document.querySelectorAll("[data-vocab-view]"),
    vocabShuffleBtn: document.getElementById("vocab-shuffle-btn"),
    vocabEmptyState: document.getElementById("vocab-empty-state"),
    vocabResetFilterBtn: document.getElementById("vocab-reset-filter-btn"),
    vocabFlashcardView: document.getElementById("vocab-flashcard-view"),
    vocabListView: document.getElementById("vocab-list-view"),
    vocabGrid: document.getElementById("vocab-grid"),

    vocabDeckContextLabel: document.getElementById("vocab-deck-context-label"),
    vocabDeckCounter: document.getElementById("vocab-deck-counter"),
    vocabDeckProgressFill: document.getElementById("vocab-deck-progress-fill"),

    vocabCardPerspective: document.getElementById("vocab-card-perspective"),
    vocabFlashcard: document.getElementById("vocab-flashcard"),
    vocabFrontLocation: document.getElementById("vocab-front-location"),
    vocabFrontStatus: document.getElementById("vocab-front-status"),
    vocabFrontWord: document.getElementById("vocab-front-word"),
    vocabFrontType: document.getElementById("vocab-front-type"),
    vocabBackWordSmall: document.getElementById("vocab-back-word-small"),
    vocabBackLocation: document.getElementById("vocab-back-location"),
    vocabFlipBackBtn: document.getElementById("vocab-flip-back-btn"),
    vocabBackReading: document.getElementById("vocab-back-reading"),
    vocabBackHanviet: document.getElementById("vocab-back-hanviet"),
    vocabBackType: document.getElementById("vocab-back-type"),
    vocabBackMeaning: document.getElementById("vocab-back-meaning"),
    vocabBackExample: document.getElementById("vocab-back-example"),
    vocabBackExampleVi: document.getElementById("vocab-back-example-vi"),
    vocabBackNotesWrap: document.getElementById("vocab-back-notes-wrap"),
    vocabBackNotes: document.getElementById("vocab-back-notes"),

    vocabBreakdownCard: document.getElementById("vocab-breakdown-card"),
    vocabBdWord: document.getElementById("vocab-bd-word"),
    vocabBdReading: document.getElementById("vocab-bd-reading"),
    vocabBdHanviet: document.getElementById("vocab-bd-hanviet"),
    vocabBdMeaning: document.getElementById("vocab-bd-meaning"),
    vocabBdExample: document.getElementById("vocab-bd-example"),
    vocabBdExampleVi: document.getElementById("vocab-bd-example-vi"),
    vocabBdNotes: document.getElementById("vocab-bd-notes"),
    vocabBdBackBtn: document.getElementById("vocab-bd-back-btn"),
    vocabBdKeepForgotBtn: document.getElementById("vocab-bd-keep-forgot-btn"),
    vocabBdMarkKnownBtn: document.getElementById("vocab-bd-mark-known-btn"),

    vocabCardControls: document.getElementById("vocab-card-controls"),
    vocabForgotBtn: document.getElementById("vocab-forgot-btn"),
    vocabKnownBtn: document.getElementById("vocab-known-btn"),
    vocabPrevBtn: document.getElementById("vocab-prev-btn"),
    vocabFlipBtn: document.getElementById("vocab-flip-btn"),
    vocabNextBtn: document.getElementById("vocab-next-btn"),

    // Grammar DOM
    grammarUnitPills: document.getElementById("grammar-unit-pills"),
    grammarUnitSubtitle: document.getElementById("grammar-unit-subtitle"),
    grammarFilterBtns: document.querySelectorAll("[data-grammar-filter]"),
    grammarFilterAllCount: document.getElementById("grammar-filter-all-count"),
    grammarFilterForgotCount: document.getElementById("grammar-filter-forgot-count"),
    grammarViewBtns: document.querySelectorAll("[data-grammar-view]"),
    grammarShuffleBtn: document.getElementById("grammar-shuffle-btn"),
    grammarEmptyState: document.getElementById("grammar-empty-state"),
    grammarResetFilterBtn: document.getElementById("grammar-reset-filter-btn"),
    grammarFlashcardView: document.getElementById("grammar-flashcard-view"),
    grammarListView: document.getElementById("grammar-list-view"),
    grammarGrid: document.getElementById("grammar-grid"),

    grammarDeckContextLabel: document.getElementById("grammar-deck-context-label"),
    grammarDeckCounter: document.getElementById("grammar-deck-counter"),
    grammarDeckProgressFill: document.getElementById("grammar-deck-progress-fill"),

    grammarCardPerspective: document.getElementById("grammar-card-perspective"),
    grammarFlashcard: document.getElementById("grammar-flashcard"),
    grammarFrontLocation: document.getElementById("grammar-front-location"),
    grammarFrontStatus: document.getElementById("grammar-front-status"),
    grammarFrontPattern: document.getElementById("grammar-front-pattern"),
    grammarFrontMeaningJp: document.getElementById("grammar-front-meaning-jp"),
    grammarBackPatternSmall: document.getElementById("grammar-back-pattern-small"),
    grammarBackLocation: document.getElementById("grammar-back-location"),
    grammarFlipBackBtn: document.getElementById("grammar-flip-back-btn"),
    grammarBackFormation: document.getElementById("grammar-back-formation"),
    grammarBackMeaning: document.getElementById("grammar-back-meaning"),
    grammarBackExamples: document.getElementById("grammar-back-examples"),

    grammarBreakdownCard: document.getElementById("grammar-breakdown-card"),
    grammarBdPattern: document.getElementById("grammar-bd-pattern"),
    grammarBdFormation: document.getElementById("grammar-bd-formation"),
    grammarBdMeaning: document.getElementById("grammar-bd-meaning"),
    grammarBdFormationDetail: document.getElementById("grammar-bd-formation-detail"),
    grammarBdMeaningJp: document.getElementById("grammar-bd-meaning-jp"),
    grammarBdExamples: document.getElementById("grammar-bd-examples"),
    grammarBdNotes: document.getElementById("grammar-bd-notes"),
    grammarBdBackBtn: document.getElementById("grammar-bd-back-btn"),
    grammarBdKeepForgotBtn: document.getElementById("grammar-bd-keep-forgot-btn"),
    grammarBdMarkKnownBtn: document.getElementById("grammar-bd-mark-known-btn"),

    grammarCardControls: document.getElementById("grammar-card-controls"),
    grammarForgotBtn: document.getElementById("grammar-forgot-btn"),
    grammarKnownBtn: document.getElementById("grammar-known-btn"),
    grammarPrevBtn: document.getElementById("grammar-prev-btn"),
    grammarFlipBtn: document.getElementById("grammar-flip-btn"),
    grammarNextBtn: document.getElementById("grammar-next-btn")
  };

  function loadJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveJson(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }

  function getAllItems() {
    const items = [];
    weeks.forEach((w) => {
      w.days.forEach((d) => {
        d.kanji.forEach((k) => {
          items.push({ ...k, week: w.week, day: d.day, dayTitle: d.title });
        });
      });
    });
    return items;
  }

  function getWeekObj(weekNum) {
    return weeks.find((w) => w.week === weekNum) || weeks[0];
  }

  function getScopedItems() {
    const w = getWeekObj(state.weekNum);
    if (!w) return [];
    if (state.dayNum === "all") {
      return w.days.flatMap((d) =>
        d.kanji.map((k) => ({ ...k, week: w.week, day: d.day, dayTitle: d.title }))
      );
    }
    const d = w.days.find((x) => x.day === state.dayNum) || w.days[0];
    return d.kanji.map((k) => ({ ...k, week: w.week, day: d.day, dayTitle: d.title }));
  }

  function updateFilterCounts() {
    const scoped = getScopedItems();
    const forgotItems = scoped.filter((k) => state.progress[k.id] === "forgot");
    el.filterAllCount.textContent = scoped.length;
    el.filterForgotCount.textContent = forgotItems.length;
    return { scoped, forgotItems };
  }

  function rebuildDeck(preserveCurrentId = false) {
    const currentId = preserveCurrentId ? state.deck[state.currentIndex]?.id : null;
    const { scoped, forgotItems } = updateFilterCounts();
    state.deck = state.filter === "forgot" ? forgotItems : scoped;
    if (currentId) {
      const idx = state.deck.findIndex((k) => k.id === currentId);
      state.currentIndex = idx >= 0 ? idx : 0;
    } else {
      state.currentIndex = 0;
    }
    state.isFlipped = false;
    state.showBreakdown = false;
  }

  function hasLevelModuleData(level, moduleName) {
    if (moduleName === "radicals") return true;
    const bundle = LEVEL_DATA[level];
    if (!bundle) return false;
    if (moduleName === "kanji") return bundle.kanjiWeeks.length > 0;
    if (moduleName === "vocab") return bundle.vocabUnits.length > 0;
    if (moduleName === "grammar") return bundle.grammarUnits.length > 0;
    return false;
  }

  function setTabBadge(node, count) {
    if (!node) return;
    if (count > 0) {
      node.className = "tab-count";
      node.textContent = count;
    } else {
      node.className = "tab-soon";
      node.textContent = "Sắp tới";
    }
  }

  function syncLevelPanelVisibility() {
    const hasData = hasLevelModuleData(state.level, state.module);
    if (el.levelComingSoon) {
      el.levelComingSoon.classList.toggle("is-hidden", hasData);
    }
    Object.entries(el.modulePanels).forEach(([key, panel]) => {
      if (!panel) return;
      panel.classList.toggle("is-active", key === state.module && hasData);
    });
    if (!hasData && el.levelSoonBadge && el.levelSoonTitle && el.levelSoonDesc) {
      const modName = MODULE_LABELS[state.module] || "Bài học";
      el.levelSoonBadge.textContent = `JLPT ${state.level}`;
      el.levelSoonTitle.textContent = `${modName} · Trình độ ${state.level}`;
      el.levelSoonDesc.textContent = `Dữ liệu ${modName} trình độ ${state.level} đang chờ bạn gửi tài liệu. Hệ thống sẽ tự động kích hoạt chế độ lật thẻ, tìm kiếm và lưu tiến độ riêng cho ${state.level} ngay khi có dữ liệu.`;
    }
  }

  function renderGlobalProgress() {
    const bundle = LEVEL_DATA[state.level] || LEVEL_DATA.N3;
    const kanjiCount = bundle.kanjiWeeks.reduce(
      (sum, w) => sum + w.days.reduce((ds, d) => ds + d.kanji.length, 0),
      0
    );
    const vocabCount = bundle.vocabUnits.reduce((sum, u) => sum + u.items.length, 0);
    const grammarCount = bundle.grammarUnits.reduce((sum, u) => sum + u.items.length, 0);

    setTabBadge(el.totalKanjiBadge, kanjiCount);
    setTabBadge(el.mobileKanjiBadge, kanjiCount);
    setTabBadge(el.totalRadicalsBadge, radicals.length);
    setTabBadge(el.mobileRadicalsBadge, radicals.length);
    setTabBadge(el.totalVocabBadge, vocabCount);
    setTabBadge(el.mobileVocabBadge, vocabCount);
    setTabBadge(el.totalGrammarBadge, grammarCount);
    setTabBadge(el.mobileGrammarBadge, grammarCount);

    if (state.module === "radicals") {
      const knownRads = radicals.filter((r) => state.rad.progress[r.num] === "known").length;
      el.globalProgressText.textContent = `${knownRads} / ${radicals.length}`;
    } else if (!hasLevelModuleData(state.level, state.module)) {
      el.globalProgressText.textContent = `${state.level} · Sắp tới`;
    } else if (state.module === "vocab") {
      const allVocab = getAllVocabItems();
      const knownVocab = allVocab.filter((v) => state.vocab.progress[v.id] === "known").length;
      el.globalProgressText.textContent = `${knownVocab} / ${allVocab.length}`;
    } else if (state.module === "grammar") {
      const allGrammar = getAllGrammarItems();
      const knownGrammar = allGrammar.filter((g) => state.grammar.progress[g.id] === "known").length;
      el.globalProgressText.textContent = `${knownGrammar} / ${allGrammar.length}`;
    } else {
      const allKanji = getAllItems();
      const knownKanji = allKanji.filter((k) => state.progress[k.id] === "known").length;
      el.globalProgressText.textContent = `${knownKanji} / ${allKanji.length}`;
    }
  }

  function renderWeeksAndDays() {
    el.weekPills.innerHTML = "";
    weeks.forEach((w) => {
      const total = w.days.reduce((sum, d) => sum + d.kanji.length, 0);
      const known = w.days.reduce(
        (sum, d) => sum + d.kanji.filter((k) => state.progress[k.id] === "known").length,
        0
      );
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pill-btn ${w.week === state.weekNum ? "is-active" : ""}`;
      btn.innerHTML = `<span>${w.title}</span><span class="pill-sub">${known}/${total}</span>`;
      btn.addEventListener("click", () => {
        state.weekNum = w.week;
        state.dayNum = w.days[0].day;
        resetExerciseAttempt();
        rebuildDeck();
        renderAll();
      });
      el.weekPills.appendChild(btn);
    });

    const currentWeek = getWeekObj(state.weekNum);
    el.weekSubtitle.textContent = currentWeek ? currentWeek.subtitle : "Chọn ngày";
    el.dayPills.innerHTML = "";
    if (!currentWeek) return;

    const weekTotal = currentWeek.days.reduce((s, d) => s + d.kanji.length, 0);
    const weekKnown = currentWeek.days.reduce(
      (s, d) => s + d.kanji.filter((k) => state.progress[k.id] === "known").length,
      0
    );

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = `pill-btn ${state.dayNum === "all" ? "is-active" : ""}`;
    allBtn.innerHTML = `<span>Cả tuần</span><span class="pill-sub">${weekKnown}/${weekTotal}</span>`;
    allBtn.addEventListener("click", () => {
      state.dayNum = "all";
      resetExerciseAttempt(7);
      rebuildDeck();
      renderAll();
    });
    el.dayPills.appendChild(allBtn);

    currentWeek.days.forEach((d) => {
      const known = d.kanji.filter((k) => state.progress[k.id] === "known").length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pill-btn ${state.dayNum === d.day ? "is-active" : ""}`;
      btn.innerHTML = `<span>${d.title}</span><span class="pill-sub">${known}/${d.kanji.length}</span>`;
      btn.addEventListener("click", () => {
        state.dayNum = d.day;
        resetExerciseAttempt();
        rebuildDeck();
        renderAll();
      });
      el.dayPills.appendChild(btn);
    });
  }

  function resetExerciseAttempt(selectedDay = null) {
    state.ex.answers = {};
    state.ex.submitted = false;
    state.ex.selectedDay = selectedDay;
  }

  function getActiveExerciseDay() {
    if (state.dayNum !== "all") return state.dayNum;
    return state.ex.selectedDay || 7;
  }

  function updateLessonCta() {
    if (!el.lessonExerciseCta || !el.openLessonExBtn) return;
    const exDay = getActiveExerciseDay();
    const weekEx = exercises[state.weekNum] || {};
    const lessonEx = weekEx[exDay];
    if (!lessonEx) {
      el.lessonExerciseCta.classList.add("is-hidden");
      return;
    }
    const qTotal = lessonEx.sections.reduce((sum, s) => sum + s.questions.length, 0);
    el.lessonExerciseCta.classList.toggle("is-hidden", state.showBreakdown);
    el.openLessonExBtn.textContent =
      state.dayNum === "all"
        ? `Làm đề Thực chiến Tuần ${state.weekNum} (${qTotal} câu) →`
        : `Làm bài tập Tuần ${state.weekNum} · Ngày ${exDay} (${qTotal} câu) →`;
  }

  function renderStage() {
    if (el.kanjiToolbarLeft) {
      el.kanjiToolbarLeft.classList.toggle("is-hidden", state.view === "exercise");
    }

    if (state.view === "exercise") {
      el.emptyState.classList.add("is-hidden");
      el.flashcardView.classList.add("is-hidden");
      el.listView.classList.add("is-hidden");
      if (el.exerciseView) {
        el.exerciseView.classList.remove("is-hidden");
        renderExerciseView();
      }
      return;
    }

    if (el.exerciseView) {
      el.exerciseView.classList.add("is-hidden");
    }

    const hasCards = state.deck.length > 0;
    el.emptyState.classList.toggle("is-hidden", hasCards);

    if (!hasCards) {
      el.flashcardView.classList.add("is-hidden");
      el.listView.classList.add("is-hidden");
      return;
    }

    el.flashcardView.classList.toggle("is-hidden", state.view !== "flashcard");
    el.listView.classList.toggle("is-hidden", state.view !== "list");

    if (state.view === "list") {
      renderListView();
      return;
    }

    updateLessonCta();

    const item = state.deck[state.currentIndex];
    const total = state.deck.length;
    const loc = `Tuần ${item.week} · ${item.dayTitle}`;

    el.deckContextLabel.textContent =
      state.dayNum === "all" ? `Tuần ${state.weekNum} · Cả tuần` : loc;
    el.deckCounter.textContent = `${state.currentIndex + 1} / ${total}`;
    el.deckProgressFill.style.width = `${((state.currentIndex + 1) / total) * 100}%`;

    el.cardPerspective.classList.toggle("is-hidden", state.showBreakdown);
    el.cardControls.classList.toggle("is-hidden", state.showBreakdown);
    el.breakdownCard.classList.toggle("is-hidden", !state.showBreakdown);

    el.frontLocation.textContent = loc;
    el.frontKanji.textContent = item.kanji;
    applyStatusBadge(el.frontStatus, state.progress[item.id]);

    el.backKanjiSmall.textContent = item.kanji;
    el.backLocation.textContent = loc;
    el.backHanviet.textContent = item.hanViet;
    el.backReading.textContent = item.reading;
    el.backMeaning.textContent = item.meaning;
    el.backWordsList.innerHTML = "";
    item.words.forEach((w) => {
      const row = document.createElement("div");
      row.className = "word-row";
      row.innerHTML = `
        <span class="word-jp">${escapeHtml(w.word)}</span>
        <span class="word-hv">${escapeHtml(w.hanViet)}</span>
        <span class="word-read">${escapeHtml(w.reading)}</span>
        <span class="word-mean">${escapeHtml(w.meaning)}</span>
      `;
      el.backWordsList.appendChild(row);
    });

    el.flashcard.classList.toggle("is-flipped", state.isFlipped);

    if (state.showBreakdown) {
      el.bdKanji.textContent = item.kanji;
      el.bdHanviet.textContent = item.hanViet;
      el.bdReading.textContent = item.reading;
      el.bdMeaning.textContent = item.meaning;
      el.bdOrigin.textContent = item.origin;
      el.bdMnemonic.textContent = item.mnemonic;

      el.bdParts.innerHTML = "";
      item.breakdown.forEach((part, idx) => {
        if (idx > 0) {
          const plus = document.createElement("span");
          plus.className = "bd-plus";
          plus.textContent = "+";
          el.bdParts.appendChild(plus);
        }
        const chip = document.createElement("div");
        chip.className = "bd-part-chip";
        chip.innerHTML = `
          <span class="bd-part-symbol">${escapeHtml(part.part)}</span>
          <div class="bd-part-info">
            <span class="bd-part-name">${escapeHtml(part.name)}</span>
            <span class="bd-part-meaning">${escapeHtml(part.meaning)}</span>
          </div>
        `;
        el.bdParts.appendChild(chip);
      });

      el.bdWords.innerHTML = "";
      item.words.forEach((w) => {
        const pill = document.createElement("div");
        pill.className = "bd-word-pill";
        pill.innerHTML = `
          <strong>${escapeHtml(w.word)}</strong>
          <span>(${escapeHtml(w.reading)})</span>
          <span>— ${escapeHtml(w.meaning)}</span>
        `;
        el.bdWords.appendChild(pill);
      });
    }

    el.prevBtn.disabled = total <= 1;
    el.nextBtn.disabled = total <= 1;
  }

  function renderListView() {
    el.kanjiGrid.innerHTML = "";
    state.deck.forEach((item, index) => {
      const status = state.progress[item.id];
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = `kanji-tile ${status === "known" ? "is-known" : ""} ${
        status === "forgot" ? "is-forgot" : ""
      }`;
      tile.innerHTML = `
        <div class="tile-top">
          <span class="tile-char">${escapeHtml(item.kanji)}</span>
          <span class="tile-status-dot" title="${
            status === "known" ? "Đã nhớ" : status === "forgot" ? "Chưa nhớ" : "Chưa học"
          }"></span>
        </div>
        <div class="tile-hv">${escapeHtml(item.hanViet)} · ${escapeHtml(item.reading)}</div>
        <div class="tile-meaning">${escapeHtml(item.meaning)}</div>
      `;
      tile.addEventListener("click", () => {
        state.view = "flashcard";
        state.currentIndex = index;
        state.isFlipped = false;
        state.showBreakdown = false;
        updateViewToggleUI();
        renderStage();
      });
      el.kanjiGrid.appendChild(tile);
    });
  }

  function formatExercisePrompt(text) {
    return escapeHtml(text).replace(/【([^】]+)】/g, '<span class="ex-underline">$1</span>');
  }

  function renderExerciseView() {
    if (!el.exerciseView) return;
    const weekEx = exercises[state.weekNum] || {};
    const exDay = getActiveExerciseDay();
    const lessonEx = weekEx[exDay];

    if (!lessonEx) {
      el.exerciseView.innerHTML = `
        <div class="empty-box">
          <p class="empty-kanji">練</p>
          <h3>Chưa có bài tập cho mục này</h3>
          <p>Hãy chọn Ngày 1–7 để làm bài tập tương ứng.</p>
        </div>
      `;
      return;
    }

    const allQuestions = lessonEx.sections.flatMap((sec) => sec.questions);
    const totalQ = allQuestions.length;
    const answeredCount = allQuestions.filter((q) => state.ex.answers[q.num] !== undefined).length;
    const scoreKey = `w${state.weekNum}d${exDay}`;
    const savedScore = state.ex.scores[scoreKey];

    let correctCount = 0;
    if (state.ex.submitted) {
      allQuestions.forEach((q) => {
        if (state.ex.answers[q.num] === q.answer) correctCount++;
      });
    }

    const daySwitcherHtml =
      state.dayNum === "all"
        ? `<div class="ex-day-switcher" role="group" aria-label="Chọn bài tập theo ngày">
            <span class="selector-label">Bài tập ngày:</span>
            ${[1, 2, 3, 4, 5, 6, 7]
              .map((d) => {
                const sc = state.ex.scores[`w${state.weekNum}d${d}`];
                const sub = sc ? `${sc.best}/${sc.total}` : d === 7 ? "20 câu" : "16 câu";
                return `<button type="button" class="pill-btn ${d === exDay ? "is-active" : ""}" data-ex-day="${d}">
                  <span>${d === 7 ? "Ngày 7 · Thực chiến" : `Ngày ${d}`}</span>
                  <span class="pill-sub">${sub}</span>
                </button>`;
              })
              .join("")}
          </div>`
        : "";

    const sectionsHtml = lessonEx.sections
      .map((sec) => {
        const qHtml = sec.questions
          .map((q) => {
            const chosen = state.ex.answers[q.num];
            const isCorrect = state.ex.submitted && chosen === q.answer;
            const isWrong = state.ex.submitted && chosen !== q.answer;
            const cardClass = state.ex.submitted
              ? isCorrect
                ? "is-card-correct"
                : "is-card-wrong"
              : "";
            const colsClass = q.options.length === 2 ? "cols-2" : "cols-4";
            const optLabels = q.options.length === 2 ? ["a", "b"] : ["1", "2", "3", "4"];

            const optsHtml = q.options
              .map((opt, idx) => {
                const classes = ["ex-opt-btn"];
                let mark = "";
                if (!state.ex.submitted) {
                  if (chosen === idx) classes.push("is-selected");
                } else {
                  if (idx === q.answer) {
                    classes.push("is-correct");
                    mark = "✓";
                  } else if (chosen === idx) {
                    classes.push("is-wrong");
                    mark = "✕";
                  }
                }
                return `<button type="button" class="${classes.join(" ")}" data-qnum="${q.num}" data-opt="${idx}" ${
                  state.ex.submitted ? "disabled" : ""
                }>
                  <span class="ex-opt-main">
                    <span class="ex-opt-badge">${optLabels[idx] || idx + 1}</span>
                    <span>${escapeHtml(opt)}</span>
                  </span>
                  ${mark ? `<span class="ex-opt-mark">${mark}</span>` : ""}
                </button>`;
              })
              .join("");

            const explainHtml =
              state.ex.submitted && q.explanation
                ? `<div class="ex-explanation"><strong>Giải thích:</strong> ${escapeHtml(q.explanation)}</div>`
                : "";

            return `<article class="ex-q-card ${cardClass}">
              <div class="ex-q-prompt-row">
                <span class="ex-q-num">${q.num}</span>
                <div class="ex-q-prompt">${formatExercisePrompt(q.prompt)}</div>
              </div>
              <div class="ex-options ${colsClass}">${optsHtml}</div>
              ${explainHtml}
            </article>`;
          })
          .join("");

        return `<section class="ex-section">
          <div class="ex-section-head">
            <div class="ex-section-jp">${escapeHtml(sec.instruction)}</div>
            <div class="ex-section-vi">${escapeHtml(sec.instructionVi)}</div>
          </div>
          <div class="ex-questions">${qHtml}</div>
        </section>`;
      })
      .join("");

    const percent = totalQ ? Math.round((correctCount / totalQ) * 100) : 0;
    const feedback =
      percent >= 90
        ? "Xuất sắc! Bạn đã nắm rất chắc bài học này."
        : percent >= 70
        ? "Khá tốt! Hãy xem lại các câu sai để nhớ sâu hơn."
        : "Cần ôn thêm chút nữa — xem phần giải thích và lật thẻ lại nhé.";

    const footerHtml = !state.ex.submitted
      ? `<div class="ex-footer-bar">
          <div class="ex-score-banner">
            <span class="ex-score-main">Đã chọn ${answeredCount} / ${totalQ} câu</span>
            <span class="ex-score-sub">Hoàn thành các câu hỏi rồi bấm Chấm điểm để xem đáp án và giải thích.</span>
          </div>
          <div class="ex-footer-actions">
            <button type="button" class="ghost-btn" id="ex-reset-btn">Làm lại</button>
            <button type="button" class="btn-velvet" id="ex-submit-btn">Chấm điểm (${answeredCount}/${totalQ})</button>
          </div>
        </div>`
      : `<div class="ex-footer-bar">
          <div class="ex-score-banner">
            <span class="ex-score-main">Kết quả: ${correctCount} / ${totalQ} câu đúng (${percent}%)</span>
            <span class="ex-score-sub">${feedback}</span>
          </div>
          <div class="ex-footer-actions">
            <button type="button" class="ghost-btn" id="ex-back-cards-btn">Quay lại Lật thẻ</button>
            <button type="button" class="btn-white" id="ex-reset-btn">Làm lại bài tập</button>
            ${
              exDay < 7
                ? `<button type="button" class="btn-velvet" id="ex-next-day-btn">Học Ngày ${exDay + 1} →</button>`
                : ""
            }
          </div>
        </div>`;

    el.exerciseView.innerHTML = `
      <div class="ex-header-card">
        <div class="ex-header-top">
          <div>
            <h2 class="ex-title">${escapeHtml(lessonEx.title)}</h2>
            <p class="ex-subtitle">${escapeHtml(lessonEx.subtitle)}</p>
          </div>
          <div class="ex-stats">
            <span class="ex-stat-pill">${answeredCount} / ${totalQ} đã trả lời</span>
            ${
              savedScore
                ? `<span class="ex-stat-pill is-best">Điểm cao nhất: ${savedScore.best}/${savedScore.total} (${savedScore.percent}%)</span>`
                : ""
            }
          </div>
        </div>
        ${daySwitcherHtml}
      </div>
      ${sectionsHtml}
      ${footerHtml}
    `;

    el.exerciseView.querySelectorAll("[data-ex-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        resetExerciseAttempt(Number(btn.dataset.exDay));
        renderExerciseView();
      });
    });

    el.exerciseView.querySelectorAll(".ex-opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.ex.submitted) return;
        const qNum = Number(btn.dataset.qnum);
        const optIdx = Number(btn.dataset.opt);
        state.ex.answers[qNum] = optIdx;
        renderExerciseView();
      });
    });

    const resetBtn = el.exerciseView.querySelector("#ex-reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        resetExerciseAttempt(state.dayNum === "all" ? exDay : null);
        renderExerciseView();
        el.exerciseView.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    const submitBtn = el.exerciseView.querySelector("#ex-submit-btn");
    if (submitBtn) {
      submitBtn.addEventListener("click", () => {
        state.ex.submitted = true;
        let correct = 0;
        allQuestions.forEach((q) => {
          if (state.ex.answers[q.num] === q.answer) correct++;
        });
        const pct = totalQ ? Math.round((correct / totalQ) * 100) : 0;
        const prev = state.ex.scores[scoreKey];
        if (!prev || correct >= prev.best) {
          state.ex.scores[scoreKey] = { best: correct, total: totalQ, percent: pct };
          saveJson(EX_STORAGE_KEY, state.ex.scores);
        }
        renderExerciseView();
      });
    }

    const backCardsBtn = el.exerciseView.querySelector("#ex-back-cards-btn");
    if (backCardsBtn) {
      backCardsBtn.addEventListener("click", () => {
        state.view = "flashcard";
        updateViewToggleUI();
        renderStage();
      });
    }

    const nextDayBtn = el.exerciseView.querySelector("#ex-next-day-btn");
    if (nextDayBtn) {
      nextDayBtn.addEventListener("click", () => {
        state.dayNum = exDay + 1;
        state.view = "flashcard";
        resetExerciseAttempt();
        rebuildDeck();
        renderAll();
      });
    }
  }

  // ==========================================
  // RADICALS MODULE (214 BỘ THỦ)
  // ==========================================
  function getScopedRadicals() {
    const grp = STROKE_GROUPS.find((g) => g.key === state.rad.strokeGroup) || STROKE_GROUPS[0];
    return radicals.filter(grp.match);
  }

  function updateRadFilterCounts() {
    const scoped = getScopedRadicals();
    const forgotItems = scoped.filter((r) => state.rad.progress[r.num] === "forgot");
    el.radFilterAllCount.textContent = scoped.length;
    el.radFilterForgotCount.textContent = forgotItems.length;
    return { scoped, forgotItems };
  }

  function rebuildRadDeck(preserveCurrentNum = false) {
    const currentNum = preserveCurrentNum ? state.rad.deck[state.rad.currentIndex]?.num : null;
    const { scoped, forgotItems } = updateRadFilterCounts();
    state.rad.deck = state.rad.filter === "forgot" ? forgotItems : scoped;
    if (currentNum) {
      const idx = state.rad.deck.findIndex((r) => r.num === currentNum);
      state.rad.currentIndex = idx >= 0 ? idx : 0;
    } else {
      state.rad.currentIndex = 0;
    }
    state.rad.isFlipped = false;
    state.rad.showBreakdown = false;
  }

  function renderRadicalStrokePills() {
    el.radStrokePills.innerHTML = "";
    STROKE_GROUPS.forEach((grp) => {
      const items = radicals.filter(grp.match);
      const known = items.filter((r) => state.rad.progress[r.num] === "known").length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pill-btn ${grp.key === state.rad.strokeGroup ? "is-active" : ""}`;
      btn.innerHTML = `<span>${grp.label}</span><span class="pill-sub">${known}/${items.length}</span>`;
      btn.addEventListener("click", () => {
        state.rad.strokeGroup = grp.key;
        rebuildRadDeck();
        renderRadicalsAll();
      });
      el.radStrokePills.appendChild(btn);
    });
  }

  function renderRadicalStage() {
    const hasCards = state.rad.deck.length > 0;
    el.radEmptyState.classList.toggle("is-hidden", hasCards);

    if (!hasCards) {
      el.radFlashcardView.classList.add("is-hidden");
      el.radListView.classList.add("is-hidden");
      return;
    }

    el.radFlashcardView.classList.toggle("is-hidden", state.rad.view !== "flashcard");
    el.radListView.classList.toggle("is-hidden", state.rad.view !== "list");

    if (state.rad.view === "list") {
      renderRadicalListView();
      return;
    }

    const item = state.rad.deck[state.rad.currentIndex];
    const total = state.rad.deck.length;
    const grp = STROKE_GROUPS.find((g) => g.key === state.rad.strokeGroup) || STROKE_GROUPS[0];
    const loc = `Bộ #${item.num} · ${item.strokes} nét`;

    el.radDeckContextLabel.textContent =
      grp.key === "all" ? "214 Bộ thủ Khang Hi" : `Nhóm ${grp.label}`;
    el.radDeckCounter.textContent = `${state.rad.currentIndex + 1} / ${total}`;
    el.radDeckProgressFill.style.width = `${((state.rad.currentIndex + 1) / total) * 100}%`;

    el.radCardPerspective.classList.toggle("is-hidden", state.rad.showBreakdown);
    el.radCardControls.classList.toggle("is-hidden", state.rad.showBreakdown);
    el.radBreakdownCard.classList.toggle("is-hidden", !state.rad.showBreakdown);

    // Front
    el.radFrontLocation.textContent = loc;
    el.radFrontChar.textContent = item.radical;
    if (item.variants) {
      el.radFrontVariants.textContent = `Biến thể: ${item.variants}`;
      el.radFrontVariants.classList.remove("is-hidden");
    } else {
      el.radFrontVariants.classList.add("is-hidden");
    }
    applyStatusBadge(el.radFrontStatus, state.rad.progress[item.num]);

    // Back
    el.radBackCharSmall.textContent = item.radical;
    el.radBackLocation.textContent = loc;
    el.radBackHanviet.textContent = item.hanViet;
    el.radBackMeaning.textContent = item.meaning;
    if (item.variants) {
      el.radBackVariants.textContent = `Biến thể: ${item.variants}`;
      el.radBackVariants.classList.remove("is-hidden");
    } else {
      el.radBackVariants.classList.add("is-hidden");
    }
    el.radBackSvg.innerHTML = renderRadicalSvg(item);
    el.radBackExamples.innerHTML = item.examples
      .map((ex) => `<span class="bd-word-pill"><strong>${escapeHtml(ex)}</strong></span>`)
      .join("");

    el.radFlashcard.classList.toggle("is-flipped", state.rad.isFlipped);

    // Breakdown
    if (state.rad.showBreakdown) {
      el.radBdChar.textContent = item.radical;
      el.radBdHanviet.textContent = item.hanViet;
      el.radBdMeta.textContent = loc;
      el.radBdMeaning.textContent = item.meaning;
      el.radBdSvg.innerHTML = renderRadicalSvg(item);
      el.radBdModern.textContent = item.radical;
      el.radBdVariantsLabel.textContent = item.variants
        ? `Biến thể: ${item.variants}`
        : `Chữ hiện đại (${item.strokes} nét)`;
      el.radBdOrigin.textContent = item.origin;
      el.radBdMnemonic.textContent = item.mnemonic;
      el.radBdExamples.innerHTML = item.examples
        .map((ex) => `<span class="bd-word-pill"><strong>${escapeHtml(ex)}</strong></span>`)
        .join("");
    }

    el.radPrevBtn.disabled = total <= 1;
    el.radNextBtn.disabled = total <= 1;
  }

  function renderRadicalListView() {
    el.radGrid.innerHTML = "";
    state.rad.deck.forEach((item, index) => {
      const status = state.rad.progress[item.num];
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = `kanji-tile ${status === "known" ? "is-known" : ""} ${
        status === "forgot" ? "is-forgot" : ""
      }`;
      tile.innerHTML = `
        <div class="tile-top">
          <span class="tile-char">${escapeHtml(item.radical)}</span>
          <span class="tile-status-dot"></span>
        </div>
        <div class="tile-hv">#${item.num} · ${escapeHtml(item.hanViet)} · ${item.strokes} nét</div>
        <div class="tile-meaning">${escapeHtml(item.meaning)}</div>
      `;
      tile.addEventListener("click", () => {
        state.rad.view = "flashcard";
        state.rad.currentIndex = index;
        state.rad.isFlipped = false;
        state.rad.showBreakdown = false;
        updateRadViewToggleUI();
        renderRadicalStage();
      });
      el.radGrid.appendChild(tile);
    });
  }

  function updateRadFilterUI() {
    el.radFilterBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.radFilter === state.rad.filter);
    });
  }

  function updateRadViewToggleUI() {
    el.radViewBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.radView === state.rad.view);
    });
  }

  function renderRadicalsAll() {
    renderGlobalProgress();
    renderRadicalStrokePills();
    updateRadFilterCounts();
    updateRadFilterUI();
    updateRadViewToggleUI();
    renderRadicalStage();
  }

  function flipRadicalCard() {
    if (state.rad.showBreakdown || state.rad.deck.length === 0) return;
    state.rad.isFlipped = !state.rad.isFlipped;
    el.radFlashcard.classList.toggle("is-flipped", state.rad.isFlipped);
  }

  function goRadStep(delta) {
    if (state.rad.deck.length <= 1) return;
    state.rad.currentIndex =
      (state.rad.currentIndex + delta + state.rad.deck.length) % state.rad.deck.length;
    state.rad.isFlipped = false;
    state.rad.showBreakdown = false;
    renderRadicalStage();
  }

  function markRadForgotAndInspect() {
    const item = state.rad.deck[state.rad.currentIndex];
    if (!item) return;
    state.rad.progress[item.num] = "forgot";
    saveJson(RAD_STORAGE_KEY, state.rad.progress);
    state.rad.showBreakdown = true;
    renderGlobalProgress();
    renderRadicalStrokePills();
    updateRadFilterCounts();
    renderRadicalStage();
  }

  function markRadKnownAndAdvance() {
    const item = state.rad.deck[state.rad.currentIndex];
    if (!item) return;
    state.rad.progress[item.num] = "known";
    saveJson(RAD_STORAGE_KEY, state.rad.progress);
    state.rad.showBreakdown = false;
    state.rad.isFlipped = false;
    if (state.rad.filter === "forgot") {
      rebuildRadDeck(false);
    } else if (state.rad.deck.length > 1) {
      state.rad.currentIndex = (state.rad.currentIndex + 1) % state.rad.deck.length;
    }
    renderRadicalsAll();
  }

  function keepRadForgotAndAdvance() {
    state.rad.showBreakdown = false;
    state.rad.isFlipped = false;
    if (state.rad.deck.length > 1) {
      state.rad.currentIndex = (state.rad.currentIndex + 1) % state.rad.deck.length;
    }
    renderRadicalStage();
  }

  function shuffleRadDeck() {
    if (state.rad.deck.length <= 1) return;
    for (let i = state.rad.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [state.rad.deck[i], state.rad.deck[j]] = [state.rad.deck[j], state.rad.deck[i]];
    }
    state.rad.currentIndex = 0;
    state.rad.isFlipped = false;
    state.rad.showBreakdown = false;
    renderRadicalStage();
  }

  // ==========================================
  // VOCABULARY MODULE (880 TỪ VỰNG N3)
  // ==========================================
  function getAllVocabItems() {
    const list = [];
    vocabUnits.forEach((u) => {
      u.items.forEach((item) => {
        list.push({ ...item, unit: u.unit, unitTitle: u.title, unitJpTitle: u.jpTitle });
      });
    });
    return list;
  }

  function getVocabUnitObj(unitNum) {
    return vocabUnits.find((u) => u.unit === unitNum) || vocabUnits[0];
  }

  function getVocabChunks(unitObj) {
    if (!unitObj) return [];
    const chunks = [];
    for (let i = 0; i < unitObj.items.length; i += VOCAB_CHUNK_SIZE) {
      const slice = unitObj.items.slice(i, i + VOCAB_CHUNK_SIZE);
      const firstNum = slice[0].num;
      const lastNum = slice[slice.length - 1].num;
      chunks.push({
        idx: chunks.length,
        label: `#${firstNum}–#${lastNum}`,
        items: slice
      });
    }
    return chunks;
  }

  function getScopedVocabItems() {
    const u = getVocabUnitObj(state.vocab.unitNum);
    if (!u) return [];
    const chunks = getVocabChunks(u);
    if (state.vocab.chunkIdx === "all") {
      return u.items.map((item) => ({ ...item, unit: u.unit, unitTitle: u.title, unitJpTitle: u.jpTitle }));
    }
    const ch = chunks[state.vocab.chunkIdx] || chunks[0];
    return (ch ? ch.items : []).map((item) => ({
      ...item,
      unit: u.unit,
      unitTitle: u.title,
      unitJpTitle: u.jpTitle
    }));
  }

  function updateVocabFilterCounts() {
    const scoped = getScopedVocabItems();
    const forgotItems = scoped.filter((v) => state.vocab.progress[v.id] === "forgot");
    if (el.vocabFilterAllCount) el.vocabFilterAllCount.textContent = scoped.length;
    if (el.vocabFilterForgotCount) el.vocabFilterForgotCount.textContent = forgotItems.length;
    return { scoped, forgotItems };
  }

  function rebuildVocabDeck(preserveCurrentId = false) {
    const currentId = preserveCurrentId ? state.vocab.deck[state.vocab.currentIndex]?.id : null;
    const { scoped, forgotItems } = updateVocabFilterCounts();
    state.vocab.deck = state.vocab.filter === "forgot" ? forgotItems : scoped;
    if (currentId) {
      const idx = state.vocab.deck.findIndex((v) => v.id === currentId);
      state.vocab.currentIndex = idx >= 0 ? idx : 0;
    } else {
      state.vocab.currentIndex = 0;
    }
    state.vocab.isFlipped = false;
    state.vocab.showBreakdown = false;
  }

  function renderVocabUnitsAndChunks() {
    if (!el.vocabUnitPills || !el.vocabChunkPills) return;
    el.vocabUnitPills.innerHTML = "";
    vocabUnits.forEach((u) => {
      const known = u.items.filter((v) => state.vocab.progress[v.id] === "known").length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pill-btn ${u.unit === state.vocab.unitNum ? "is-active" : ""}`;
      btn.innerHTML = `<span>${escapeHtml(u.title)} · ${escapeHtml(u.jpTitle)}</span><span class="pill-sub">${known}/${u.items.length}</span>`;
      btn.addEventListener("click", () => {
        state.vocab.unitNum = u.unit;
        state.vocab.chunkIdx = "all";
        rebuildVocabDeck();
        renderVocabAll();
      });
      el.vocabUnitPills.appendChild(btn);
    });

    const currentUnit = getVocabUnitObj(state.vocab.unitNum);
    if (el.vocabUnitSubtitle) {
      el.vocabUnitSubtitle.textContent = currentUnit ? currentUnit.subtitle : "Chọn nhóm từ";
    }
    el.vocabChunkPills.innerHTML = "";
    if (!currentUnit) return;

    const unitKnown = currentUnit.items.filter((v) => state.vocab.progress[v.id] === "known").length;
    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = `pill-btn ${state.vocab.chunkIdx === "all" ? "is-active" : ""}`;
    allBtn.innerHTML = `<span>Cả bài</span><span class="pill-sub">${unitKnown}/${currentUnit.items.length}</span>`;
    allBtn.addEventListener("click", () => {
      state.vocab.chunkIdx = "all";
      rebuildVocabDeck();
      renderVocabAll();
    });
    el.vocabChunkPills.appendChild(allBtn);

    getVocabChunks(currentUnit).forEach((ch) => {
      const known = ch.items.filter((v) => state.vocab.progress[v.id] === "known").length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pill-btn ${state.vocab.chunkIdx === ch.idx ? "is-active" : ""}`;
      btn.innerHTML = `<span>${escapeHtml(ch.label)}</span><span class="pill-sub">${known}/${ch.items.length}</span>`;
      btn.addEventListener("click", () => {
        state.vocab.chunkIdx = ch.idx;
        rebuildVocabDeck();
        renderVocabAll();
      });
      el.vocabChunkPills.appendChild(btn);
    });
  }

  function renderVocabStage() {
    if (!el.vocabFlashcardView) return;
    const hasCards = state.vocab.deck.length > 0;
    el.vocabEmptyState.classList.toggle("is-hidden", hasCards);

    if (!hasCards) {
      el.vocabFlashcardView.classList.add("is-hidden");
      el.vocabListView.classList.add("is-hidden");
      return;
    }

    el.vocabFlashcardView.classList.toggle("is-hidden", state.vocab.view !== "flashcard");
    el.vocabListView.classList.toggle("is-hidden", state.vocab.view !== "list");

    if (state.vocab.view === "list") {
      renderVocabListView();
      return;
    }

    const item = state.vocab.deck[state.vocab.currentIndex];
    const total = state.vocab.deck.length;
    const loc = `#${item.num} · ${item.unitTitle}`;

    el.vocabDeckContextLabel.textContent = `${item.unitTitle} · ${item.unitJpTitle}`;
    el.vocabDeckCounter.textContent = `${state.vocab.currentIndex + 1} / ${total}`;
    el.vocabDeckProgressFill.style.width = `${((state.vocab.currentIndex + 1) / total) * 100}%`;

    el.vocabCardPerspective.classList.toggle("is-hidden", state.vocab.showBreakdown);
    el.vocabCardControls.classList.toggle("is-hidden", state.vocab.showBreakdown);
    el.vocabBreakdownCard.classList.toggle("is-hidden", !state.vocab.showBreakdown);

    el.vocabFrontLocation.textContent = loc;
    el.vocabFrontWord.textContent = item.word;
    el.vocabFrontType.textContent = item.type || "Từ vựng N3";
    applyStatusBadge(el.vocabFrontStatus, state.vocab.progress[item.id]);

    el.vocabBackWordSmall.textContent = item.word;
    el.vocabBackLocation.textContent = loc;
    el.vocabBackReading.textContent = item.reading;
    if (item.hanViet) {
      el.vocabBackHanviet.textContent = item.hanViet;
      el.vocabBackHanviet.classList.remove("is-hidden");
    } else {
      el.vocabBackHanviet.classList.add("is-hidden");
    }
    el.vocabBackType.textContent = item.type || "Từ vựng";
    el.vocabBackMeaning.textContent = item.meaning;
    el.vocabBackExample.textContent = item.example || "—";
    el.vocabBackExampleVi.textContent = item.exampleVi || "";

    if (item.notes) {
      el.vocabBackNotes.textContent = item.notes;
      el.vocabBackNotesWrap.classList.remove("is-hidden");
    } else {
      el.vocabBackNotesWrap.classList.add("is-hidden");
    }

    el.vocabFlashcard.classList.toggle("is-flipped", state.vocab.isFlipped);

    if (state.vocab.showBreakdown) {
      el.vocabBdWord.textContent = item.word;
      el.vocabBdReading.textContent = item.reading;
      if (item.hanViet) {
        el.vocabBdHanviet.textContent = item.hanViet;
        el.vocabBdHanviet.classList.remove("is-hidden");
      } else {
        el.vocabBdHanviet.classList.add("is-hidden");
      }
      el.vocabBdMeaning.textContent = item.meaning;
      el.vocabBdExample.textContent = item.example || "—";
      el.vocabBdExampleVi.textContent = item.exampleVi || "";
      el.vocabBdNotes.textContent =
        item.notes || "Hãy đọc to câu ví dụ 3 lần và đặt 1 câu tương tự để nhớ sâu hơn.";
    }

    el.vocabPrevBtn.disabled = total <= 1;
    el.vocabNextBtn.disabled = total <= 1;
  }

  function renderVocabListView() {
    el.vocabGrid.innerHTML = "";
    state.vocab.deck.forEach((item, index) => {
      const status = state.vocab.progress[item.id];
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = `kanji-tile ${status === "known" ? "is-known" : ""} ${
        status === "forgot" ? "is-forgot" : ""
      }`;
      tile.innerHTML = `
        <div class="tile-top">
          <span class="vocab-tile-char">${escapeHtml(item.word)}</span>
          <span class="tile-status-dot"></span>
        </div>
        <div class="tile-hv">#${item.num} · ${escapeHtml(item.reading)}${
          item.hanViet ? ` · ${escapeHtml(item.hanViet)}` : ""
        }</div>
        <div class="tile-meaning">${escapeHtml(item.meaning)}</div>
      `;
      tile.addEventListener("click", () => {
        state.vocab.view = "flashcard";
        state.vocab.currentIndex = index;
        state.vocab.isFlipped = false;
        state.vocab.showBreakdown = false;
        updateVocabViewToggleUI();
        renderVocabStage();
      });
      el.vocabGrid.appendChild(tile);
    });
  }

  function updateVocabFilterUI() {
    el.vocabFilterBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.vocabFilter === state.vocab.filter);
    });
  }

  function updateVocabViewToggleUI() {
    el.vocabViewBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.vocabView === state.vocab.view);
    });
  }

  function renderVocabAll() {
    renderGlobalProgress();
    renderVocabUnitsAndChunks();
    updateVocabFilterCounts();
    updateVocabFilterUI();
    updateVocabViewToggleUI();
    renderVocabStage();
  }

  function flipVocabCard() {
    if (state.vocab.showBreakdown || state.vocab.deck.length === 0) return;
    state.vocab.isFlipped = !state.vocab.isFlipped;
    el.vocabFlashcard.classList.toggle("is-flipped", state.vocab.isFlipped);
  }

  function goVocabStep(delta) {
    if (state.vocab.deck.length <= 1) return;
    state.vocab.currentIndex =
      (state.vocab.currentIndex + delta + state.vocab.deck.length) % state.vocab.deck.length;
    state.vocab.isFlipped = false;
    state.vocab.showBreakdown = false;
    renderVocabStage();
  }

  function markVocabForgotAndInspect() {
    const item = state.vocab.deck[state.vocab.currentIndex];
    if (!item) return;
    state.vocab.progress[item.id] = "forgot";
    saveJson(VOCAB_STORAGE_KEY, state.vocab.progress);
    state.vocab.showBreakdown = true;
    renderGlobalProgress();
    renderVocabUnitsAndChunks();
    updateVocabFilterCounts();
    renderVocabStage();
  }

  function markVocabKnownAndAdvance() {
    const item = state.vocab.deck[state.vocab.currentIndex];
    if (!item) return;
    state.vocab.progress[item.id] = "known";
    saveJson(VOCAB_STORAGE_KEY, state.vocab.progress);
    state.vocab.showBreakdown = false;
    state.vocab.isFlipped = false;
    if (state.vocab.filter === "forgot") {
      rebuildVocabDeck(false);
    } else if (state.vocab.deck.length > 1) {
      state.vocab.currentIndex = (state.vocab.currentIndex + 1) % state.vocab.deck.length;
    }
    renderVocabAll();
  }

  function keepVocabForgotAndAdvance() {
    state.vocab.showBreakdown = false;
    state.vocab.isFlipped = false;
    if (state.vocab.deck.length > 1) {
      state.vocab.currentIndex = (state.vocab.currentIndex + 1) % state.vocab.deck.length;
    }
    renderVocabStage();
  }

  function shuffleVocabDeck() {
    if (state.vocab.deck.length <= 1) return;
    for (let i = state.vocab.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [state.vocab.deck[i], state.vocab.deck[j]] = [state.vocab.deck[j], state.vocab.deck[i]];
    }
    state.vocab.currentIndex = 0;
    state.vocab.isFlipped = false;
    state.vocab.showBreakdown = false;
    renderVocabStage();
  }

  // ==========================================
  // GRAMMAR MODULE (110 MẪU NGỮ PHÁP N3)
  // ==========================================
  function getAllGrammarItems() {
    const list = [];
    grammarUnits.forEach((u) => {
      u.items.forEach((item) => {
        list.push({ ...item, unit: u.unit, unitTitle: u.title, unitSubtitle: u.subtitle });
      });
    });
    return list;
  }

  function getGrammarUnitObj(unitNum) {
    return grammarUnits.find((u) => u.unit === unitNum) || grammarUnits[0];
  }

  function getScopedGrammarItems() {
    if (state.grammar.unitNum === "all") return getAllGrammarItems();
    const u = getGrammarUnitObj(state.grammar.unitNum);
    if (!u) return [];
    return u.items.map((item) => ({
      ...item,
      unit: u.unit,
      unitTitle: u.title,
      unitSubtitle: u.subtitle
    }));
  }

  function updateGrammarFilterCounts() {
    const scoped = getScopedGrammarItems();
    const forgotItems = scoped.filter((g) => state.grammar.progress[g.id] === "forgot");
    if (el.grammarFilterAllCount) el.grammarFilterAllCount.textContent = scoped.length;
    if (el.grammarFilterForgotCount) el.grammarFilterForgotCount.textContent = forgotItems.length;
    return { scoped, forgotItems };
  }

  function rebuildGrammarDeck(preserveCurrentId = false) {
    const currentId = preserveCurrentId ? state.grammar.deck[state.grammar.currentIndex]?.id : null;
    const { scoped, forgotItems } = updateGrammarFilterCounts();
    state.grammar.deck = state.grammar.filter === "forgot" ? forgotItems : scoped;
    if (currentId) {
      const idx = state.grammar.deck.findIndex((g) => g.id === currentId);
      state.grammar.currentIndex = idx >= 0 ? idx : 0;
    } else {
      state.grammar.currentIndex = 0;
    }
    state.grammar.isFlipped = false;
    state.grammar.showBreakdown = false;
  }

  function renderGrammarUnitPills() {
    if (!el.grammarUnitPills) return;
    el.grammarUnitPills.innerHTML = "";

    const allGrammar = getAllGrammarItems();
    const allKnown = allGrammar.filter((g) => state.grammar.progress[g.id] === "known").length;
    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = `pill-btn ${state.grammar.unitNum === "all" ? "is-active" : ""}`;
    allBtn.innerHTML = `<span>Cả sách</span><span class="pill-sub">${allKnown}/${allGrammar.length}</span>`;
    allBtn.addEventListener("click", () => {
      state.grammar.unitNum = "all";
      rebuildGrammarDeck();
      renderGrammarAll();
    });
    el.grammarUnitPills.appendChild(allBtn);

    grammarUnits.forEach((u) => {
      const known = u.items.filter((g) => state.grammar.progress[g.id] === "known").length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pill-btn ${u.unit === state.grammar.unitNum ? "is-active" : ""}`;
      btn.innerHTML = `<span>${escapeHtml(u.title)}</span><span class="pill-sub">${known}/${u.items.length}</span>`;
      btn.addEventListener("click", () => {
        state.grammar.unitNum = u.unit;
        rebuildGrammarDeck();
        renderGrammarAll();
      });
      el.grammarUnitPills.appendChild(btn);
    });

    if (el.grammarUnitSubtitle) {
      if (state.grammar.unitNum === "all") {
        el.grammarUnitSubtitle.textContent = `Toàn bộ 10 Unit · ${allGrammar.length} mẫu ngữ pháp N3`;
      } else {
        const cur = getGrammarUnitObj(state.grammar.unitNum);
        el.grammarUnitSubtitle.textContent = cur ? cur.subtitle : "Chọn Unit";
      }
    }
  }

  function renderGrammarExamplesHtml(examples, limit = 2) {
    return (examples || [])
      .slice(0, limit)
      .map(
        (ex) => `<div class="grammar-ex-row">
          <p class="vocab-example-jp">${escapeHtml(ex.jp)}</p>
          <p class="vocab-example-vi">${escapeHtml(ex.vi)}</p>
        </div>`
      )
      .join("");
  }

  function renderGrammarStage() {
    if (!el.grammarFlashcardView) return;
    const hasCards = state.grammar.deck.length > 0;
    el.grammarEmptyState.classList.toggle("is-hidden", hasCards);

    if (!hasCards) {
      el.grammarFlashcardView.classList.add("is-hidden");
      el.grammarListView.classList.add("is-hidden");
      return;
    }

    el.grammarFlashcardView.classList.toggle("is-hidden", state.grammar.view !== "flashcard");
    el.grammarListView.classList.toggle("is-hidden", state.grammar.view !== "list");

    if (state.grammar.view === "list") {
      renderGrammarListView();
      return;
    }

    const item = state.grammar.deck[state.grammar.currentIndex];
    const total = state.grammar.deck.length;
    const loc = `#${item.num} · ${item.unitTitle}`;

    el.grammarDeckContextLabel.textContent =
      state.grammar.unitNum === "all" ? `Cả sách · ${item.unitTitle}` : item.unitTitle;
    el.grammarDeckCounter.textContent = `${state.grammar.currentIndex + 1} / ${total}`;
    el.grammarDeckProgressFill.style.width = `${((state.grammar.currentIndex + 1) / total) * 100}%`;

    el.grammarCardPerspective.classList.toggle("is-hidden", state.grammar.showBreakdown);
    el.grammarCardControls.classList.toggle("is-hidden", state.grammar.showBreakdown);
    el.grammarBreakdownCard.classList.toggle("is-hidden", !state.grammar.showBreakdown);

    el.grammarFrontLocation.textContent = loc;
    el.grammarFrontPattern.textContent = item.pattern;
    if (item.meaningJp) {
      el.grammarFrontMeaningJp.textContent = item.meaningJp;
      el.grammarFrontMeaningJp.classList.remove("is-hidden");
    } else {
      el.grammarFrontMeaningJp.classList.add("is-hidden");
    }
    applyStatusBadge(el.grammarFrontStatus, state.grammar.progress[item.id]);

    el.grammarBackPatternSmall.textContent = item.pattern;
    el.grammarBackLocation.textContent = loc;
    el.grammarBackFormation.textContent = item.formation;
    el.grammarBackMeaning.textContent = item.meaning;
    el.grammarBackExamples.innerHTML = renderGrammarExamplesHtml(item.examples, 2);

    el.grammarFlashcard.classList.toggle("is-flipped", state.grammar.isFlipped);

    if (state.grammar.showBreakdown) {
      el.grammarBdPattern.textContent = item.pattern;
      el.grammarBdFormation.textContent = item.formation;
      el.grammarBdMeaning.textContent = item.meaning;
      el.grammarBdFormationDetail.textContent = `Cách kết hợp: ${item.formation}`;
      el.grammarBdMeaningJp.textContent = item.meaningJp ? `Nghĩa gốc (JP): ${item.meaningJp}` : "";
      el.grammarBdExamples.innerHTML = renderGrammarExamplesHtml(item.examples, 6);
      el.grammarBdNotes.textContent =
        item.notes || "Đọc kỹ ví dụ và đặt câu mới theo công thức kết hợp để ghi nhớ tự nhiên.";
    }

    el.grammarPrevBtn.disabled = total <= 1;
    el.grammarNextBtn.disabled = total <= 1;
  }

  function renderGrammarListView() {
    el.grammarGrid.innerHTML = "";
    state.grammar.deck.forEach((item, index) => {
      const status = state.grammar.progress[item.id];
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = `kanji-tile ${status === "known" ? "is-known" : ""} ${
        status === "forgot" ? "is-forgot" : ""
      }`;
      tile.innerHTML = `
        <div class="tile-top">
          <span class="grammar-tile-pattern">${escapeHtml(item.pattern)}</span>
          <span class="tile-status-dot"></span>
        </div>
        <div class="tile-hv">#${item.num} · ${escapeHtml(item.formation)}</div>
        <div class="tile-meaning">${escapeHtml(item.meaning)}</div>
      `;
      tile.addEventListener("click", () => {
        state.grammar.view = "flashcard";
        state.grammar.currentIndex = index;
        state.grammar.isFlipped = false;
        state.grammar.showBreakdown = false;
        updateGrammarViewToggleUI();
        renderGrammarStage();
      });
      el.grammarGrid.appendChild(tile);
    });
  }

  function updateGrammarFilterUI() {
    el.grammarFilterBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.grammarFilter === state.grammar.filter);
    });
  }

  function updateGrammarViewToggleUI() {
    el.grammarViewBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.grammarView === state.grammar.view);
    });
  }

  function renderGrammarAll() {
    renderGlobalProgress();
    renderGrammarUnitPills();
    updateGrammarFilterCounts();
    updateGrammarFilterUI();
    updateGrammarViewToggleUI();
    renderGrammarStage();
  }

  function flipGrammarCard() {
    if (state.grammar.showBreakdown || state.grammar.deck.length === 0) return;
    state.grammar.isFlipped = !state.grammar.isFlipped;
    el.grammarFlashcard.classList.toggle("is-flipped", state.grammar.isFlipped);
  }

  function goGrammarStep(delta) {
    if (state.grammar.deck.length <= 1) return;
    state.grammar.currentIndex =
      (state.grammar.currentIndex + delta + state.grammar.deck.length) % state.grammar.deck.length;
    state.grammar.isFlipped = false;
    state.grammar.showBreakdown = false;
    renderGrammarStage();
  }

  function markGrammarForgotAndInspect() {
    const item = state.grammar.deck[state.grammar.currentIndex];
    if (!item) return;
    state.grammar.progress[item.id] = "forgot";
    saveJson(GRAMMAR_STORAGE_KEY, state.grammar.progress);
    state.grammar.showBreakdown = true;
    renderGlobalProgress();
    renderGrammarUnitPills();
    updateGrammarFilterCounts();
    renderGrammarStage();
  }

  function markGrammarKnownAndAdvance() {
    const item = state.grammar.deck[state.grammar.currentIndex];
    if (!item) return;
    state.grammar.progress[item.id] = "known";
    saveJson(GRAMMAR_STORAGE_KEY, state.grammar.progress);
    state.grammar.showBreakdown = false;
    state.grammar.isFlipped = false;
    if (state.grammar.filter === "forgot") {
      rebuildGrammarDeck(false);
    } else if (state.grammar.deck.length > 1) {
      state.grammar.currentIndex = (state.grammar.currentIndex + 1) % state.grammar.deck.length;
    }
    renderGrammarAll();
  }

  function keepGrammarForgotAndAdvance() {
    state.grammar.showBreakdown = false;
    state.grammar.isFlipped = false;
    if (state.grammar.deck.length > 1) {
      state.grammar.currentIndex = (state.grammar.currentIndex + 1) % state.grammar.deck.length;
    }
    renderGrammarStage();
  }

  function shuffleGrammarDeck() {
    if (state.grammar.deck.length <= 1) return;
    for (let i = state.grammar.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [state.grammar.deck[i], state.grammar.deck[j]] = [state.grammar.deck[j], state.grammar.deck[i]];
    }
    state.grammar.currentIndex = 0;
    state.grammar.isFlipped = false;
    state.grammar.showBreakdown = false;
    renderGrammarStage();
  }

  // ==========================================
  // SHARED HELPERS & KANJI ACTIONS
  // ==========================================
  function applyStatusBadge(node, status) {
    node.className = "meta-status";
    if (status === "known") {
      node.classList.add("is-known");
      node.textContent = "Đã nhớ";
    } else if (status === "forgot") {
      node.classList.add("is-forgot");
      node.textContent = "Chưa nhớ";
    } else {
      node.textContent = "";
    }
  }

  function updateFilterUI() {
    el.filterBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.filter === state.filter);
    });
  }

  function updateViewToggleUI() {
    el.viewBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.view === state.view);
    });
  }

  function renderAll() {
    renderGlobalProgress();
    renderWeeksAndDays();
    updateFilterCounts();
    updateFilterUI();
    updateViewToggleUI();
    renderStage();
  }

  function flipCard() {
    if (state.showBreakdown || state.deck.length === 0) return;
    state.isFlipped = !state.isFlipped;
    el.flashcard.classList.toggle("is-flipped", state.isFlipped);
  }

  function goStep(delta) {
    if (state.deck.length <= 1) return;
    state.currentIndex = (state.currentIndex + delta + state.deck.length) % state.deck.length;
    state.isFlipped = false;
    state.showBreakdown = false;
    renderStage();
  }

  function markForgotAndInspect() {
    const item = state.deck[state.currentIndex];
    if (!item) return;
    state.progress[item.id] = "forgot";
    saveJson(STORAGE_KEY, state.progress);
    state.showBreakdown = true;
    renderGlobalProgress();
    renderWeeksAndDays();
    updateFilterCounts();
    renderStage();
  }

  function markKnownAndAdvance() {
    const item = state.deck[state.currentIndex];
    if (!item) return;
    state.progress[item.id] = "known";
    saveJson(STORAGE_KEY, state.progress);
    state.showBreakdown = false;
    state.isFlipped = false;

    if (state.filter === "forgot") {
      rebuildDeck(false);
    } else if (state.deck.length > 1) {
      state.currentIndex = (state.currentIndex + 1) % state.deck.length;
    }
    renderAll();
  }

  function keepForgotAndAdvance() {
    state.showBreakdown = false;
    state.isFlipped = false;
    if (state.deck.length > 1) {
      state.currentIndex = (state.currentIndex + 1) % state.deck.length;
    }
    renderStage();
  }

  function shuffleDeck() {
    if (state.deck.length <= 1) return;
    for (let i = state.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [state.deck[i], state.deck[j]] = [state.deck[j], state.deck[i]];
    }
    state.currentIndex = 0;
    state.isFlipped = false;
    state.showBreakdown = false;
    renderStage();
  }

  // Search Modal (Kanji + 214 Radicals)
  function normalizeText(str) {
    return (str || "")
      .toLowerCase()
      .replace(/[〜～]/g, "~")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d");
  }

  function openSearch() {
    el.searchModal.classList.remove("is-hidden");
    el.searchInput.value = "";
    renderSearchResults("");
    setTimeout(() => el.searchInput.focus(), 20);
  }

  function closeSearch() {
    el.searchModal.classList.add("is-hidden");
  }

  function renderSearchResults(query) {
    const allKanji = getAllItems();
    const allVocab = getAllVocabItems();
    const allGrammar = getAllGrammarItems();
    const q = normalizeText(query.trim());

    const kanjiMatches = (q
      ? allKanji.filter((k) =>
          normalizeText(
            `${k.kanji} ${k.hanViet} ${k.reading} ${k.meaning} ${k.words
              .map((w) => `${w.word} ${w.reading} ${w.meaning}`)
              .join(" ")}`
          ).includes(q)
        )
      : allKanji.slice(0, 4)
    ).map((k) => ({ kind: "kanji", item: k }));

    const vocabMatches = (q
      ? allVocab.filter((v) =>
          normalizeText(
            `#${v.num} ${v.num} ${v.word} ${v.reading} ${v.hanViet} ${v.meaning} ${v.example}`
          ).includes(q)
        )
      : allVocab.slice(0, 4)
    ).map((v) => ({ kind: "vocab", item: v }));

    const grammarMatches = (q
      ? allGrammar.filter((g) =>
          normalizeText(
            `#${g.num} ${g.num} ${g.pattern} ${g.meaning} ${g.meaningJp} ${g.formation} ${g.notes}`
          ).includes(q)
        )
      : allGrammar.slice(0, 4)
    ).map((g) => ({ kind: "grammar", item: g }));

    const radMatches = (q
      ? radicals.filter((r) =>
          normalizeText(
            `bo ${r.num} ${r.radical} ${r.variants} ${r.hanViet} ${r.meaning} ${r.examples.join(" ")}`
          ).includes(q)
        )
      : radicals.slice(0, 4)
    ).map((r) => ({ kind: "radical", item: r }));

    const combined = [
      ...kanjiMatches.slice(0, 10),
      ...vocabMatches.slice(0, 10),
      ...grammarMatches.slice(0, 10),
      ...radMatches.slice(0, 8)
    ];

    if (combined.length === 0) {
      el.searchResults.innerHTML = `<div class="search-item-loc">Không tìm thấy chữ Hán, từ vựng, ngữ pháp hoặc bộ thủ phù hợp.</div>`;
      return;
    }

    el.searchResults.innerHTML = "";
    combined.slice(0, 32).forEach((entry) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "search-item";

      if (entry.kind === "kanji") {
        const k = entry.item;
        row.innerHTML = `
          <div class="search-item-left">
            <span class="search-item-kanji">${escapeHtml(k.kanji)}</span>
            <div>
              <div><strong>${escapeHtml(k.hanViet)}</strong> · ${escapeHtml(k.meaning)}</div>
              <div class="search-item-loc">${escapeHtml(k.reading)}</div>
            </div>
          </div>
          <span class="search-item-loc">Chữ Hán · Tuần ${k.week} · ${escapeHtml(k.dayTitle)}</span>
        `;
        row.addEventListener("click", () => {
          closeSearch();
          switchLevel("N3");
          switchModule("kanji");
          state.weekNum = k.week;
          state.dayNum = k.day;
          state.filter = "all";
          state.view = "flashcard";
          rebuildDeck();
          const idx = state.deck.findIndex((x) => x.id === k.id);
          state.currentIndex = idx >= 0 ? idx : 0;
          renderAll();
        });
      } else if (entry.kind === "vocab") {
        const v = entry.item;
        row.innerHTML = `
          <div class="search-item-left">
            <span class="search-item-kanji search-item-wide">${escapeHtml(v.word)}</span>
            <div>
              <div><strong>${escapeHtml(v.reading)}</strong>${
                v.hanViet ? ` · ${escapeHtml(v.hanViet)}` : ""
              }</div>
              <div class="search-item-loc">${escapeHtml(v.meaning)}</div>
            </div>
          </div>
          <span class="search-item-loc">Từ vựng #${v.num} · ${escapeHtml(v.unitTitle)}</span>
        `;
        row.addEventListener("click", () => {
          closeSearch();
          switchLevel("N3");
          switchModule("vocab");
          state.vocab.unitNum = v.unit;
          state.vocab.chunkIdx = "all";
          state.vocab.filter = "all";
          state.vocab.view = "flashcard";
          rebuildVocabDeck();
          const idx = state.vocab.deck.findIndex((x) => x.id === v.id);
          state.vocab.currentIndex = idx >= 0 ? idx : 0;
          renderVocabAll();
        });
      } else if (entry.kind === "grammar") {
        const g = entry.item;
        row.innerHTML = `
          <div class="search-item-left">
            <span class="search-item-kanji search-item-wide">${escapeHtml(g.pattern)}</span>
            <div>
              <div><strong>${escapeHtml(g.meaning)}</strong></div>
              <div class="search-item-loc">${escapeHtml(g.formation)}</div>
            </div>
          </div>
          <span class="search-item-loc">Ngữ pháp #${g.num} · ${escapeHtml(g.unitTitle)}</span>
        `;
        row.addEventListener("click", () => {
          closeSearch();
          switchLevel("N3");
          switchModule("grammar");
          state.grammar.unitNum = g.unit;
          state.grammar.filter = "all";
          state.grammar.view = "flashcard";
          rebuildGrammarDeck();
          const idx = state.grammar.deck.findIndex((x) => x.id === g.id);
          state.grammar.currentIndex = idx >= 0 ? idx : 0;
          renderGrammarAll();
        });
      } else {
        const r = entry.item;
        row.innerHTML = `
          <div class="search-item-left">
            <span class="search-item-kanji">${escapeHtml(r.radical)}</span>
            <div>
              <div><strong>Bộ ${escapeHtml(r.hanViet)}</strong> · ${escapeHtml(r.meaning)}</div>
              <div class="search-item-loc">${r.variants ? `Biến thể: ${escapeHtml(r.variants)}` : `${r.strokes} nét`}</div>
            </div>
          </div>
          <span class="search-item-loc">Bộ thủ #${r.num}</span>
        `;
        row.addEventListener("click", () => {
          closeSearch();
          switchModule("radicals");
          state.rad.strokeGroup = "all";
          state.rad.filter = "all";
          state.rad.view = "flashcard";
          rebuildRadDeck();
          const idx = state.rad.deck.findIndex((x) => x.num === r.num);
          state.rad.currentIndex = idx >= 0 ? idx : 0;
          renderRadicalsAll();
        });
      }
      el.searchResults.appendChild(row);
    });
  }

  function toggleMobileMenu(forceOpen) {
    if (!el.mobileNavDrawer || !el.mobileMenuBtn) return;
    const isHidden = el.mobileNavDrawer.classList.contains("is-hidden");
    const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : isHidden;
    el.mobileNavDrawer.classList.toggle("is-hidden", !shouldOpen);
    el.mobileMenuBtn.classList.toggle("is-open", shouldOpen);
    el.mobileMenuBtn.setAttribute("aria-expanded", String(shouldOpen));
  }

  function switchLevel(levelName) {
    if (!LEVEL_DATA[levelName]) return;
    state.level = levelName;
    el.levelBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.level === levelName);
    });
    if (el.brandLevelBadge) el.brandLevelBadge.textContent = levelName;
    toggleMobileMenu(false);
    syncLevelPanelVisibility();
    renderGlobalProgress();
  }

  function switchModule(moduleName) {
    state.module = moduleName;
    el.moduleTabs.forEach((tab) => {
      tab.classList.toggle("is-active", tab.dataset.module === moduleName);
    });
    toggleMobileMenu(false);
    syncLevelPanelVisibility();
    renderGlobalProgress();
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Event Listeners
  el.levelBtns.forEach((btn) => {
    btn.addEventListener("click", () => switchLevel(btn.dataset.level));
  });

  if (el.switchToN3Btn) {
    el.switchToN3Btn.addEventListener("click", () => switchLevel("N3"));
  }
  if (el.switchToRadicalsBtn) {
    el.switchToRadicalsBtn.addEventListener("click", () => switchModule("radicals"));
  }

  el.moduleTabs.forEach((tab) => {
    tab.addEventListener("click", () => switchModule(tab.dataset.module));
  });

  if (el.mobileMenuBtn) {
    el.mobileMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMobileMenu();
    });
  }

  document.addEventListener("click", (e) => {
    if (
      el.mobileNavDrawer &&
      !el.mobileNavDrawer.classList.contains("is-hidden") &&
      !e.target.closest(".topbar")
    ) {
      toggleMobileMenu(false);
    }
  });

  document.querySelectorAll(".switch-to-kanji-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchModule("kanji"));
  });

  // Kanji listeners
  el.filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.filter = btn.dataset.filter;
      rebuildDeck();
      renderAll();
    });
  });

  el.viewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.view = btn.dataset.view;
      updateViewToggleUI();
      renderStage();
    });
  });

  if (el.openLessonExBtn) {
    el.openLessonExBtn.addEventListener("click", () => {
      state.view = "exercise";
      updateViewToggleUI();
      renderStage();
      if (el.exerciseView) {
        el.exerciseView.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  el.shuffleBtn.addEventListener("click", shuffleDeck);
  el.resetFilterBtn.addEventListener("click", () => {
    state.filter = "all";
    rebuildDeck();
    renderAll();
  });

  el.flashcard.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    flipCard();
  });
  el.flipBackBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    flipCard();
  });
  el.flipBtn.addEventListener("click", flipCard);
  el.prevBtn.addEventListener("click", () => goStep(-1));
  el.nextBtn.addEventListener("click", () => goStep(1));
  el.forgotBtn.addEventListener("click", markForgotAndInspect);
  el.knownBtn.addEventListener("click", markKnownAndAdvance);

  el.bdBackToCardBtn.addEventListener("click", () => {
    state.showBreakdown = false;
    renderStage();
  });
  el.bdKeepForgotBtn.addEventListener("click", keepForgotAndAdvance);
  el.bdMarkKnownBtn.addEventListener("click", markKnownAndAdvance);

  // Radicals listeners
  el.radFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.rad.filter = btn.dataset.radFilter;
      rebuildRadDeck();
      renderRadicalsAll();
    });
  });

  el.radViewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.rad.view = btn.dataset.radView;
      updateRadViewToggleUI();
      renderRadicalStage();
    });
  });

  el.radShuffleBtn.addEventListener("click", shuffleRadDeck);
  el.radResetFilterBtn.addEventListener("click", () => {
    state.rad.filter = "all";
    rebuildRadDeck();
    renderRadicalsAll();
  });

  el.radFlashcard.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    flipRadicalCard();
  });
  el.radFlipBackBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    flipRadicalCard();
  });
  el.radFlipBtn.addEventListener("click", flipRadicalCard);
  el.radPrevBtn.addEventListener("click", () => goRadStep(-1));
  el.radNextBtn.addEventListener("click", () => goRadStep(1));
  el.radForgotBtn.addEventListener("click", markRadForgotAndInspect);
  el.radKnownBtn.addEventListener("click", markRadKnownAndAdvance);

  el.radBdBackBtn.addEventListener("click", () => {
    state.rad.showBreakdown = false;
    renderRadicalStage();
  });
  el.radBdKeepForgotBtn.addEventListener("click", keepRadForgotAndAdvance);
  el.radBdMarkKnownBtn.addEventListener("click", markRadKnownAndAdvance);

  // Vocabulary listeners
  el.vocabFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.vocab.filter = btn.dataset.vocabFilter;
      rebuildVocabDeck();
      renderVocabAll();
    });
  });

  el.vocabViewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.vocab.view = btn.dataset.vocabView;
      updateVocabViewToggleUI();
      renderVocabStage();
    });
  });

  if (el.vocabShuffleBtn) el.vocabShuffleBtn.addEventListener("click", shuffleVocabDeck);
  if (el.vocabResetFilterBtn) {
    el.vocabResetFilterBtn.addEventListener("click", () => {
      state.vocab.filter = "all";
      rebuildVocabDeck();
      renderVocabAll();
    });
  }

  if (el.vocabFlashcard) {
    el.vocabFlashcard.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      flipVocabCard();
    });
  }
  if (el.vocabFlipBackBtn) {
    el.vocabFlipBackBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      flipVocabCard();
    });
  }
  if (el.vocabFlipBtn) el.vocabFlipBtn.addEventListener("click", flipVocabCard);
  if (el.vocabPrevBtn) el.vocabPrevBtn.addEventListener("click", () => goVocabStep(-1));
  if (el.vocabNextBtn) el.vocabNextBtn.addEventListener("click", () => goVocabStep(1));
  if (el.vocabForgotBtn) el.vocabForgotBtn.addEventListener("click", markVocabForgotAndInspect);
  if (el.vocabKnownBtn) el.vocabKnownBtn.addEventListener("click", markVocabKnownAndAdvance);
  if (el.vocabBdBackBtn) {
    el.vocabBdBackBtn.addEventListener("click", () => {
      state.vocab.showBreakdown = false;
      renderVocabStage();
    });
  }
  if (el.vocabBdKeepForgotBtn) {
    el.vocabBdKeepForgotBtn.addEventListener("click", keepVocabForgotAndAdvance);
  }
  if (el.vocabBdMarkKnownBtn) {
    el.vocabBdMarkKnownBtn.addEventListener("click", markVocabKnownAndAdvance);
  }

  // Grammar listeners
  el.grammarFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.grammar.filter = btn.dataset.grammarFilter;
      rebuildGrammarDeck();
      renderGrammarAll();
    });
  });

  el.grammarViewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.grammar.view = btn.dataset.grammarView;
      updateGrammarViewToggleUI();
      renderGrammarStage();
    });
  });

  if (el.grammarShuffleBtn) el.grammarShuffleBtn.addEventListener("click", shuffleGrammarDeck);
  if (el.grammarResetFilterBtn) {
    el.grammarResetFilterBtn.addEventListener("click", () => {
      state.grammar.filter = "all";
      rebuildGrammarDeck();
      renderGrammarAll();
    });
  }

  if (el.grammarFlashcard) {
    el.grammarFlashcard.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      flipGrammarCard();
    });
  }
  if (el.grammarFlipBackBtn) {
    el.grammarFlipBackBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      flipGrammarCard();
    });
  }
  if (el.grammarFlipBtn) el.grammarFlipBtn.addEventListener("click", flipGrammarCard);
  if (el.grammarPrevBtn) el.grammarPrevBtn.addEventListener("click", () => goGrammarStep(-1));
  if (el.grammarNextBtn) el.grammarNextBtn.addEventListener("click", () => goGrammarStep(1));
  if (el.grammarForgotBtn) el.grammarForgotBtn.addEventListener("click", markGrammarForgotAndInspect);
  if (el.grammarKnownBtn) el.grammarKnownBtn.addEventListener("click", markGrammarKnownAndAdvance);
  if (el.grammarBdBackBtn) {
    el.grammarBdBackBtn.addEventListener("click", () => {
      state.grammar.showBreakdown = false;
      renderGrammarStage();
    });
  }
  if (el.grammarBdKeepForgotBtn) {
    el.grammarBdKeepForgotBtn.addEventListener("click", keepGrammarForgotAndAdvance);
  }
  if (el.grammarBdMarkKnownBtn) {
    el.grammarBdMarkKnownBtn.addEventListener("click", markGrammarKnownAndAdvance);
  }

  // Search listeners
  el.openSearchBtn.addEventListener("click", openSearch);
  el.closeSearchBtn.addEventListener("click", closeSearch);
  el.searchModal.addEventListener("click", (e) => {
    if (e.target === el.searchModal) closeSearch();
  });
  el.searchInput.addEventListener("input", (e) => renderSearchResults(e.target.value));

  document.addEventListener("keydown", (e) => {
    const searchOpen = !el.searchModal.classList.contains("is-hidden");
    if (e.key === "Escape") {
      if (el.mobileNavDrawer && !el.mobileNavDrawer.classList.contains("is-hidden")) {
        toggleMobileMenu(false);
        return;
      }
      if (searchOpen) {
        closeSearch();
        return;
      }
      if (state.module === "kanji" && state.showBreakdown) {
        state.showBreakdown = false;
        renderStage();
        return;
      }
      if (state.module === "radicals" && state.rad.showBreakdown) {
        state.rad.showBreakdown = false;
        renderRadicalStage();
        return;
      }
      if (state.module === "vocab" && state.vocab.showBreakdown) {
        state.vocab.showBreakdown = false;
        renderVocabStage();
        return;
      }
      if (state.module === "grammar" && state.grammar.showBreakdown) {
        state.grammar.showBreakdown = false;
        renderGrammarStage();
        return;
      }
    }

    if (searchOpen) return;
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

    if (e.key === "/") {
      e.preventDefault();
      openSearch();
      return;
    }

    if (state.module !== "radicals" && !hasLevelModuleData(state.level, state.module)) return;

    if (state.module === "kanji" && state.view === "flashcard") {
      if (e.code === "Space" && !state.showBreakdown) {
        e.preventDefault();
        flipCard();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goStep(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goStep(1);
      } else if (e.key === "1") {
        e.preventDefault();
        markKnownAndAdvance();
      } else if (e.key === "2") {
        e.preventDefault();
        markForgotAndInspect();
      }
    } else if (state.module === "radicals" && state.rad.view === "flashcard") {
      if (e.code === "Space" && !state.rad.showBreakdown) {
        e.preventDefault();
        flipRadicalCard();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goRadStep(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goRadStep(1);
      } else if (e.key === "1") {
        e.preventDefault();
        markRadKnownAndAdvance();
      } else if (e.key === "2") {
        e.preventDefault();
        markRadForgotAndInspect();
      }
    } else if (state.module === "vocab" && state.vocab.view === "flashcard") {
      if (e.code === "Space" && !state.vocab.showBreakdown) {
        e.preventDefault();
        flipVocabCard();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goVocabStep(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goVocabStep(1);
      } else if (e.key === "1") {
        e.preventDefault();
        markVocabKnownAndAdvance();
      } else if (e.key === "2") {
        e.preventDefault();
        markVocabForgotAndInspect();
      }
    } else if (state.module === "grammar" && state.grammar.view === "flashcard") {
      if (e.code === "Space" && !state.grammar.showBreakdown) {
        e.preventDefault();
        flipGrammarCard();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goGrammarStep(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goGrammarStep(1);
      } else if (e.key === "1") {
        e.preventDefault();
        markGrammarKnownAndAdvance();
      } else if (e.key === "2") {
        e.preventDefault();
        markGrammarForgotAndInspect();
      }
    }
  });

  // Init
  switchLevel("N3");
  rebuildDeck();
  renderAll();
  rebuildRadDeck();
  renderRadicalsAll();
  rebuildVocabDeck();
  renderVocabAll();
  rebuildGrammarDeck();
  renderGrammarAll();
})();
