/* ==========================================================================
   FLOWCHART LEARNING PLATFORM CONTROLLER
   Course -> Lesson -> Problem Briefing -> Interactive Lab -> Quiz -> Summary
   ========================================================================== */

const STORAGE_KEY = 'flowchart_platform_v3';

const state = {
  view: 'home', // 'home' | 'lesson'
  lessonId: 'l1',
  stepIdx: 0,
  completedLessons: {},
  // Quiz & Symbol & Perf states
  selectedChoice: null,
  choiceChecked: false,
  activeSymbol: 'terminal',
  perfExp: 12,
  // Flowchart Workspace state
  labTab: 'trace', // 'trace' | 'code'
  codeLang: 'pseudo', // 'pseudo' | 'python'
  zoom: 100, // 80..150 (%)
  labStepIndex: 0,
  inspectedNodeId: null,
  isPlaying: false,
  playSpeed: 650,
  playTimer: null,
  inputs: {
    linear_avg: { a: 14, b: 18 },
    branch_grade: { score: 14 },
    power: { m: 2, n: 3, mode: 'single' },
    rem: { n: 20, m: 6 },
    infinite: { n: 0 },
    prime: { n: 7, mode: 'optimized' },
    nested_primes: { m: 10 },
    nested_pattern: { n: 4 }
  }
};

let currentModel = null;
let currentLabSteps = [];

/* ==========================================================================
   PERSISTENCE & PERSIAN HELPERS
   ========================================================================== */

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved && saved.completedLessons && typeof saved.completedLessons === 'object') {
      state.completedLessons = saved.completedLessons;
    }
  } catch (e) {}
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      completedLessons: state.completedLessons
    }));
  } catch (e) {}
}

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toFa(val) {
  const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(val).replace(/\d/g, function(d) { return digits[Number(d)]; });
}

function getCompletedCount() {
  return LESSON_ORDER.filter(function(id) { return !!state.completedLessons[id]; }).length;
}

function getNextLessonId() {
  for (let i = 0; i < LESSON_ORDER.length; i++) {
    if (!state.completedLessons[LESSON_ORDER[i]]) return LESSON_ORDER[i];
  }
  return LESSON_ORDER[0];
}

function getCurrentStep() {
  const lesson = LESSONS[state.lessonId];
  return lesson ? lesson.steps[state.stepIdx] : null;
}

/* ==========================================================================
   ROOT RENDERER
   ========================================================================== */

function render() {
  stopPlay();
  if (state.view === 'home') {
    renderHome();
  } else {
    renderLessonWorkspace();
  }
}

/* ==========================================================================
   COURSE HOME SCREEN
   ========================================================================== */

function renderHome() {
  const root = document.getElementById('app-root');
  if (!root) return;

  const doneCount = getCompletedCount();
  const totalCount = LESSON_ORDER.length;
  const pct = Math.round((doneCount / totalCount) * 100);
  const ringR = 26;
  const ringC = Math.round(2 * Math.PI * ringR);
  const ringOffset = Math.round(ringC - (pct / 100) * ringC);
  const nextId = getNextLessonId();
  const nextLesson = LESSONS[nextId];

  let unitsHtml = '';
  for (let u = 0; u < COURSE_UNITS.length; u++) {
    const unit = COURSE_UNITS[u];
    const unitDone = unit.lessons.filter(function(id) { return !!state.completedLessons[id]; }).length;

    let lessonsHtml = '';
    for (let i = 0; i < unit.lessons.length; i++) {
      const lid = unit.lessons[i];
      const les = LESSONS[lid];
      const isDone = !!state.completedLessons[lid];
      const isCurrent = lid === nextId;
      const cls = `lesson-card${isDone ? ' is-done' : ''}${isCurrent ? ' is-current' : ''}`;
      const statusLabel = isDone ? 'تکمیل شده' : (isCurrent ? 'شروع درس' : 'مشاهده');

      lessonsHtml += `
        <button type="button" class="${cls}" onclick="startLesson('${lid}')">
          <span class="lesson-card-right">
            <span class="lesson-num tabular" aria-hidden="true">
              ${isDone
                ? '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="3 8.5 6.5 12 13 4.5"/></svg>'
                : toFa(les.num)}
            </span>
            <span>
              <span class="lesson-card-title">${esc(les.title)}</span>
              <span class="lesson-card-meta">
                <span>${esc(les.stepsCount)}</span>
                <span class="dot-sep" aria-hidden="true"></span>
                <span>${esc(les.duration)}</span>
              </span>
            </span>
          </span>
          <span class="lesson-status-pill">${statusLabel}</span>
        </button>
      `;
    }

    unitsHtml += `
      <section class="unit-block">
        <div class="unit-header">
          <div>
            <h2 class="unit-title">${esc(unit.title)}</h2>
            <p class="unit-desc">${esc(unit.desc)}</p>
          </div>
          <span class="unit-counter tabular">${toFa(unitDone)} از ${toFa(unit.lessons.length)}</span>
        </div>
        <div class="lesson-list">${lessonsHtml}</div>
      </section>
    `;
  }

  root.innerHTML = `
    <div class="home-shell">
      <header class="home-topbar">
        <div class="home-topbar-inner">
          <div class="brand">
            <span class="brand-mark" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 28 28" fill="none">
                <rect x="6" y="2" width="16" height="6" rx="3" stroke="currentColor" stroke-width="2.2"/>
                <path d="M14 8V11" stroke="currentColor" stroke-width="2.2"/>
                <polygon points="14,11 22,16 14,21 6,16" stroke="currentColor" stroke-width="2.2" fill="none"/>
                <path d="M14 21V24" stroke="currentColor" stroke-width="2.2"/>
                <rect x="8" y="24" width="12" height="2.5" rx="1.25" fill="currentColor"/>
              </svg>
            </span>
            <span class="brand-name">مسیر فلوچارت</span>
          </div>
          <span class="course-progress-badge tabular">${toFa(doneCount)} از ${toFa(totalCount)} درس تکمیل‌شده</span>
        </div>
      </header>

      <main class="home-main">
        <section class="home-hero">
          <div class="hero-main">
            <div class="progress-ring" aria-hidden="true">
              <svg width="64" height="64" viewBox="0 0 64 64">
                <circle class="ring-track" cx="32" cy="32" r="${ringR}"/>
                <circle class="ring-fill" cx="32" cy="32" r="${ringR}" stroke-dasharray="${ringC}" stroke-dashoffset="${ringOffset}"/>
              </svg>
              <span class="ring-text tabular">${toFa(pct)}٪</span>
            </div>
            <div>
              <h1 class="hero-h1">دوره آموزش مرحله‌به‌مرحله فلوچارت</h1>
              <p class="hero-desc">
                ${doneCount === totalCount
                  ? 'تبریک! تمام ۱۰ درس دوره را با موفقیت تکمیل کرده‌اید.'
                  : `درس پیشنهادی بعدی: <strong>درس ${toFa(nextLesson.num)} — ${esc(nextLesson.title)}</strong>`}
              </p>
            </div>
          </div>
          <button type="button" class="btn btn-primary" onclick="startLesson('${nextId}')">
            <span>${doneCount > 0 && doneCount < totalCount ? 'ادامه یادگیری' : 'شروع درس اول'}</span>
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polyline points="10 3 5 8 10 13"/></svg>
          </button>
        </section>

        ${unitsHtml}

        ${doneCount > 0 ? `
          <div style="display:flex; justify-content:center;">
            <button type="button" class="btn btn-ghost btn-sm" onclick="resetProgress()">بازنشانی پیشرفت دوره</button>
          </div>
        ` : ''}
      </main>
    </div>
  `;
}

