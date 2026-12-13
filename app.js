(() => {
  const STORAGE_KEY = "nihongo_studio_progress_v1";
  const RAD_STORAGE_KEY = "nihongo_studio_radicals_progress_v1";
  const EX_STORAGE_KEY = "nihongo_studio_exercise_scores_v1";
  const weeks = (window.KANJI_WEEKS || []).slice().sort((a, b) => a.week - b.week);
  const exercises = window.KANJI_EXERCISES || {};
  const radicals = (window.KANJI_RADICALS || []).slice().sort((a, b) => a.num - b.num);
  const renderRadicalSvg = window.RADICAL_ART || (() => "");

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
    }
  };

  // DOM References
  const el = {
    moduleTabs: document.querySelectorAll(".module-tab"),
    modulePanels: {
      kanji: document.getElementById("module-kanji"),
      radicals: document.getElementById("module-radicals"),
      vocab: document.getElementById("module-vocab"),
      grammar: document.getElementById("module-grammar")
    },
    totalKanjiBadge: document.getElementById("total-kanji-badge"),
    totalRadicalsBadge: document.getElementById("total-radicals-badge"),
    mobileKanjiBadge: document.getElementById("mobile-kanji-badge"),
    mobileRadicalsBadge: document.getElementById("mobile-radicals-badge"),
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

    vocabWeeksPreview: document.getElementById("vocab-weeks-preview"),
    grammarWeeksPreview: document.getElementById("grammar-weeks-preview")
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

  function renderGlobalProgress() {
    const allKanji = getAllItems();
    el.totalKanjiBadge.textContent = allKanji.length;
    el.totalRadicalsBadge.textContent = radicals.length;
    if (el.mobileKanjiBadge) el.mobileKanjiBadge.textContent = allKanji.length;
    if (el.mobileRadicalsBadge) el.mobileRadicalsBadge.textContent = radicals.length;

    if (state.module === "radicals") {
      const knownRads = radicals.filter((r) => state.rad.progress[r.num] === "known").length;
      el.globalProgressText.textContent = `${knownRads} / ${radicals.length}`;
    } else {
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

  function renderPlaceholders() {
    const html = weeks
      .map(
        (w) => `
      <div class="placeholder-week-card">
        <strong>${escapeHtml(w.title)}</strong>
        <span>${escapeHtml(w.subtitle)}</span>
      </div>`
      )
      .join("");
    el.vocabWeeksPreview.innerHTML = html;
    el.grammarWeeksPreview.innerHTML = html;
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
    const q = normalizeText(query.trim());

    const kanjiMatches = (q
      ? allKanji.filter((k) =>
          normalizeText(
            `${k.kanji} ${k.hanViet} ${k.reading} ${k.meaning} ${k.words
              .map((w) => `${w.word} ${w.reading} ${w.meaning}`)
              .join(" ")}`
          ).includes(q)
        )
      : allKanji.slice(0, 6)
    ).map((k) => ({ kind: "kanji", item: k }));

    const radMatches = (q
      ? radicals.filter((r) =>
          normalizeText(
            `bo ${r.num} ${r.radical} ${r.variants} ${r.hanViet} ${r.meaning} ${r.examples.join(" ")}`
          ).includes(q)
        )
      : radicals.slice(0, 6)
    ).map((r) => ({ kind: "radical", item: r }));

    const combined = [...kanjiMatches.slice(0, 15), ...radMatches.slice(0, 15)];

    if (combined.length === 0) {
      el.searchResults.innerHTML = `<div class="search-item-loc">Không tìm thấy chữ Hán hoặc bộ thủ phù hợp.</div>`;
      return;
    }

    el.searchResults.innerHTML = "";
    combined.slice(0, 26).forEach((entry) => {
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

  function switchModule(moduleName) {
    state.module = moduleName;
    el.moduleTabs.forEach((tab) => {
      tab.classList.toggle("is-active", tab.dataset.module === moduleName);
    });
    Object.entries(el.modulePanels).forEach(([key, panel]) => {
      panel.classList.toggle("is-active", key === moduleName);
    });
    toggleMobileMenu(false);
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
    }

    if (searchOpen) return;
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

    if (e.key === "/") {
      e.preventDefault();
      openSearch();
      return;
    }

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
    }
  });

  // Init
  renderPlaceholders();
  rebuildDeck();
  renderAll();
  rebuildRadDeck();
  renderRadicalsAll();
})();