/* ==========================================================================
   LESSON WORKSPACE SCREEN
   ========================================================================== */

function renderLessonWorkspace() {
  const root = document.getElementById('app-root');
  if (!root) return;

  const lesson = LESSONS[state.lessonId];
  const step = lesson.steps[state.stepIdx];
  const totalSteps = lesson.steps.length;
  const pct = Math.round(((state.stepIdx + 1) / totalSteps) * 100);
  const isSummary = step.kind === 'summary';
  const isWide = step.kind === 'lab';

  let stageHtml = '';
  if (step.kind === 'briefing') stageHtml = buildBriefingHtml(step);
  else if (step.kind === 'symbols') stageHtml = buildSymbolsHtml(step);
  else if (step.kind === 'lab') stageHtml = buildLabWorkspaceHtml(step);
  else if (step.kind === 'perf') stageHtml = buildPerfHtml(step);
  else if (step.kind === 'quiz') stageHtml = buildQuizHtml(step);
  else if (step.kind === 'summary') stageHtml = buildSummaryHtml(lesson, step);

  root.innerHTML = `
    <div class="player-shell">
      <header class="player-topbar">
        <div class="player-topbar-inner">
          <div class="player-top-row">
            <div class="player-title-group">
              <button type="button" class="btn btn-secondary btn-sm" onclick="goHome()" aria-label="بازگشت به فهرست دوره">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="6 3 11 8 6 13"/></svg>
                <span>فهرست دوره</span>
              </button>
              <div class="player-lesson-meta">
                <span class="player-course-label">مسیر فلوچارت · درس ${toFa(lesson.num)} از ${toFa(LESSON_ORDER.length)}</span>
                <span class="player-lesson-title">${esc(lesson.title)}</span>
              </div>
            </div>
            <span class="step-count-label tabular">مرحله ${toFa(state.stepIdx + 1)} از ${toFa(totalSteps)}</span>
          </div>

          <div class="step-progress-row">
            <div class="step-bar-track" role="progressbar" aria-valuemin="0" aria-valuemax="${totalSteps}" aria-valuenow="${state.stepIdx + 1}">
              <div class="step-bar-fill${isSummary ? ' is-done' : ''}" style="width:${pct}%;"></div>
            </div>
          </div>
        </div>
      </header>

      <main class="player-stage${isWide ? ' is-wide' : ''} step-animate">
        ${stageHtml}
      </main>

      ${buildFooterHtml(lesson, step)}
    </div>
  `;

  if (step.kind === 'lab') {
    initLab(step.scenario);
  } else if (step.kind === 'symbols') {
    selectSymbol(state.activeSymbol);
  } else if (step.kind === 'perf') {
    selectPerfN(state.perfExp);
  }
}

/* 1. Problem-First Algorithm Briefing */
function buildBriefingHtml(step) {
  return `
    <article class="content-card">
      <span class="step-badge">${esc(step.badge)}</span>
      <h1 class="step-h1">${esc(step.heading)}</h1>
      <p class="step-lead">${esc(step.problem)}</p>

      <div class="info-panel is-positive">
        <h2 class="info-panel-title">هدف اصلی این الگوریتم چیست؟</h2>
        <p>${esc(step.objective)}</p>
      </div>

      <div class="ipo-strip" aria-label="ورودی، پردازش و خروجی الگوریتم">
        <div class="ipo-box">
          <span class="ipo-label">۱. ورودی (Input)</span>
          <span class="ipo-value">${esc(step.input)}</span>
        </div>
        <div class="ipo-box">
          <span class="ipo-label">۲. پردازش (Process)</span>
          <span class="ipo-value">${esc(step.process)}</span>
        </div>
        <div class="ipo-box">
          <span class="ipo-label">۳. خروجی (Output)</span>
          <span class="ipo-value">${esc(step.output)}</span>
        </div>
      </div>

      <div class="info-panel">
        <h2 class="info-panel-title">منطق کلی الگوریتم به زبان ساده</h2>
        <p>${esc(step.logic)}</p>
      </div>

      <div class="briefing-grid">
        <div class="info-panel">
          <h2 class="info-panel-title">چرا به این الگوریتم نیاز داریم؟</h2>
          <p>${esc(step.whyNeeded)}</p>
        </div>
        <div class="info-panel is-caution">
          <h2 class="info-panel-title">اگر اشتباه طراحی شود چه اتفاقی می‌افتد؟</h2>
          <p>${esc(step.wrongApproach)}</p>
        </div>
      </div>
    </article>
  `;
}

/* 2. Symbols Explorer */
function buildSymbolsHtml(step) {
  const keys = Object.keys(SYMBOLS_DATA);
  const tiles = keys.map(function(k) {
    const s = SYMBOLS_DATA[k];
    return `
      <button type="button" class="sym-tile" id="sym-tile-${k}" onclick="selectSymbol('${k}')">
        ${s.svg}
        <span class="sym-tile-name">${esc(s.name)}</span>
      </button>
    `;
  }).join('');

  return `
    <article class="content-card">
      <span class="step-badge">${esc(step.badge)}</span>
      <h1 class="step-h1">${esc(step.heading)}</h1>
      <p class="step-lead">${esc(step.lead)}</p>
      <div class="symbol-strip">${tiles}</div>
      <div class="sym-detail" aria-live="polite">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <strong id="sym-name" style="font-size:16px;"></strong>
          <code id="sym-en"></code>
        </div>
        <p id="sym-desc" style="margin:0; font-size:14.5px; color:var(--text-secondary);"></p>
        <p style="margin:0; font-size:13.5px; color:var(--muted);"><strong>مثال در دوره:</strong> <span id="sym-example"></span></p>
      </div>
    </article>
  `;
}

/* 3. Interactive Flowchart Workspace */
function buildLabWorkspaceHtml(step) {
  return `
    <div class="workspace-header-card">
      <div>
        <span class="step-badge is-lab">${esc(step.badge)}</span>
        <h1 class="step-h1" style="margin-top:8px;">${esc(step.heading)}</h1>
        <p class="step-lead" style="margin-top:2px; font-size:14px;">${esc(step.lead)}</p>
      </div>
    </div>

    <div class="workspace-grid">
      <!-- Right Column (RTL): Flowchart Visualization + Zoom + Execution Controls -->
      <section class="flowchart-panel" aria-label="نمودار تعاملی فلوچارت">
        <div class="panel-toolbar">
          <div class="toolbar-group" id="lab-presets"></div>
          <div class="toolbar-group">
            <div class="toolbar-group" id="lab-inputs"></div>
            <div class="zoom-controls" aria-label="کنترل بزرگ‌نمایی نمودار">
              <button type="button" class="icon-btn" onclick="zoomOut()" aria-label="کوچک‌نمایی">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </button>
              <span class="zoom-label tabular" id="zoom-label">${toFa(state.zoom)}٪</span>
              <button type="button" class="icon-btn" onclick="zoomIn()" aria-label="بزرگ‌نمایی">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              </button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="zoomFit()">تناسب</button>
            </div>
          </div>
        </div>

        <div class="svg-viewport" id="svg-viewport">
          <div class="svg-canvas-inner" id="svg-stage" style="width:${state.zoom}%;"></div>
        </div>

        <div class="legend-strip">
          <div class="legend-items">
            <span class="legend-item"><span class="swatch swatch-active"></span>بلوک در حال اجرا</span>
            <span class="legend-item"><span class="swatch swatch-yes"></span>مسیر «بله»</span>
            <span class="legend-item"><span class="swatch swatch-no"></span>مسیر «خیر»</span>
          </div>
          <span class="tabular" id="lab-counter">گام ۱ از ۱</span>
        </div>

        <div class="exec-bar" aria-label="کنترل اجرای الگوریتم">
          <div class="exec-controls">
            <button type="button" class="btn btn-primary btn-sm" id="btn-lab-next" onclick="labStepNext()">
              <span>گام بعدی</span>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polyline points="10 3 5 8 10 13"/></svg>
            </button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-lab-play" onclick="labTogglePlay()">اجرای خودکار</button>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-lab-prev" onclick="labStepPrev()">گام قبلی</button>
            <button type="button" class="btn btn-ghost btn-sm" onclick="labReset()">شروع مجدد</button>
          </div>
          <label class="inline-field">
            <span>سرعت:</span>
            <select class="speed-select" onchange="changeSpeed(this.value)" aria-label="سرعت اجرای خودکار">
              <option value="1100" ${state.playSpeed === 1100 ? 'selected' : ''}>آهسته</option>
              <option value="650" ${state.playSpeed === 650 ? 'selected' : ''}>متوسط</option>
              <option value="280" ${state.playSpeed === 280 ? 'selected' : ''}>سریع</option>
            </select>
          </label>
        </div>
      </section>

      <!-- Left Column (RTL): Step Explanation + Live Variables + Trace Table + Output -->
      <aside class="inspector-column" aria-label="توضیح مرحله، متغیرها و خروجی">
        <div class="inspector-card step-explain-card" id="lab-explain-card" aria-live="polite">
          <div class="inspector-card-head">
            <h2 class="inspector-card-title" id="lab-step-title">شروع الگوریتم</h2>
            <span class="unit-counter" id="lab-step-status">در حال ردیابی</span>
          </div>
          <p class="step-explain-what" id="lab-step-what"></p>
          <p class="step-explain-why" id="lab-step-why"></p>
        </div>

        <div class="inspector-card">
          <div class="inspector-card-head">
            <h2 class="inspector-card-title">مقادیر لحظه‌ای متغیرها</h2>
            <span style="font-size:12px; color:var(--muted);">حافظه فعلی</span>
          </div>
          <div class="live-vars-row" id="live-vars-row"></div>
        </div>

        <div class="inspector-card">
          <div class="sub-tabs" role="tablist">
            <button type="button" class="sub-tab ${state.labTab === 'trace' ? 'is-active' : ''}" id="mtab-trace" onclick="setLabTab('trace')">جدول تاریخچه ردیابی</button>
            <button type="button" class="sub-tab ${state.labTab === 'code' ? 'is-active' : ''}" id="mtab-code" onclick="setLabTab('code')">معادل شبه‌کد و پایتون</button>
          </div>

          <div id="panel-trace" style="${state.labTab === 'trace' ? '' : 'display:none;'}">
            <div class="trace-scroll" id="trace-scroll">
              <table class="trace-table">
                <thead id="trace-thead"></thead>
                <tbody id="trace-tbody"></tbody>
              </table>
            </div>
          </div>

          <div id="panel-code" style="${state.labTab === 'code' ? '' : 'display:none;'}">
            <div style="display:flex; gap:8px; margin-bottom:8px;">
              <button type="button" class="preset-btn ${state.codeLang === 'pseudo' ? 'is-active' : ''}" id="cl-pseudo" onclick="setCodeLang('pseudo')">شبه‌کد</button>
              <button type="button" class="preset-btn ${state.codeLang === 'python' ? 'is-active' : ''}" id="cl-python" onclick="setCodeLang('python')">کد پایتون</button>
            </div>
            <div class="code-viewer" id="code-viewer"></div>
          </div>
        </div>

        <div class="output-card" aria-label="خروجی برنامه">
          <div class="output-head">
            <span>خروجی صفحه نمایش (Output)</span>
            <span class="ltr">STDOUT</span>
          </div>
          <div class="output-body" id="console-output">(هنوز خروجی چاپ نشده است)</div>
        </div>
      </aside>
    </div>
  `;
}

/* 4. Performance Comparison Lab */
function buildPerfHtml(step) {
  return `
    <article class="content-card">
      <span class="step-badge is-lab">${esc(step.badge)}</span>
      <h1 class="step-h1">${esc(step.heading)}</h1>
      <p class="step-lead">${esc(step.lead)}</p>

      <div class="toolbar-group">
        <button type="button" class="preset-btn" id="perf-btn-6" onclick="selectPerfN(6)">مقیاس کوچک (<span class="ltr">10^6</span>)</button>
        <button type="button" class="preset-btn" id="perf-btn-12" onclick="selectPerfN(12)">مثال اول جزوه (<span class="ltr">10^12</span>)</button>
        <button type="button" class="preset-btn" id="perf-btn-16" onclick="selectPerfN(16)">مثال دوم جزوه (<span class="ltr">10^16</span>)</button>
      </div>

      <div class="briefing-grid">
        <div class="info-panel is-caution">
          <h2 class="info-panel-title">روش خطی (<span class="ltr">2 .. N</span>)</h2>
          <strong id="perf-time-linear" class="tabular ltr" style="font-size:24px; text-align:right;">1000 s</strong>
          <p id="perf-human-linear"></p>
          <div class="perf-bar-track"><div class="perf-bar-fill is-slow" style="width:100%;"></div></div>
        </div>
        <div class="info-panel is-positive">
          <h2 class="info-panel-title">روش بهینه (<span class="ltr">k * k &lt;= N</span>)</h2>
          <strong id="perf-time-sqrt" class="tabular ltr" style="font-size:24px; text-align:right;">0.001 s</strong>
          <p id="perf-human-sqrt"></p>
          <div class="perf-bar-track"><div class="perf-bar-fill is-fast" id="perf-bar-fast" style="width:2%;"></div></div>
        </div>
      </div>

      <div class="info-panel">
        <h2 class="info-panel-title">نتیجه کلیدی در مقیاس واقعی</h2>
        <p id="perf-takeaway"></p>
      </div>
    </article>
  `;
}

/* 5. Duolingo-Style Quiz */
function buildQuizHtml(step) {
  const choices = step.options.map(function(opt, idx) {
    let cls = 'choice-card';
    if (state.choiceChecked) {
      if (idx === step.correct) cls += ' is-correct';
      else if (idx === state.selectedChoice) cls += ' is-wrong';
    } else if (state.selectedChoice === idx) {
      cls += ' is-selected';
    }
    return `
      <button type="button" class="${cls}" onclick="pickChoice(${idx})" ${state.choiceChecked ? 'disabled' : ''}>
        <span class="choice-num tabular">${toFa(idx + 1)}</span>
        <span>${esc(opt)}</span>
      </button>
    `;
  }).join('');

  return `
    <article class="content-card">
      <span class="step-badge is-quiz">${esc(step.badge)}</span>
      <h1 class="step-h1">${esc(step.heading)}</h1>
      <p class="step-lead">${esc(step.question)}</p>
      <div class="choice-list">${choices}</div>
    </article>
  `;
}

/* 6. Lesson Summary */
function buildSummaryHtml(lesson, step) {
  const pts = (step.points || []).map(function(p) {
    return `<li>${esc(p)}</li>`;
  }).join('');

  return `
    <section class="summary-box">
      <div class="summary-icon" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="4 12.5 9.5 18 20 6"/></svg>
      </div>
      <h1 class="step-h1">${esc(step.heading)}</h1>
      <p class="step-lead" style="max-width:54ch;">${esc(step.lead)}</p>
      <ul class="summary-points">${pts}</ul>
    </section>
  `;
}

/* Dedicated Sticky Lesson Navigation & Quiz Feedback Footer */
function buildFooterHtml(lesson, step) {
  const isFirst = state.stepIdx === 0;
  const lessonPos = LESSON_ORDER.indexOf(lesson.id);
  const hasNextLesson = lessonPos < LESSON_ORDER.length - 1;

  let footerCls = 'player-footer';
  let rightSide = '';
  let leftSide = '';

  if (step.kind === 'quiz') {
    if (!state.choiceChecked) {
      rightSide = isFirst
        ? '<span></span>'
        : `<button type="button" class="btn btn-secondary" onclick="prevStep()">مرحله قبل</button>`;
      leftSide = `<button type="button" class="btn btn-primary" onclick="checkQuizAnswer()" ${state.selectedChoice === null ? 'disabled' : ''}>بررسی پاسخ</button>`;
    } else {
      const isRight = state.selectedChoice === step.correct;
      footerCls += isRight ? ' is-correct' : ' is-wrong';
      rightSide = `
        <div class="feedback-block">
          <span class="feedback-title">${isRight ? 'پاسخ صحیح است' : 'پاسخ دقیق نبود — نکته را بخوانید'}</span>
          <span class="feedback-desc">${esc(step.explain)}</span>
        </div>
      `;
      leftSide = `<button type="button" class="btn ${isRight ? 'btn-positive' : 'btn-negative'}" onclick="nextStep()">ادامه</button>`;
    }
  } else if (step.kind === 'summary') {
    rightSide = `<button type="button" class="btn btn-secondary" onclick="goHome()">بازگشت به فهرست دوره</button>`;
    leftSide = hasNextLesson
      ? `<button type="button" class="btn btn-positive" onclick="finishAndNextLesson()">شروع درس بعدی</button>`
      : `<button type="button" class="btn btn-positive" onclick="finishAndHome()">تکمیل دوره و بازگشت</button>`;
  } else {
    rightSide = isFirst
      ? '<span></span>'
      : `<button type="button" class="btn btn-secondary" onclick="prevStep()">مرحله قبل</button>`;
    leftSide = `<button type="button" class="btn btn-primary" onclick="nextStep()">ادامه به مرحله بعد</button>`;
  }

  return `
    <footer class="${footerCls}">
      <div class="player-footer-inner">
        ${rightSide}
        <div>${leftSide}</div>
      </div>
    </footer>
  `;
}

/* ==========================================================================
   LESSON NAVIGATION & QUIZ ACTIONS
   ========================================================================== */

function goHome() {
  stopPlay();
  state.view = 'home';
  render();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function startLesson(lessonId) {
  if (!LESSONS[lessonId]) return;
  stopPlay();
  state.view = 'lesson';
  state.lessonId = lessonId;
  state.stepIdx = 0;
  state.selectedChoice = null;
  state.choiceChecked = false;
  state.labTab = 'trace';
  state.zoom = 100;
  render();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function nextStep() {
  const lesson = LESSONS[state.lessonId];
  if (!lesson) return;
  if (state.stepIdx < lesson.steps.length - 1) {
    state.stepIdx++;
    state.selectedChoice = null;
    state.choiceChecked = false;
    if (lesson.steps[state.stepIdx].kind === 'summary') {
      state.completedLessons[lesson.id] = true;
      saveState();
    }
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

function prevStep() {
  if (state.stepIdx > 0) {
    state.stepIdx--;
    state.selectedChoice = null;
    state.choiceChecked = false;
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

function finishAndNextLesson() {
  state.completedLessons[state.lessonId] = true;
  saveState();
  const idx = LESSON_ORDER.indexOf(state.lessonId);
  if (idx < LESSON_ORDER.length - 1) startLesson(LESSON_ORDER[idx + 1]);
  else goHome();
}

function finishAndHome() {
  state.completedLessons[state.lessonId] = true;
  saveState();
  goHome();
}

function resetProgress() {
  state.completedLessons = {};
  saveState();
  render();
}

function pickChoice(idx) {
  if (state.choiceChecked) return;
  state.selectedChoice = idx;
  renderLessonWorkspace();
}

function checkQuizAnswer() {
  if (state.selectedChoice === null) return;
  state.choiceChecked = true;
  renderLessonWorkspace();
}

/* ==========================================================================
   SYMBOLS & PERFORMANCE LAB HANDLERS
   ========================================================================== */

function selectSymbol(key) {
  const s = SYMBOLS_DATA[key];
  if (!s) return;
  state.activeSymbol = key;
  document.querySelectorAll('.sym-tile').forEach(function(el) { el.classList.remove('is-active'); });
  const active = document.getElementById('sym-tile-' + key);
  if (active) active.classList.add('is-active');

  const n = document.getElementById('sym-name');
  const e = document.getElementById('sym-en');
  const d = document.getElementById('sym-desc');
  const x = document.getElementById('sym-example');
  if (n) n.textContent = s.name;
  if (e) e.textContent = s.en;
  if (d) d.textContent = s.desc;
  if (x) x.textContent = s.example;
}

function selectPerfN(exp) {
  state.perfExp = exp;
  [6, 12, 16].forEach(function(v) {
    const b = document.getElementById('perf-btn-' + v);
    if (b) b.classList.toggle('is-active', v === exp);
  });

  const tLin = document.getElementById('perf-time-linear');
  const hLin = document.getElementById('perf-human-linear');
  const tSq = document.getElementById('perf-time-sqrt');
  const hSq = document.getElementById('perf-human-sqrt');
  const bar = document.getElementById('perf-bar-fast');
  const note = document.getElementById('perf-takeaway');

  if (exp === 6) {
    if (tLin) tLin.textContent = '0.001 s';
    if (hLin) hLin.textContent = '۱ میلی‌ثانیه (10^6 تکرار)';
    if (tSq) tSq.textContent = '0.000001 s';
    if (hSq) hSq.textContent = '۱ میکروثانیه (10^3 تکرار)';
    if (bar) bar.style.width = '4%';
    if (note) note.textContent = 'در اعداد کوچک (مثل تمرین‌های کلاسی) هر دو روش سریع به نظر می‌رسند و گلوگاه دیده نمی‌شود.';
  } else if (exp === 12) {
    if (tLin) tLin.textContent = '1000 s';
    if (hLin) hLin.textContent = 'حدود ۲۰ دقیقه (10^12 تکرار)';
    if (tSq) tSq.textContent = '0.001 s';
    if (hSq) hSq.textContent = 'یک هزارم ثانیه (10^6 تکرار)';
    if (bar) bar.style.width = '2%';
    if (note) note.textContent = 'برای N = 10^12 روش خطی حدود ۲۰ دقیقه و روش بهینه k*k <= N فقط ۰.۰۰۱ ثانیه طول می‌کشد.';
  } else {
    if (tLin) tLin.textContent = '10^7 s';
    if (hLin) hLin.textContent = 'حدود ۳.۸ ماه (10^16 تکرار)';
    if (tSq) tSq.textContent = '0.1 s';
    if (hSq) hSq.textContent = 'یک دهم ثانیه (10^8 تکرار)';
    if (bar) bar.style.width = '1.5%';
    if (note) note.textContent = 'برای N = 10^16 روش خطی ۳.۸ ماه زمان می‌برد اما روش بهینه در ۰.۱ ثانیه پاسخ می‌دهد (۱۰۰ میلیون برابر سریع‌تر).';
  }
}

/* ==========================================================================
   FLOWCHART WORKSPACE, ZOOM & EXECUTION ENGINE
   ========================================================================== */

function initLab(scenarioId) {
  stopPlay();
  currentModel = buildScenarioModel(scenarioId, state.inputs[scenarioId]);
  currentLabSteps = currentModel.steps;
  state.labStepIndex = 0;
  state.inspectedNodeId = null;

  renderLabControls(scenarioId);
  renderLabFrame();
}

function zoomIn() {
  state.zoom = Math.min(150, state.zoom + 15);
  applyZoom();
}

function zoomOut() {
  state.zoom = Math.max(75, state.zoom - 15);
  applyZoom();
}

function zoomFit() {
  state.zoom = 100;
  applyZoom();
}

function applyZoom() {
  const stage = document.getElementById('svg-stage');
  const lbl = document.getElementById('zoom-label');
  if (stage) stage.style.width = state.zoom + '%';
  if (lbl) lbl.textContent = toFa(state.zoom) + '٪';
}

function renderLabControls(s) {
  const presetsEl = document.getElementById('lab-presets');
  const inputsEl = document.getElementById('lab-inputs');
  if (!presetsEl || !inputsEl) return;
  const cfg = state.inputs[s];

  if (s === 'linear_avg') {
    presetsEl.innerHTML = `
      <button type="button" class="preset-btn ${cfg.a === 14 && cfg.b === 18 ? 'is-active' : ''}" onclick="labPreset('linear_avg', {a:14, b:18})">مثال ۱۴ و ۱۸</button>
      <button type="button" class="preset-btn ${cfg.a === 15 && cfg.b === 20 ? 'is-active' : ''}" onclick="labPreset('linear_avg', {a:15, b:20})">مثال ۱۵ و ۲۰</button>
    `;
    inputsEl.innerHTML = `
      <label class="inline-field"><span class="ltr">A</span><input class="inline-input" type="number" min="0" max="20" value="${cfg.a}" onchange="labInput('linear_avg','a',this.value)"></label>
      <label class="inline-field"><span class="ltr">B</span><input class="inline-input" type="number" min="0" max="20" value="${cfg.b}" onchange="labInput('linear_avg','b',this.value)"></label>
    `;
  } else if (s === 'branch_grade') {
    presetsEl.innerHTML = `
      <button type="button" class="preset-btn ${cfg.score === 14 ? 'is-active' : ''}" onclick="labPreset('branch_grade', {score:14})">قبول (۱۴)</button>
      <button type="button" class="preset-btn ${cfg.score === 7 ? 'is-active' : ''}" onclick="labPreset('branch_grade', {score:7})">مردود (۷)</button>
      <button type="button" class="preset-btn ${cfg.score === 10 ? 'is-active' : ''}" onclick="labPreset('branch_grade', {score:10})">مرزی (۱۰)</button>
    `;
    inputsEl.innerHTML = `
      <label class="inline-field">نمره<input class="inline-input" type="number" min="0" max="20" value="${cfg.score}" onchange="labInput('branch_grade','score',this.value)"></label>
    `;
  } else if (s === 'power') {
    presetsEl.innerHTML = `
      <button type="button" class="preset-btn ${cfg.mode === 'single' && cfg.m === 2 && cfg.n === 3 ? 'is-active' : ''}" onclick="labPreset('power', {mode:'single', m:2, n:3})">مثال <span class="ltr">2^3</span></button>
      <button type="button" class="preset-btn ${cfg.mode === 'series' ? 'is-active' : ''}" onclick="labPreset('power', {mode:'series', m:2, n:3})">سری <span class="ltr">2^0..2^3</span></button>
    `;
    inputsEl.innerHTML = `
      ${cfg.mode === 'single' ? `<label class="inline-field"><span class="ltr">M</span><input class="inline-input" type="number" min="1" max="6" value="${cfg.m}" onchange="labInput('power','m',this.value)"></label>` : ''}
      <label class="inline-field"><span class="ltr">N</span><input class="inline-input" type="number" min="0" max="8" value="${cfg.n}" onchange="labInput('power','n',this.value)"></label>
    `;
  } else if (s === 'rem') {
    presetsEl.innerHTML = `
      <button type="button" class="preset-btn ${cfg.n === 20 && cfg.m === 6 ? 'is-active' : ''}" onclick="labPreset('rem', {n:20, m:6})">مثال <span class="ltr">20 % 6</span></button>
      <button type="button" class="preset-btn ${cfg.n === 4 && cfg.m === 6 ? 'is-active' : ''}" onclick="labPreset('rem', {n:4, m:6})">حالت خاص <span class="ltr">4 % 6</span></button>
    `;
    inputsEl.innerHTML = `
      <label class="inline-field"><span class="ltr">N</span><input class="inline-input" type="number" min="0" max="60" value="${cfg.n}" onchange="labInput('rem','n',this.value)"></label>
      <label class="inline-field"><span class="ltr">M</span><input class="inline-input" type="number" min="1" max="30" value="${cfg.m}" onchange="labInput('rem','m',this.value)"></label>
    `;
  } else if (s === 'infinite') {
    presetsEl.innerHTML = `
      <button type="button" class="preset-btn ${cfg.n === 0 ? 'is-active' : ''}" onclick="labPreset('infinite', {n:0})">تله <span class="ltr">N = 0</span></button>
      <button type="button" class="preset-btn ${cfg.n === 3 ? 'is-active' : ''}" onclick="labPreset('infinite', {n:3})">ورودی سالم <span class="ltr">N = 3</span></button>
    `;
    inputsEl.innerHTML = `
      <label class="inline-field"><span class="ltr">N</span><input class="inline-input" type="number" min="-2" max="8" value="${cfg.n}" onchange="labInput('infinite','n',this.value)"></label>
    `;
  } else if (s === 'prime') {
    presetsEl.innerHTML = `
      <button type="button" class="preset-btn ${cfg.n === 7 && cfg.mode === 'optimized' ? 'is-active' : ''}" onclick="labPreset('prime', {n:7, mode:'optimized'})">اول (۷)</button>
      <button type="button" class="preset-btn ${cfg.n === 9 && cfg.mode === 'optimized' ? 'is-active' : ''}" onclick="labPreset('prime', {n:9, mode:'optimized'})">مرکب (۹)</button>
      <button type="button" class="preset-btn ${cfg.n === 1 && cfg.mode === 'buggy' ? 'is-active' : ''}" onclick="labPreset('prime', {n:1, mode:'buggy'})">تله N=1 (خام)</button>
      <button type="button" class="preset-btn ${cfg.n === 1 && cfg.mode === 'optimized' ? 'is-active' : ''}" onclick="labPreset('prime', {n:1, mode:'optimized'})">اصلاح N=1</button>
    `;
    inputsEl.innerHTML = `
      <label class="inline-field"><span class="ltr">N</span><input class="inline-input" type="number" min="1" max="97" value="${cfg.n}" onchange="labInput('prime','n',this.value)"></label>
    `;
  } else if (s === 'nested_primes') {
    presetsEl.innerHTML = `
      <button type="button" class="preset-btn ${cfg.m === 10 ? 'is-active' : ''}" onclick="labPreset('nested_primes', {m:10})">تا <span class="ltr">M = 10</span></button>
      <button type="button" class="preset-btn ${cfg.m === 15 ? 'is-active' : ''}" onclick="labPreset('nested_primes', {m:15})">تا <span class="ltr">M = 15</span></button>
    `;
    inputsEl.innerHTML = `
      <label class="inline-field"><span class="ltr">M</span><input class="inline-input" type="number" min="2" max="20" value="${cfg.m}" onchange="labInput('nested_primes','m',this.value)"></label>
    `;
  } else if (s === 'nested_pattern') {
    presetsEl.innerHTML = `
      <button type="button" class="preset-btn ${cfg.n === 4 ? 'is-active' : ''}" onclick="labPreset('nested_pattern', {n:4})">۴ سطر</button>
      <button type="button" class="preset-btn ${cfg.n === 5 ? 'is-active' : ''}" onclick="labPreset('nested_pattern', {n:5})">۵ سطر</button>
    `;
    inputsEl.innerHTML = `
      <label class="inline-field"><span class="ltr">N</span><input class="inline-input" type="number" min="1" max="6" value="${cfg.n}" onchange="labInput('nested_pattern','n',this.value)"></label>
    `;
  }
}

function renderLabFrame() {
  if (!currentModel || !currentLabSteps.length) return;
  const idx = state.labStepIndex;
  const step = currentLabSteps[idx];
  const curCourseStep = getCurrentStep();

  const visited = new Set();
  for (let i = 0; i <= idx; i++) visited.add(currentLabSteps[i].nodeId);

  renderFlowchartSVG(currentModel, step, visited);

  const counterEl = document.getElementById('lab-counter');
  if (counterEl) counterEl.textContent = `گام ${toFa(idx + 1)} از ${toFa(currentLabSteps.length)}`;

  const btnPrev = document.getElementById('btn-lab-prev');
  const btnNext = document.getElementById('btn-lab-next');
  if (btnPrev) btnPrev.disabled = idx <= 0;
  if (btnNext) btnNext.disabled = idx >= currentLabSteps.length - 1;

  /* Step explanation card */
  const cardEl = document.getElementById('lab-explain-card');
  const titleEl = document.getElementById('lab-step-title');
  const statusEl = document.getElementById('lab-step-status');
  const whatEl = document.getElementById('lab-step-what');
  const whyEl = document.getElementById('lab-step-why');

  const inspected = state.inspectedNodeId
    ? currentModel.nodes.find(function(n) { return n.id === state.inspectedNodeId; })
    : null;

  if (inspected && inspected.id !== step.nodeId) {
    if (titleEl) titleEl.textContent = `معرفی بلوک: ${inspected.label}`;
    if (statusEl) statusEl.textContent = 'بلوک انتخاب‌شده';
    if (whatEl) whatEl.textContent = inspected.role;
    if (whyEl) whyEl.textContent = 'برای ادامه اجرای الگوریتم، روی «گام بعدی» کلیک کنید.';
    if (cardEl) cardEl.className = 'inspector-card step-explain-card';
  } else {
    if (titleEl) titleEl.textContent = step.title;
    if (statusEl) {
      statusEl.textContent = step.isError ? 'هشدار حلقه بی‌نهایت' : (step.isDone ? 'نتیجه نهایی' : (state.isPlaying ? 'در حال اجرا' : 'در حال ردیابی'));
    }
    if (whatEl) whatEl.textContent = step.what;
    if (whyEl) {
      whyEl.textContent = step.isDone && curCourseStep && curCourseStep.finalMeaning
        ? `جمع‌بندی نتیجه: ${curCourseStep.finalMeaning}`
        : `چرا این مرحله لازم است؟ ${step.why}`;
    }
    if (cardEl) {
      cardEl.className = 'inspector-card step-explain-card' + (step.isError ? ' is-error' : (step.isDone ? ' is-done' : ''));
    }
  }

  /* Live Variable Snapshot Cards */
  const liveVarsEl = document.getElementById('live-vars-row');
  if (liveVarsEl) {
    liveVarsEl.innerHTML = currentModel.columns.map(function(col) {
      const val = step.vars[col.key];
      const changed = step.changedVars.indexOf(col.key) !== -1;
      return `
        <div class="var-tile${changed ? ' is-changed' : ''}">
          <span class="var-name">${esc(col.label)}</span>
          <span class="var-val tabular">${esc(String(val))}</span>
        </div>
      `;
    }).join('');
  }

  /* Execution History Trace Table */
  const thead = document.getElementById('trace-thead');
  const tbody = document.getElementById('trace-tbody');
  if (thead && tbody) {
    let th = '<tr><th>گام</th>';
    for (let c = 0; c < currentModel.columns.length; c++) th += `<th>${esc(currentModel.columns[c].label)}</th>`;
    th += '</tr>';
    thead.innerHTML = th;

    let tb = '';
    for (let r = 0; r <= idx; r++) {
      const st = currentLabSteps[r];
      tb += `<tr class="${r === idx ? 'is-current-row' : ''}"><td>${toFa(r + 1)}</td>`;
      for (let c = 0; c < currentModel.columns.length; c++) {
        const k = currentModel.columns[c].key;
        const ch = st.changedVars.indexOf(k) !== -1;
        tb += `<td class="${ch ? 'cell-changed' : ''}">${esc(String(st.vars[k]))}</td>`;
      }
      tb += '</tr>';
    }
    tbody.innerHTML = tb;
    const sc = document.getElementById('trace-scroll');
    if (sc) sc.scrollTop = sc.scrollHeight;
  }

  /* Synced Code Viewer */
  const codeEl = document.getElementById('code-viewer');
  if (codeEl) {
    const lines = state.codeLang === 'python' ? currentModel.pythonLines : currentModel.pseudoLines;
    codeEl.innerHTML = lines.map(function(line, i) {
      return `<div class="code-line${step.codeLine === i ? ' is-active-line' : ''}"><span>${esc(line)}</span></div>`;
    }).join('');
  }

  /* Output Panel */
  const consoleEl = document.getElementById('console-output');
  if (consoleEl) {
    if (!step.outputLines.length) {
      consoleEl.textContent = '(هنوز خروجی چاپ نشده است)';
    } else if (curCourseStep && curCourseStep.scenario === 'nested_pattern') {
      consoleEl.textContent = step.outputLines.join('\n');
    } else {
      consoleEl.textContent = step.outputLines.join('  |  ');
    }
  }
}

function renderFlowchartSVG(model, step, visitedSet) {
  const stage = document.getElementById('svg-stage');
  if (!stage) return;

  const nodeMap = {};
  for (let i = 0; i < model.nodes.length; i++) nodeMap[model.nodes[i].id] = model.nodes[i];

  const defs = `
    <defs>
      <marker id="arr-default" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#94a3b8"/></marker>
      <marker id="arr-visited" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#64748b"/></marker>
      <marker id="arr-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#0e7490"/></marker>
      <marker id="arr-yes" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#15803d"/></marker>
      <marker id="arr-no" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#be123c"/></marker>
    </defs>
  `;

  let edgesSvg = '';
  for (let i = 0; i < model.edges.length; i++) {
    const e = model.edges[i];
    const isIn = step && step.edgeId === e.id;
    const isOut = step && step.chosenOutEdgeId === e.id;
    let cls = 'fc-edge';
    let marker = 'url(#arr-default)';
    if (isOut) {
      cls += step.branchTaken === 'yes' ? ' is-chosen-yes' : ' is-chosen-no';
      marker = step.branchTaken === 'yes' ? 'url(#arr-yes)' : 'url(#arr-no)';
    } else if (isIn) {
      cls += ' is-active';
      marker = 'url(#arr-active)';
    } else if (visitedSet.has(e.from) && visitedSet.has(e.to)) {
      cls += ' is-visited';
      marker = 'url(#arr-visited)';
    }
    edgesSvg += `<path class="${cls}" d="${e.d}" marker-end="${marker}"/>`;
    if (e.label) {
      const lblCls = 'fc-edge-label' + (isOut ? (step.branchTaken === 'yes' ? ' is-yes' : ' is-no') : '');
      edgesSvg += `<rect class="fc-edge-label-bg" x="${e.lx - 16}" y="${e.ly - 10}" width="32" height="20" rx="4"/>`;
      edgesSvg += `<text class="${lblCls}" x="${e.lx}" y="${e.ly}">${e.label}</text>`;
    }
  }

  let nodesSvg = '';
  for (let i = 0; i < model.nodes.length; i++) {
    const n = model.nodes[i];
    const isActive = step && step.nodeId === n.id;
    const isErr = isActive && step.isError;
    const isVis = !isActive && visitedSet.has(n.id);
    let cls = 'fc-node';
    if (isActive) cls += ' is-active';
    if (isErr) cls += ' is-error-node';
    if (isVis) cls += ' is-visited';

    let shape = '';
    if (n.type === 'oval') {
      shape = `<rect class="fc-shape" x="${n.x - n.w / 2}" y="${n.y - n.h / 2}" width="${n.w}" height="${n.h}" rx="${n.h / 2}"/>`;
    } else if (n.type === 'io') {
      shape = `<polygon class="fc-shape" points="${n.x - n.w / 2 + 12},${n.y - n.h / 2} ${n.x + n.w / 2},${n.y - n.h / 2} ${n.x + n.w / 2 - 12},${n.y + n.h / 2} ${n.x - n.w / 2},${n.y + n.h / 2}"/>`;
    } else if (n.type === 'process') {
      shape = `<rect class="fc-shape" x="${n.x - n.w / 2}" y="${n.y - n.h / 2}" width="${n.w}" height="${n.h}" rx="5"/>`;
    } else if (n.type === 'block') {
      const bx = n.x - n.w / 2, by = n.y - n.h / 2;
      shape = `<rect class="fc-shape" x="${bx}" y="${by}" width="${n.w}" height="${n.h}" rx="4"/>` +
        `<line x1="${bx + 10}" y1="${by}" x2="${bx + 10}" y2="${by + n.h}" stroke="${isActive ? '#0e7490' : '#334155'}" stroke-width="1.8"/>` +
        `<line x1="${bx + n.w - 10}" y1="${by}" x2="${bx + n.w - 10}" y2="${by + n.h}" stroke="${isActive ? '#0e7490' : '#334155'}" stroke-width="1.8"/>`;
    } else if (n.type === 'diamond') {
      shape = `<polygon class="fc-shape" points="${n.x},${n.y - n.h / 2} ${n.x + n.w / 2},${n.y} ${n.x},${n.y + n.h / 2} ${n.x - n.w / 2},${n.y}"/>`;
    } else if (n.type === 'connector') {
      shape = `<circle class="fc-shape" cx="${n.x}" cy="${n.y}" r="${n.r || 16}"/>`;
    }

    const txtCls = n.ltr ? 'fc-text fc-text-ltr' : 'fc-text';
    nodesSvg += `<g class="${cls}" onclick="labInspectNode('${n.id}')" role="button" tabindex="0" aria-label="${esc(n.label)}">${shape}<text class="${txtCls}" x="${n.x}" y="${n.y}">${esc(n.label)}</text></g>`;
  }

  let pointerSvg = '';
  if (step && nodeMap[step.nodeId]) {
    const an = nodeMap[step.nodeId];
    const hw = an.type === 'connector' ? (an.r || 16) : an.w / 2;
    pointerSvg = `
      <g class="fc-pointer" transform="translate(${an.x + hw + 8}, ${an.y})">
        <polygon class="${step.isError ? 'fc-pointer-badge is-error' : 'fc-pointer-badge'}" points="0,0 10,-10 68,-10 68,10 10,10"/>
        <text class="fc-pointer-text" x="39" y="0">در حال اجرا</text>
      </g>
    `;
  }

  stage.innerHTML = `<svg viewBox="${model.viewBox}" role="img" aria-label="نمودار فلوچارت تعاملی">${defs}${edgesSvg}${nodesSvg}${pointerSvg}</svg>`;
}

function labPreset(s, obj) {
  state.inputs[s] = Object.assign({}, state.inputs[s], obj);
  initLab(s);
}

function labInput(s, field, val) {
  state.inputs[s][field] = field === 'mode' ? val : Number(val);
  initLab(s);
}

function labInspectNode(id) {
  state.inspectedNodeId = state.inspectedNodeId === id ? null : id;
  renderLabFrame();
}

function setLabTab(tab) {
  state.labTab = tab;
  const tBtn = document.getElementById('mtab-trace');
  const cBtn = document.getElementById('mtab-code');
  const tPan = document.getElementById('panel-trace');
  const cPan = document.getElementById('panel-code');
  if (tBtn) tBtn.classList.toggle('is-active', tab === 'trace');
  if (cBtn) cBtn.classList.toggle('is-active', tab === 'code');
  if (tPan) tPan.style.display = tab === 'trace' ? '' : 'none';
  if (cPan) cPan.style.display = tab === 'code' ? '' : 'none';
}

function setCodeLang(lang) {
  state.codeLang = lang;
  const p = document.getElementById('cl-pseudo');
  const py = document.getElementById('cl-python');
  if (p) p.classList.toggle('is-active', lang === 'pseudo');
  if (py) py.classList.toggle('is-active', lang === 'python');
  renderLabFrame();
}

function labStepNext() {
  state.inspectedNodeId = null;
  if (state.labStepIndex < currentLabSteps.length - 1) {
    state.labStepIndex++;
    renderLabFrame();
  } else {
    stopPlay();
  }
}

function labStepPrev() {
  stopPlay();
  state.inspectedNodeId = null;
  if (state.labStepIndex > 0) {
    state.labStepIndex--;
    renderLabFrame();
  }
}

function labReset() {
  stopPlay();
  state.inspectedNodeId = null;
  state.labStepIndex = 0;
  renderLabFrame();
}

function labTogglePlay() {
  if (state.isPlaying) {
    stopPlay();
  } else {
    if (state.labStepIndex >= currentLabSteps.length - 1) state.labStepIndex = 0;
    state.isPlaying = true;
    state.inspectedNodeId = null;
    updatePlayLabel();
    renderLabFrame();
    state.playTimer = setInterval(function() {
      if (state.labStepIndex < currentLabSteps.length - 1) {
        state.labStepIndex++;
        renderLabFrame();
      } else {
        stopPlay();
      }
    }, state.playSpeed);
  }
}

function stopPlay() {
  if (state.playTimer) {
    clearInterval(state.playTimer);
    state.playTimer = null;
  }
  state.isPlaying = false;
  updatePlayLabel();
}

function updatePlayLabel() {
  const btn = document.getElementById('btn-lab-play');
  if (btn) btn.textContent = state.isPlaying ? 'توقف اجرا' : 'اجرای خودکار';
}

function changeSpeed(val) {
  state.playSpeed = Number(val) || 650;
  if (state.isPlaying) {
    stopPlay();
    labTogglePlay();
  }
}

/* Init */
document.addEventListener('DOMContentLoaded', function() {
  loadState();
  render();
});
