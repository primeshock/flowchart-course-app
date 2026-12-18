/* ==========================================================================
   FLOWCHART SIMULATION ENGINE — 8 Interactive Scenarios with Live Code Sync
   ========================================================================== */

function clampInt(val, min, max, fallback) {
  const n = parseInt(val, 10);
  if (isNaN(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function buildScenarioModel(scenarioId, cfg) {
  if (scenarioId === 'linear_avg') return buildLinearAvgScenario(cfg);
  if (scenarioId === 'branch_grade') return buildBranchGradeScenario(cfg);
  if (scenarioId === 'power') return buildPowerScenario(cfg);
  if (scenarioId === 'rem') return buildRemScenario(cfg);
  if (scenarioId === 'infinite') return buildInfiniteScenario(cfg);
  if (scenarioId === 'prime') return buildPrimeScenario(cfg);
  if (scenarioId === 'nested_primes') return buildNestedPrimesScenario(cfg);
  if (scenarioId === 'nested_pattern') return buildNestedPatternScenario(cfg);
  return buildLinearAvgScenario(cfg);
}

/* 1. LINEAR SEQUENCE: Average of Two Numbers (Lesson 1) */
function buildLinearAvgScenario(cfg) {
  const aVal = clampInt(cfg.a, 0, 20, 14);
  const bVal = clampInt(cfg.b, 0, 20, 18);

  const nodes = [
    { id: 'start', type: 'oval', x: 310, y: 42, w: 140, h: 42, label: 'شروع (Start)', ltr: false, role: 'نقطه آغازین الگوریتم خطی.' },
    { id: 'read', type: 'io', x: 310, y: 122, w: 174, h: 44, label: 'Read A, B', ltr: true, role: 'دریافت دو عدد A و B از کاربر.' },
    { id: 'sum', type: 'process', x: 310, y: 204, w: 176, h: 44, label: 'S <- A + B', ltr: true, role: 'جمع کردن دو عدد و ذخیره در متغیر S.' },
    { id: 'avg', type: 'process', x: 310, y: 286, w: 176, h: 44, label: 'avg <- S / 2', ltr: true, role: 'تقسیم مجموع بر ۲ برای به‌دست آوردن میانگین.' },
    { id: 'print', type: 'io', x: 310, y: 368, w: 164, h: 44, label: 'Print avg', ltr: true, role: 'چاپ مقدار نهایی میانگین روی خروجی.' },
    { id: 'end', type: 'oval', x: 310, y: 448, w: 140, h: 42, label: 'پایان (End)', ltr: false, role: 'خاتمه اجرای الگوریتم.' }
  ];

  const edges = [
    { id: 'e_1', from: 'start', to: 'read', d: 'M 310 63 L 310 100' },
    { id: 'e_2', from: 'read', to: 'sum', d: 'M 310 144 L 310 182' },
    { id: 'e_3', from: 'sum', to: 'avg', d: 'M 310 226 L 310 264' },
    { id: 'e_4', from: 'avg', to: 'print', d: 'M 310 308 L 310 346' },
    { id: 'e_5', from: 'print', to: 'end', d: 'M 310 390 L 310 427' }
  ];

  const pseudoLines = [
    'Start',
    'Read A, B',
    'S <- A + B',
    'avg <- S / 2',
    'Print avg',
    'End'
  ];

  const pythonLines = [
    '# شروع برنامه',
    'A, B = int(input()), int(input())',
    'S = A + B',
    'avg = S / 2',
    'print(avg)',
    '# پایان برنامه'
  ];

  const steps = [];
  let A = null, B = null, S = null, avg = null;
  const out = [];

  function pushStep(opts) {
    steps.push({
      nodeId: opts.nodeId,
      edgeId: opts.edgeId || null,
      chosenOutEdgeId: null,
      branchTaken: null,
      codeLine: opts.codeLine,
      vars: {
        A: A === null ? '-' : A,
        B: B === null ? '-' : B,
        S: S === null ? '-' : S,
        avg: avg === null ? '-' : avg
      },
      changedVars: opts.changedVars || [],
      outputLines: out.slice(),
      title: opts.title,
      what: opts.what,
      why: opts.why,
      isDone: !!opts.isDone,
      isError: false
    });
  }

  pushStep({
    nodeId: 'start',
    codeLine: 0,
    title: 'شروع الگوریتم میانگین',
    what: 'اجرا از نقطه Start آغاز می‌شود؛ هنوز هیچ متغیری در حافظه مقدار نگرفته است.',
    why: 'هر فلوچارت یک نقطه ورود مشخص دارد تا ترتیب گام‌ها از آنجا دنبال شود.'
  });

  A = aVal;
  B = bVal;
  pushStep({
    nodeId: 'read',
    edgeId: 'e_1',
    codeLine: 1,
    changedVars: ['A', 'B'],
    title: `دریافت ورودی‌ها: A = ${A}, B = ${B}`,
    what: `دو عدد ${A} و ${B} در متغیرهای A و B ذخیره شدند.`,
    why: 'پیش از انجام هر محاسبه‌ای، داده‌های اولیه باید با متوازی‌الاضلاع Read خوانده شوند.'
  });

  S = A + B;
  pushStep({
    nodeId: 'sum',
    edgeId: 'e_2',
    codeLine: 2,
    changedVars: ['S'],
    title: `محاسبه مجموع: S <- ${A} + ${B}`,
    what: `مجموع دو عدد برابر ${S} شد و در متغیر S قرار گرفت.`,
    why: 'ترتیب اجرا مهم است: اول باید جمع انجام شود تا در مرحله بعد تقسیم بر ۲ ممکن باشد.'
  });

  avg = Number((S / 2).toFixed(2));
  pushStep({
    nodeId: 'avg',
    edgeId: 'e_3',
    codeLine: 3,
    changedVars: ['avg'],
    title: `محاسبه میانگین: avg <- ${S} / 2`,
    what: `مقدار S بر ۲ تقسیم شد و میانگین برابر ${avg} به دست آمد.`,
    why: 'اگر این بلوک قبل از S <- A + B قرار می‌گرفت، مقدار S هنوز مشخص نبود!'
  });

  out.push(String(avg));
  pushStep({
    nodeId: 'print',
    edgeId: 'e_4',
    codeLine: 4,
    title: `چاپ نتیجه: ${avg}`,
    what: `مقدار نهایی avg (${avg}) روی خروجی چاپ شد.`,
    why: 'نتیجه محاسبه باید به کاربر نمایش داده شود.'
  });

  pushStep({
    nodeId: 'end',
    edgeId: 'e_5',
    codeLine: 5,
    title: 'پایان الگوریتم',
    what: 'الگوریتم خطی با موفقیت به پایان رسید.',
    why: 'ساختار خطی ساده‌ترین شکل الگوریتم است: هر بلوک دقیقاً یک بار از بالا به پایین اجرا می‌شود.',
    isDone: true
  });

  return {
    viewBox: '0 0 660 495',
    nodes,
    edges,
    pseudoLines,
    pythonLines,
    columns: [
      { key: 'A', label: 'A' },
      { key: 'B', label: 'B' },
      { key: 'S', label: 'S' },
      { key: 'avg', label: 'avg' }
    ],
    steps
  };
}

/* 2. DECISION / BRANCHING: Pass or Fail Grade (Lesson 3) */
function buildBranchGradeScenario(cfg) {
  const scoreVal = clampInt(cfg.score, 0, 20, 14);

  const nodes = [
    { id: 'start', type: 'oval', x: 310, y: 40, w: 140, h: 42, label: 'شروع (Start)', ltr: false, role: 'شروع بررسی قبولی نمره دانشجو.' },
    { id: 'read', type: 'io', x: 310, y: 118, w: 170, h: 44, label: 'Read score', ltr: true, role: 'خواندن نمره دانشجو از ورودی.' },
    { id: 'cond', type: 'diamond', x: 310, y: 222, w: 184, h: 74, label: 'score >= 10 ?', ltr: true, role: 'لوزی تصمیم: بررسی شرط قبولی (نمره حداقل ۱۰).' },
    { id: 'p_pass', type: 'io', x: 500, y: 332, w: 152, h: 44, label: 'چاپ «قبول»', ltr: false, role: 'شاخه «بله»: چاپ پیام قبولی.' },
    { id: 'p_fail', type: 'io', x: 120, y: 332, w: 152, h: 44, label: 'چاپ «مردود»', ltr: false, role: 'شاخه «خیر»: چاپ پیام مردودی.' },
    { id: 'end', type: 'oval', x: 310, y: 432, w: 140, h: 42, label: 'پایان (End)', ltr: false, role: 'هر دو شاخه در نهایت به نقطه پایان واحد می‌رسند.' }
  ];

  const edges = [
    { id: 'e_start_read', from: 'start', to: 'read', d: 'M 310 61 L 310 96' },
    { id: 'e_read_cond', from: 'read', to: 'cond', d: 'M 310 140 L 310 185' },
    { id: 'e_cond_yes', from: 'cond', to: 'p_pass', d: 'M 402 222 L 500 222 L 500 310', label: 'بله', branch: 'yes', lx: 462, ly: 208 },
    { id: 'e_cond_no', from: 'cond', to: 'p_fail', d: 'M 218 222 L 120 222 L 120 310', label: 'خیر', branch: 'no', lx: 160, ly: 208 },
    { id: 'e_pass_end', from: 'p_pass', to: 'end', d: 'M 500 354 L 500 432 L 380 432' },
    { id: 'e_fail_end', from: 'p_fail', to: 'end', d: 'M 120 354 L 120 432 L 240 432' }
  ];

  const pseudoLines = [
    'Start',
    'Read score',
    'If score >= 10 Then',
    '    Print "قبول"',
    'Else',
    '    Print "مردود"',
    'End'
  ];

  const pythonLines = [
    '# شروع برنامه',
    'score = int(input())',
    'if score >= 10:',
    '    print("قبول")',
    'else:',
    '    print("مردود")',
    '# پایان برنامه'
  ];

  const steps = [];
  let score = null;
  let result = '-';
  const out = [];

  function pushStep(opts) {
    steps.push({
      nodeId: opts.nodeId,
      edgeId: opts.edgeId || null,
      chosenOutEdgeId: opts.chosenOutEdgeId || null,
      branchTaken: opts.branchTaken || null,
      codeLine: opts.codeLine,
      vars: { score: score === null ? '-' : score, status: result },
      changedVars: opts.changedVars || [],
      outputLines: out.slice(),
      title: opts.title,
      what: opts.what,
      why: opts.why,
      isDone: !!opts.isDone,
      isError: false
    });
  }

  pushStep({
    nodeId: 'start',
    codeLine: 0,
    title: 'شروع بررسی وضعیت نمره',
    what: 'اجرا آغاز می‌شود تا بر اساس نمره ورودی یکی از دو مسیر «قبول» یا «مردود» انتخاب شود.',
    why: 'در الگوریتم‌های شرطی، مسیر اجرا به داده ورودی وابسته است.'
  });

  score = scoreVal;
  pushStep({
    nodeId: 'read',
    edgeId: 'e_start_read',
    codeLine: 1,
    changedVars: ['score'],
    title: `خواندن نمره: score = ${score}`,
    what: `مقدار score برابر ${score} وارد شد.`,
    why: 'این عدد در لوزی تصمیم با حد نصاب ۱۰ مقایسه خواهد شد.'
  });

  const passed = score >= 10;
  pushStep({
    nodeId: 'cond',
    edgeId: 'e_read_cond',
    chosenOutEdgeId: passed ? 'e_cond_yes' : 'e_cond_no',
    branchTaken: passed ? 'yes' : 'no',
    codeLine: 2,
    title: `تصمیم‌گیری: آیا score >= 10 است؟ (${score} >= 10)`,
    what: passed
      ? `شرط ${score} >= 10 درست است ← مسیر سبز «بله» انتخاب می‌شود و شاخه «خیر» اصلاً اجرا نخواهد شد.`
      : `شرط ${score} >= 10 نادرست است ← مسیر قرمز «خیر» انتخاب می‌شود و شاخه «بله» اصلاً اجرا نخواهد شد.`,
    why: 'لوزی شرط دقیقاً یک خروجی را فعال می‌کند؛ هرگز هر دو شاخه با هم اجرا نمی‌شوند.'
  });

  if (passed) {
    result = 'قبول';
    out.push('قبول');
    pushStep({
      nodeId: 'p_pass',
      edgeId: 'e_cond_yes',
      codeLine: 3,
      changedVars: ['status'],
      title: 'اجرای شاخه بله: چاپ «قبول»',
      what: 'عبارت «قبول» روی صفحه نمایش چاپ شد.',
      why: 'چون شرط برقرار بود، تنها این شاخه اجرا شد.'
    });
    pushStep({
      nodeId: 'end',
      edgeId: 'e_pass_end',
      codeLine: 6,
      title: 'پایان الگوریتم',
      what: 'جریان اجرا پس از پایان شاخه بله به بلوک End رسید.',
      why: 'تمام شاخه‌های انشعاب باید در ادامه به یک مسیر منظم و نقطه پایان برسند.',
      isDone: true
    });
  } else {
    result = 'مردود';
    out.push('مردود');
    pushStep({
      nodeId: 'p_fail',
      edgeId: 'e_cond_no',
      codeLine: 5,
      changedVars: ['status'],
      title: 'اجرای شاخه خیر: چاپ «مردود»',
      what: 'عبارت «مردود» روی صفحه نمایش چاپ شد.',
      why: 'چون نمره کمتر از ۱۰ بود، مسیر جایگزین (Else) اجرا شد.'
    });
    pushStep({
      nodeId: 'end',
      edgeId: 'e_fail_end',
      codeLine: 6,
      title: 'پایان الگوریتم',
      what: 'جریان اجرا پس از پایان شاخه خیر به بلوک End رسید.',
      why: 'خاتمه منظم الگوریتم انشعابی.',
      isDone: true
    });
  }

  return {
    viewBox: '0 0 700 480',
    nodes,
    edges,
    pseudoLines,
    pythonLines,
    columns: [
      { key: 'score', label: 'score' },
      { key: 'status', label: 'نتیجه' }
    ],
    steps
  };
}

/* 3. POWER LOOP: M^N and 2^0..2^N Series (Lesson 4) */
function buildPowerScenario(cfg) {
  const nVal = clampInt(cfg.n, 0, 8, 3);
  const isSeries = cfg.mode === 'series';
  const mVal = isSeries ? 2 : clampInt(cfg.m, 1, 6, 2);

  let nodes, edges, pseudoLines, pythonLines;
  if (!isSeries) {
    nodes = [
      { id: 'start', type: 'oval', x: 310, y: 38, w: 136, h: 42, label: 'شروع (Start)', ltr: false, role: 'نقطه ورود به الگوریتم محاسبه توان M^N.' },
      { id: 'read', type: 'io', x: 310, y: 108, w: 168, h: 44, label: 'Read M, N', ltr: true, role: 'دریافت پایه (M) و توان (N) از کاربر.' },
      { id: 'init', type: 'process', x: 310, y: 178, w: 156, h: 44, label: 'p <- 1', ltr: true, role: 'مقداردهی اولیه حاصل‌ضرب با ۱ (عضو خنثی ضرب).' },
      { id: 'cond', type: 'diamond', x: 310, y: 274, w: 168, h: 72, label: 'N = 0 ?', ltr: true, role: 'بررسی اتمام تعداد ضرب‌ها: آیا شمارنده N به صفر رسیده است؟' },
      { id: 'mul', type: 'process', x: 310, y: 382, w: 164, h: 44, label: 'p <- p * M', ltr: true, role: 'ضرب مقدار فعلی p در پایه M و ذخیره نتیجه جدید در p.' },
      { id: 'dec', type: 'process', x: 310, y: 454, w: 164, h: 44, label: 'N <- N - 1', ltr: true, role: 'کاهش شمارنده توان به اندازه یک واحد پس از هر بار ضرب.' },
      { id: 'print', type: 'io', x: 515, y: 382, w: 156, h: 44, label: 'Print p', ltr: true, role: 'چاپ نتیجه نهایی M^N پس از پایان حلقه.' },
      { id: 'end', type: 'oval', x: 515, y: 454, w: 136, h: 42, label: 'پایان (End)', ltr: false, role: 'خاتمه اجرای الگوریتم.' }
    ];
    edges = [
      { id: 'e_start_read', from: 'start', to: 'read', d: 'M 310 59 L 310 86' },
      { id: 'e_read_init', from: 'read', to: 'init', d: 'M 310 130 L 310 156' },
      { id: 'e_init_cond', from: 'init', to: 'cond', d: 'M 310 200 L 310 238' },
      { id: 'e_cond_yes', from: 'cond', to: 'print', d: 'M 394 274 L 515 274 L 515 360', label: 'بله', branch: 'yes', lx: 465, ly: 261 },
      { id: 'e_print_end', from: 'print', to: 'end', d: 'M 515 404 L 515 433' },
      { id: 'e_cond_no', from: 'cond', to: 'mul', d: 'M 310 310 L 310 360', label: 'خیر', branch: 'no', lx: 332, ly: 334 },
      { id: 'e_mul_dec', from: 'mul', to: 'dec', d: 'M 310 404 L 310 432' },
      { id: 'e_dec_cond', from: 'dec', to: 'cond', d: 'M 228 454 L 118 454 L 118 274 L 226 274' }
    ];
    pseudoLines = [
      'Start',
      'Read M, N',
      'p <- 1',
      'While N != 0 Do',
      '    p <- p * M',
      '    N <- N - 1',
      'Print p',
      'End'
    ];
    pythonLines = [
      '# محاسبه توان M به توان N',
      'M, N = int(input()), int(input())',
      'p = 1',
      'while N != 0:',
      '    p = p * M',
      '    N = N - 1',
      'print(p)',
      '# پایان'
    ];
  } else {
    nodes = [
      { id: 'start', type: 'oval', x: 310, y: 36, w: 136, h: 40, label: 'شروع (Start)', ltr: false, role: 'آغاز الگوریتم چاپ تمام توان‌های ۲ از 2^0 تا 2^N.' },
      { id: 'read', type: 'io', x: 310, y: 102, w: 164, h: 42, label: 'Read N', ltr: true, role: 'دریافت بیشترین توان (N) از کاربر.' },
      { id: 'init', type: 'process', x: 310, y: 168, w: 156, h: 42, label: 'p <- 1', ltr: true, role: 'شروع از اولین توان یعنی 2^0 = 1.' },
      { id: 'print', type: 'io', x: 310, y: 238, w: 156, h: 42, label: 'Print p', ltr: true, role: 'چاپ توان فعلی در هر دور حلقه (اینجا ترتیب چاپ سری را می‌سازد).' },
      { id: 'cond', type: 'diamond', x: 310, y: 326, w: 166, h: 68, label: 'N = 0 ?', ltr: true, role: 'آیا آخرین توان (2^N) چاپ شده است؟' },
      { id: 'mul', type: 'process', x: 310, y: 424, w: 164, h: 42, label: 'p <- p * 2', ltr: true, role: 'محاسبه توان بعدی ۲ با دوبرابر کردن p.' },
      { id: 'dec', type: 'process', x: 310, y: 492, w: 164, h: 42, label: 'N <- N - 1', ltr: true, role: 'کاهش یک واحدی شمارنده باقی‌مانده.' },
      { id: 'end', type: 'oval', x: 515, y: 326, w: 136, h: 42, label: 'پایان (End)', ltr: false, role: 'توقف پس از چاپ 2^N.' }
    ];
    edges = [
      { id: 'e_start_read', from: 'start', to: 'read', d: 'M 310 56 L 310 81' },
      { id: 'e_read_init', from: 'read', to: 'init', d: 'M 310 123 L 310 147' },
      { id: 'e_init_print', from: 'init', to: 'print', d: 'M 310 189 L 310 217' },
      { id: 'e_print_cond', from: 'print', to: 'cond', d: 'M 310 259 L 310 292' },
      { id: 'e_cond_yes', from: 'cond', to: 'end', d: 'M 393 326 L 447 326', label: 'بله', branch: 'yes', lx: 418, ly: 312 },
      { id: 'e_cond_no', from: 'cond', to: 'mul', d: 'M 310 360 L 310 403', label: 'خیر', branch: 'no', lx: 332, ly: 380 },
      { id: 'e_mul_dec', from: 'mul', to: 'dec', d: 'M 310 445 L 310 471' },
      { id: 'e_dec_print', from: 'dec', to: 'print', d: 'M 228 492 L 118 492 L 118 238 L 232 238' }
    ];
    pseudoLines = [
      'Start',
      'Read N',
      'p <- 1',
      'Loop: Print p',
      '    If N = 0 Then Break',
      '    p <- p * 2',
      '    N <- N - 1',
      'End'
    ];
    pythonLines = [
      '# چاپ سری توان‌های ۲',
      'N = int(input())',
      'p = 1',
      'while True: print(p)',
      '    if N == 0: break',
      '    p = p * 2',
      '    N = N - 1',
      '# پایان'
    ];
  }

  const steps = [];
  let p = null, N = null, M = null;
  const out = [];

  function pushStep(opts) {
    steps.push({
      nodeId: opts.nodeId,
      edgeId: opts.edgeId || null,
      chosenOutEdgeId: opts.chosenOutEdgeId || null,
      branchTaken: opts.branchTaken || null,
      codeLine: opts.codeLine,
      vars: { M: M === null ? '-' : M, N: N === null ? '-' : N, p: p === null ? '-' : p },
      changedVars: opts.changedVars || [],
      outputLines: out.slice(),
      title: opts.title,
      what: opts.what,
      why: opts.why,
      isDone: !!opts.isDone,
      isError: false
    });
  }

  pushStep({
    nodeId: 'start',
    codeLine: 0,
    title: 'شروع الگوریتم توان',
    what: 'اجرای فلوچارت از نقطه شروع آغاز می‌شود؛ هنوز متغیری مقداردهی نشده است.',
    why: 'هر الگوریتم یک نقطه ورود مشخص دارد تا پوینتر اجرا از آن حرکت کند.'
  });

  M = mVal;
  N = nVal;
  pushStep({
    nodeId: 'read',
    edgeId: 'e_start_read',
    codeLine: 1,
    changedVars: ['M', 'N'],
    title: isSeries ? `خواندن N = ${N}` : `خواندن M = ${M} و N = ${N}`,
    what: isSeries ? `مقدار N = ${N} از ورودی دریافت و در حافظه ذخیره شد.` : `پایه M = ${M} و توان N = ${N} از کاربر خوانده شد.`,
    why: 'ورودی متوازی‌الاضلاع داده‌های اولیه مسئله را از کاربر به حافظه برنامه می‌آورد.'
  });

  p = 1;
  pushStep({
    nodeId: 'init',
    edgeId: 'e_read_init',
    codeLine: 2,
    changedVars: ['p'],
    title: 'مقداردهی اولیه p <- 1',
    what: `مقدار متغیر p برابر ۱ قرار گرفت (معادل ${M}^0 = 1).`,
    why: 'قبل از شروع حلقه ضرب، متغیر انباشته‌ساز باید برابر عضو خنثی ضرب یعنی ۱ باشد.'
  });

  if (!isSeries) {
    let prevEdge = 'e_init_cond';
    while (true) {
      const isZero = N === 0;
      pushStep({
        nodeId: 'cond',
        edgeId: prevEdge,
        chosenOutEdgeId: isZero ? 'e_cond_yes' : 'e_cond_no',
        branchTaken: isZero ? 'yes' : 'no',
        codeLine: 3,
        title: 'بررسی شرط حلقه: آیا N = 0 است؟',
        what: isZero
          ? 'در حال حاضر N = 0 است، پس شرط N = 0 درست است ← مسیر «بله» برای خروج از حلقه انتخاب می‌شود.'
          : `در حال حاضر N = ${N} است، پس N = 0 نادرست است ← مسیر «خیر» انتخاب و یک ضرب دیگر انجام می‌شود.`,
        why: 'این شرط کنترل می‌کند که پایه M دقیقاً N بار در p ضرب شود.'
      });

      if (isZero) {
        out.push(String(p));
        pushStep({
          nodeId: 'print',
          edgeId: 'e_cond_yes',
          codeLine: 6,
          title: `چاپ نتیجه نهایی: ${p}`,
          what: `مقدار نهایی p = ${p} (برابر ${mVal}^${nVal}) روی خروجی چاپ شد.`,
          why: 'چون Print p بیرون از حلقه قرار دارد، فقط نتیجه نهایی پس از پایان تمام ضرب‌ها یک‌بار چاپ می‌شود.'
        });
        pushStep({
          nodeId: 'end',
          edgeId: 'e_print_end',
          codeLine: 7,
          title: 'پایان الگوریتم',
          what: 'اجرای الگوریتم با موفقیت به پایان رسید.',
          why: 'بلوک پایان، توقف کامل برنامه را نشان می‌دهد.',
          isDone: true
        });
        break;
      }

      p = p * M;
      pushStep({
        nodeId: 'mul',
        edgeId: 'e_cond_no',
        codeLine: 4,
        changedVars: ['p'],
        title: 'ضرب در پایه: p <- p * M',
        what: `مقدار قبلی p در M (${M}) ضرب شد و p جدید برابر ${p} گردید.`,
        why: 'هر بار اجرای این بلوک، یک توان به حاصل p اضافه می‌کند.'
      });

      N = N - 1;
      pushStep({
        nodeId: 'dec',
        edgeId: 'e_mul_dec',
        codeLine: 5,
        changedVars: ['N'],
        title: 'کاهش شمارنده: N <- N - 1',
        what: `یک واحد از N کم شد؛ مقدار جدید N برابر ${N} است.`,
        why: 'اگر N را کاهش ندهیم، شرط N = 0 هیچ‌وقت برقرار نمی‌شود و حلقه تا ابد ادامه می‌یابد.'
      });
      prevEdge = 'e_dec_cond';
    }
  } else {
    let prevEdge = 'e_init_print';
    while (true) {
      out.push(String(p));
      pushStep({
        nodeId: 'print',
        edgeId: prevEdge,
        codeLine: 3,
        title: `چاپ توان فعلی: ${p}`,
        what: `مقدار فعلی p = ${p} به خروجی اضافه شد.`,
        why: 'قرار گرفتن Print p در ابتدای حلقه باعث می‌شود از 2^0 = 1 تا 2^N همه مقادیر میانی چاپ شوند.'
      });

      const isZero = N === 0;
      pushStep({
        nodeId: 'cond',
        edgeId: 'e_print_cond',
        chosenOutEdgeId: isZero ? 'e_cond_yes' : 'e_cond_no',
        branchTaken: isZero ? 'yes' : 'no',
        codeLine: 4,
        title: 'بررسی شرط پایان: آیا N = 0 است؟',
        what: isZero
          ? `N به ۰ رسیده است و آخرین توان یعنی 2^${nVal} چاپ شده ← مسیر «بله» به پایان می‌رود.`
          : `هنوز N = ${N} باقی مانده است ← مسیر «خیر» برای محاسبه توان بعدی انتخاب می‌شود.`,
        why: 'چون Print قبل از شرط قرار دارد، برای N = 0 نیز یک‌بار چاپ انجام شده و سپس خارج می‌شویم.'
      });

      if (isZero) {
        pushStep({
          nodeId: 'end',
          edgeId: 'e_cond_yes',
          codeLine: 7,
          title: 'پایان الگوریتم',
          what: `تمام توان‌های ۲ از 2^0 تا 2^${nVal} چاپ شدند.`,
          why: 'تغییر جایگاه Print p نشان می‌دهد ترتیب بلوک‌ها خروجی الگوریتم را کاملاً تغییر می‌دهد.',
          isDone: true
        });
        break;
      }

      p = p * 2;
      pushStep({
        nodeId: 'mul',
        edgeId: 'e_cond_no',
        codeLine: 5,
        changedVars: ['p'],
        title: 'دوبرابر کردن: p <- p * 2',
        what: `مقدار p در ۲ ضرب شد و برابر ${p} گردید.`,
        why: 'تولید توان بعدی ۲ برای چاپ در دور بعدی حلقه.'
      });

      N = N - 1;
      pushStep({
        nodeId: 'dec',
        edgeId: 'e_mul_dec',
        codeLine: 6,
        changedVars: ['N'],
        title: 'کاهش شمارنده: N <- N - 1',
        what: `N یک واحد کم شد و به ${N} رسید.`,
        why: 'شمارش معکوس گام‌های باقی‌مانده حلقه.'
      });
      prevEdge = 'e_dec_print';
    }
  }

  return {
    viewBox: isSeries ? '0 0 700 540' : '0 0 700 505',
    nodes,
    edges,
    pseudoLines,
    pythonLines,
    columns: [
      { key: 'M', label: 'M' },
      { key: 'N', label: 'N' },
      { key: 'p', label: 'p' }
    ],
    steps
  };
}

/* 4. REMAINDER BY REPEATED SUBTRACTION (Lesson 5) */
function buildRemScenario(cfg) {
  const nVal = clampInt(cfg.n, 0, 60, 20);
  const mVal = clampInt(cfg.m, 1, 30, 6);

  const nodes = [
    { id: 'start', type: 'oval', x: 310, y: 38, w: 136, h: 42, label: 'شروع (Start)', ltr: false, role: 'نقطه شروع محاسبه باقی‌مانده تقسیم N بر M.' },
    { id: 'read', type: 'io', x: 310, y: 108, w: 168, h: 44, label: 'Read N, M', ltr: true, role: 'دریافت مقسوم (N) و مقسوم‌علیه (M).' },
    { id: 'init', type: 'process', x: 310, y: 178, w: 156, h: 44, label: 'R <- N', ltr: true, role: 'کپی کردن مقدار N در متغیر R تا مقدار اصلی N حفظ شود.' },
    { id: 'cond', type: 'diamond', x: 310, y: 274, w: 168, h: 72, label: 'R < M ?', ltr: true, role: 'بررسی اینکه آیا باقی‌مانده فعلی (R) از مقسوم‌علیه (M) کوچک‌تر شده است یا خیر.' },
    { id: 'sub', type: 'process', x: 310, y: 382, w: 164, h: 44, label: 'R <- R - M', ltr: true, role: 'کم کردن یک بار M از R (تفریق متوالی به جای عمل تقسیم).' },
    { id: 'print', type: 'io', x: 515, y: 382, w: 156, h: 44, label: 'Print R', ltr: true, role: 'وقتی R < M شد، مقدار فعلی R همان باقی‌مانده تقسیم است.' },
    { id: 'end', type: 'oval', x: 515, y: 454, w: 136, h: 42, label: 'پایان (End)', ltr: false, role: 'پایان الگوریتم باقی‌مانده.' }
  ];
  const edges = [
    { id: 'e_start_read', from: 'start', to: 'read', d: 'M 310 59 L 310 86' },
    { id: 'e_read_init', from: 'read', to: 'init', d: 'M 310 130 L 310 156' },
    { id: 'e_init_cond', from: 'init', to: 'cond', d: 'M 310 200 L 310 238' },
    { id: 'e_cond_yes', from: 'cond', to: 'print', d: 'M 394 274 L 515 274 L 515 360', label: 'بله', branch: 'yes', lx: 465, ly: 261 },
    { id: 'e_print_end', from: 'print', to: 'end', d: 'M 515 404 L 515 433' },
    { id: 'e_cond_no', from: 'cond', to: 'sub', d: 'M 310 310 L 310 360', label: 'خیر', branch: 'no', lx: 332, ly: 334 },
    { id: 'e_sub_cond', from: 'sub', to: 'cond', d: 'M 228 382 L 118 382 L 118 274 L 226 274' }
  ];

  const pseudoLines = [
    'Start',
    'Read N, M',
    'R <- N',
    'While R >= M Do',
    '    R <- R - M',
    'Print R',
    'End'
  ];

  const pythonLines = [
    '# محاسبه باقی‌مانده با تفریق متوالی',
    'N, M = int(input()), int(input())',
    'R = N',
    'while R >= M:',
    '    R = R - M',
    'print(R)',
    '# پایان'
  ];

  const steps = [];
  let N = null, M = null, R = null;
  const out = [];

  function pushStep(opts) {
    steps.push({
      nodeId: opts.nodeId,
      edgeId: opts.edgeId || null,
      chosenOutEdgeId: opts.chosenOutEdgeId || null,
      branchTaken: opts.branchTaken || null,
      codeLine: opts.codeLine,
      vars: { N: N === null ? '-' : N, M: M === null ? '-' : M, R: R === null ? '-' : R },
      changedVars: opts.changedVars || [],
      outputLines: out.slice(),
      title: opts.title,
      what: opts.what,
      why: opts.why,
      isDone: !!opts.isDone,
      isError: false
    });
  }

  pushStep({
    nodeId: 'start',
    codeLine: 0,
    title: 'شروع الگوریتم باقی‌مانده',
    what: 'محاسبه باقی‌مانده تقسیم N بر M فقط با عمل تفریق آغاز می‌شود.',
    why: 'عمل باقی‌مانده (%) از طریق تفریق متوالی M از N تا زمانی که کمتر از M شود ساخته می‌شود.'
  });

  N = nVal;
  M = mVal;
  pushStep({
    nodeId: 'read',
    edgeId: 'e_start_read',
    codeLine: 1,
    changedVars: ['N', 'M'],
    title: `خواندن ورودی‌ها: N = ${N}, M = ${M}`,
    what: `مقسوم N = ${N} و مقسوم‌علیه M = ${M} وارد شدند.`,
    why: 'تعیین دو عددی که باقی‌مانده اولی بر دومی مد نظر است.'
  });

  R = N;
  pushStep({
    nodeId: 'init',
    edgeId: 'e_read_init',
    codeLine: 2,
    changedVars: ['R'],
    title: `مقداردهی R <- N (${R})`,
    what: `مقدار اولیه R برابر ${R} قرار داده شد.`,
    why: 'باقی‌مانده اولیه پیش از هر تفریقی برابر خود N است.'
  });

  let prevEdge = 'e_init_cond';
  let safety = 0;
  while (safety < 40) {
    safety++;
    const done = R < M;
    pushStep({
      nodeId: 'cond',
      edgeId: prevEdge,
      chosenOutEdgeId: done ? 'e_cond_yes' : 'e_cond_no',
      branchTaken: done ? 'yes' : 'no',
      codeLine: 3,
      title: `بررسی شرط: آیا R < M است؟ (${R} < ${M})`,
      what: done
        ? `عبارت ${R} < ${M} درست است ← دیگر نمی‌توان M را کم کرد؛ مسیر «بله» به چاپ باقی‌مانده می‌رود.`
        : `عبارت ${R} < ${M} نادرست است (R هنوز بزرگ‌تر یا مساوی M است) ← مسیر «خیر» برای تفریق بعدی انتخاب می‌شود.`,
      why: 'باقی‌مانده تقسیم همیشه عددی نامنفی و اکیداً کوچک‌تر از مقسوم‌علیه (M) است.'
    });

    if (done) {
      out.push(String(R));
      pushStep({
        nodeId: 'print',
        edgeId: 'e_cond_yes',
        codeLine: 5,
        title: `چاپ باقی‌مانده: ${R}`,
        what: `مقدار R = ${R} به عنوان باقی‌مانده ${nVal} % ${mVal} چاپ شد.`,
        why: nVal < mVal
          ? 'دقت کنید: چون از ابتدا N < M بود، حلقه تفریق حتی یک‌بار هم اجرا نشد و خود N چاپ شد!'
          : 'پس از تفریق‌های متوالی، مقدار نهایی کوچکتر از M همان باقی‌مانده است.'
      });
      pushStep({
        nodeId: 'end',
        edgeId: 'e_print_end',
        codeLine: 6,
        title: 'پایان الگوریتم',
        what: `الگوریتم با چاپ باقی‌مانده ${R} پایان یافت.`,
        why: 'این کل مجموعه بلوک‌ها در الگوریتم‌های بزرگ‌تر به شکل یک «فرم بلاکی rem» خلاصه می‌شود.',
        isDone: true
      });
      break;
    }

    R = R - M;
    pushStep({
      nodeId: 'sub',
      edgeId: 'e_cond_no',
      codeLine: 4,
      changedVars: ['R'],
      title: 'تفریق متوالی: R <- R - M',
      what: `مقدار M (${M}) از R کم شد؛ R جدید برابر ${R} است.`,
      why: 'هر تفریق معادل کم کردن یک بسته M تایی از مقسوم است.'
    });
    prevEdge = 'e_sub_cond';
  }

  return {
    viewBox: '0 0 700 505',
    nodes,
    edges,
    pseudoLines,
    pythonLines,
    columns: [
      { key: 'N', label: 'N' },
      { key: 'M', label: 'M' },
      { key: 'R', label: 'R' }
    ],
    steps
  };
}

/* 5. INFINITE LOOP TRAP (Lesson 6) */
function buildInfiniteScenario(cfg) {
  const nVal = clampInt(cfg.n, -2, 8, 0);

  const nodes = [
    { id: 'start', type: 'oval', x: 310, y: 38, w: 136, h: 42, label: 'شروع (Start)', ltr: false, role: 'آغاز الگوریتم شمارش تا N (بررسی تله حلقه بی‌نهایت).' },
    { id: 'read', type: 'io', x: 310, y: 108, w: 164, h: 44, label: 'Read N', ltr: true, role: 'دریافت عدد هدف N.' },
    { id: 'init', type: 'process', x: 310, y: 178, w: 156, h: 44, label: 'k <- 1', ltr: true, role: 'مقداردهی اولیه شمارنده k با ۱.' },
    { id: 'cond', type: 'diamond', x: 310, y: 274, w: 168, h: 72, label: 'k = N ?', ltr: true, role: 'شرط توقف خطرناک! اگر N کمتر از ۱ باشد، k هیچ‌وقت با N برابر نمی‌شود.' },
    { id: 'inc', type: 'process', x: 310, y: 382, w: 164, h: 44, label: 'k <- k + 1', ltr: true, role: 'افزایش یک واحدی شمارنده k.' },
    { id: 'print', type: 'io', x: 515, y: 382, w: 156, h: 44, label: 'Print k', ltr: true, role: 'چاپ مقدار k پس از رسیدن به N.' },
    { id: 'end', type: 'oval', x: 515, y: 454, w: 136, h: 42, label: 'پایان (End)', ltr: false, role: 'خروج از الگوریتم (در صورت برقراری شرط).' }
  ];
  const edges = [
    { id: 'e_start_read', from: 'start', to: 'read', d: 'M 310 59 L 310 86' },
    { id: 'e_read_init', from: 'read', to: 'init', d: 'M 310 130 L 310 156' },
    { id: 'e_init_cond', from: 'init', to: 'cond', d: 'M 310 200 L 310 238' },
    { id: 'e_cond_yes', from: 'cond', to: 'print', d: 'M 394 274 L 515 274 L 515 360', label: 'بله', branch: 'yes', lx: 465, ly: 261 },
    { id: 'e_print_end', from: 'print', to: 'end', d: 'M 515 404 L 515 433' },
    { id: 'e_cond_no', from: 'cond', to: 'inc', d: 'M 310 310 L 310 360', label: 'خیر', branch: 'no', lx: 332, ly: 334 },
    { id: 'e_inc_cond', from: 'inc', to: 'cond', d: 'M 228 382 L 118 382 L 118 274 L 226 274' }
  ];

  const pseudoLines = [
    'Start',
    'Read N',
    'k <- 1',
    'While k != N Do  // خطر برای N < 1',
    '    k <- k + 1',
    'Print k',
    'End'
  ];

  const pythonLines = [
    '# تله حلقه بی‌نهایت',
    'N = int(input())',
    'k = 1',
    'while k != N:  # برای N=0 متوقف نمی‌شود!',
    '    k = k + 1',
    'print(k)',
    '# پایان'
  ];

  const steps = [];
  let N = null, k = null;
  const out = [];

  function pushStep(opts) {
    steps.push({
      nodeId: opts.nodeId,
      edgeId: opts.edgeId || null,
      chosenOutEdgeId: opts.chosenOutEdgeId || null,
      branchTaken: opts.branchTaken || null,
      codeLine: opts.codeLine,
      vars: { N: N === null ? '-' : N, k: k === null ? '-' : k },
      changedVars: opts.changedVars || [],
      outputLines: out.slice(),
      title: opts.title,
      what: opts.what,
      why: opts.why,
      isDone: !!opts.isDone,
      isError: !!opts.isError
    });
  }

  pushStep({
    nodeId: 'start',
    codeLine: 0,
    title: 'شروع الگوریتم شمارش',
    what: 'اجرای فلوچارت شمارنده از ۱ تا N آغاز می‌شود.',
    why: 'هدف این مثال نمایش خطای خطرناک «حلقه بی‌نهایت» در صورت نادیده گرفتن ورودی‌های غیرعادی است.'
  });

  N = nVal;
  pushStep({
    nodeId: 'read',
    edgeId: 'e_start_read',
    codeLine: 1,
    changedVars: ['N'],
    title: `خواندن ورودی: N = ${N}`,
    what: `مقدار N = ${N} وارد شد.`,
    why: N < 1 ? 'توجه: مقدار N کوچکتر از ۱ است و قرار است ببینیم الگوریتم با آن چه می‌کند!' : 'مقدار N نامنفی و معتبر برای شمارش است.'
  });

  k = 1;
  pushStep({
    nodeId: 'init',
    edgeId: 'e_read_init',
    codeLine: 2,
    changedVars: ['k'],
    title: 'مقداردهی اولیه: k <- 1',
    what: 'شمارنده k روی ۱ تنظیم شد.',
    why: 'الگوریتم فرض کرده شمارش همیشه از ۱ به سمت N بالا می‌رود.'
  });

  let prevEdge = 'e_init_cond';
  let iter = 0;
  const MAX_ITER = 8;
  while (true) {
    iter++;
    const eq = k === N;
    if (!eq && iter > MAX_ITER) {
      pushStep({
        nodeId: 'cond',
        edgeId: prevEdge,
        chosenOutEdgeId: 'e_cond_no',
        branchTaken: 'no',
        codeLine: 3,
        title: `خطای حلقه بی‌نهایت! (N = ${N}, k = ${k} → ∞)`,
        what: `شمارنده k به ${k} رسید و مدام بزرگ‌تر می‌شود، در حالی که N = ${N} ثابت است. شرط k = N هرگز برقرار نخواهد شد!`,
        why: 'وقتی شرط خروج به جای «بزرگ‌تر مساوی (k >= N)» فقط «مساوی (k = N)» باشد و N < 1 وارد شود، برنامه تا ابد متوقف نمی‌شود.',
        isError: true
      });
      break;
    }

    pushStep({
      nodeId: 'cond',
      edgeId: prevEdge,
      chosenOutEdgeId: eq ? 'e_cond_yes' : 'e_cond_no',
      branchTaken: eq ? 'yes' : 'no',
      codeLine: 3,
      title: `بررسی شرط: آیا k = N است؟ (${k} = ${N})`,
      what: eq
        ? `بله! مقدار k با N (${N}) برابر شد ← خروج از حلقه.`
        : `خیر! الان k = ${k} و N = ${N} است؛ پس شرط برقرار نیست و k یک واحد زیاد می‌شود.`,
      why: `برای N = ${N} و k = ${k}، اگر k > N باشد فاصله این دو عدد در هر دور بیشتر می‌شود.`
    });

    if (eq) {
      out.push(String(k));
      pushStep({
        nodeId: 'print',
        edgeId: 'e_cond_yes',
        codeLine: 5,
        title: `چاپ k = ${k}`,
        what: `مقدار نهایی k = ${k} چاپ شد.`,
        why: 'تنها در صورتی به این بلوک می‌رسیم که N >= 1 بوده باشد.'
      });
      pushStep({
        nodeId: 'end',
        edgeId: 'e_print_end',
        codeLine: 6,
        title: 'پایان الگوریتم',
        what: 'الگوریتم متوقف شد.',
        why: 'خاتمه موفق برای ورودی N >= 1.',
        isDone: true
      });
      break;
    }

    k = k + 1;
    pushStep({
      nodeId: 'inc',
      edgeId: 'e_cond_no',
      codeLine: 4,
      changedVars: ['k'],
      title: 'افزایش شمارنده: k <- k + 1',
      what: `k یک واحد افزایش یافت و به ${k} رسید.`,
      why: 'گام حرکت شمارنده به سمت بالا.'
    });
    prevEdge = 'e_inc_cond';
  }

  return {
    viewBox: '0 0 700 505',
    nodes,
    edges,
    pseudoLines,
    pythonLines,
    columns: [
      { key: 'N', label: 'N' },
      { key: 'k', label: 'k' }
    ],
    steps
  };
}

/* 6. PRIME NUMBER DETECTION: Buggy vs Optimized (Lesson 7) */
function buildPrimeScenario(cfg) {
  const nVal = clampInt(cfg.n, 1, 97, 7);
  const isBuggy = cfg.mode === 'buggy';

  let nodes, edges, pseudoLines, pythonLines;
  if (isBuggy) {
    nodes = [
      { id: 'start', type: 'oval', x: 310, y: 36, w: 136, h: 40, label: 'شروع (Start)', ltr: false, role: 'آغاز الگوریتم خام تشخیص عدد اول (دارای باگ حالت خاص N=1).' },
      { id: 'read', type: 'io', x: 310, y: 102, w: 164, h: 42, label: 'Read N', ltr: true, role: 'دریافت عدد مورد نظر از کاربر.' },
      { id: 'init', type: 'process', x: 310, y: 168, w: 156, h: 42, label: 'k <- 2', ltr: true, role: 'شروع آزمایش مقسوم‌علیه‌ها از عدد ۲.' },
      { id: 'cond1', type: 'diamond', x: 310, y: 256, w: 166, h: 68, label: 'k = N ?', ltr: true, role: 'آیا به خود عدد N رسیدیم بدون اینکه مقسوم‌علیه‌ای پیدا شود؟ (تله برای N=1)' },
      { id: 'rem', type: 'block', x: 310, y: 350, w: 176, h: 46, label: 'r <- N % k', ltr: true, role: 'استفاده از فرم بلاکی باقی‌مانده برای بررسی بخش‌پذیری N بر k.' },
      { id: 'cond2', type: 'diamond', x: 310, y: 444, w: 166, h: 68, label: 'r = 0 ?', ltr: true, role: 'آیا باقی‌مانده صفر شد (یعنی N بر k بخش‌پذیر است)؟' },
      { id: 'inc', type: 'process', x: 112, y: 444, w: 132, h: 42, label: 'k <- k + 1', ltr: true, role: 'عدد بر k بخش‌پذیر نبود؛ رفتن به مقسوم‌علیه بعدی.' },
      { id: 'p_prime', type: 'io', x: 515, y: 256, w: 154, h: 42, label: 'چاپ «اول است»', ltr: false, role: 'هیچ مقسوم‌علیه‌ای بین ۲ تا N-1 پیدا نشد.' },
      { id: 'p_not', type: 'io', x: 515, y: 444, w: 154, h: 42, label: 'چاپ «اول نیست»', ltr: false, role: 'حداقل یک مقسوم‌علیه k پیدا شد؛ عدد مرکب است.' },
      { id: 'end', type: 'oval', x: 515, y: 350, w: 132, h: 40, label: 'پایان (End)', ltr: false, role: 'پایان بررسی اول بودن.' }
    ];
    edges = [
      { id: 'e_start_read', from: 'start', to: 'read', d: 'M 310 56 L 310 81' },
      { id: 'e_read_init', from: 'read', to: 'init', d: 'M 310 123 L 310 147' },
      { id: 'e_init_cond1', from: 'init', to: 'cond1', d: 'M 310 189 L 310 222' },
      { id: 'e_c1_yes', from: 'cond1', to: 'p_prime', d: 'M 393 256 L 438 256', label: 'بله', branch: 'yes', lx: 416, ly: 243 },
      { id: 'e_pp_end', from: 'p_prime', to: 'end', d: 'M 515 277 L 515 330' },
      { id: 'e_c1_no', from: 'cond1', to: 'rem', d: 'M 310 290 L 310 327', label: 'خیر', branch: 'no', lx: 332, ly: 308 },
      { id: 'e_rem_c2', from: 'rem', to: 'cond2', d: 'M 310 373 L 310 410' },
      { id: 'e_c2_yes', from: 'cond2', to: 'p_not', d: 'M 393 444 L 438 444', label: 'بله', branch: 'yes', lx: 416, ly: 431 },
      { id: 'e_pn_end', from: 'p_not', to: 'end', d: 'M 515 423 L 515 370' },
      { id: 'e_c2_no', from: 'cond2', to: 'inc', d: 'M 227 444 L 178 444', label: 'خیر', branch: 'no', lx: 204, ly: 431 },
      { id: 'e_inc_c1', from: 'inc', to: 'cond1', d: 'M 112 423 L 112 256 L 227 256' }
    ];
    pseudoLines = [
      'Start; Read N',
      'k <- 2',
      'While k != N Do',
      '    r <- rem(N, k)',
      '    If r = 0 Then Print "اول نیست"; Exit',
      '    k <- k + 1',
      'Print "اول است"; End'
    ];
    pythonLines = [
      'N = int(input())',
      'k = 2',
      'while k != N:  # تله برای N=1',
      '    r = N % k',
      '    if r == 0: print("اول نیست"); break',
      '    k = k + 1',
      'else: print("اول است")'
    ];
  } else {
    nodes = [
      { id: 'start', type: 'oval', x: 310, y: 34, w: 136, h: 38, label: 'شروع (Start)', ltr: false, role: 'آغاز الگوریتم اصلاح‌شده و بهینه تشخیص عدد اول.' },
      { id: 'read', type: 'io', x: 310, y: 94, w: 164, h: 40, label: 'Read N', ltr: true, role: 'دریافت عدد ورودی N.' },
      { id: 'edge', type: 'diamond', x: 310, y: 170, w: 168, h: 64, label: 'N <= 1 ?', ltr: true, role: 'بررسی حالت خاص! اعداد ۱ و کوچکتر اول نیستند؛ مانع حلقه بی‌نهایت.' },
      { id: 'init', type: 'process', x: 310, y: 250, w: 156, h: 40, label: 'k <- 2', ltr: true, role: 'شروع آزمایش مقسوم‌علیه‌ها از عدد ۲.' },
      { id: 'cond1', type: 'diamond', x: 310, y: 334, w: 176, h: 66, label: 'k * k <= N ?', ltr: true, role: 'شرط بهینه: آزمایش فقط تا ریشه دوم N با عمل ضرب.' },
      { id: 'rem', type: 'block', x: 310, y: 428, w: 176, h: 44, label: 'r <- N % k', ltr: true, role: 'فراخوانی بلاک باقی‌مانده تقسیم N بر k.' },
      { id: 'cond2', type: 'diamond', x: 310, y: 518, w: 166, h: 64, label: 'r = 0 ?', ltr: true, role: 'آیا N بر k بخش‌پذیر است؟' },
      { id: 'inc', type: 'process', x: 108, y: 518, w: 132, h: 40, label: 'k <- k + 1', ltr: true, role: 'افزایش k برای آزمایش مقسوم‌علیه بعدی.' },
      { id: 'conn_a1', type: 'connector', x: 455, y: 518, r: 16, label: 'A', ltr: true, role: 'اتصال‌دهنده A: هدایت مسیر بدون تقاطع به چاپ «اول نیست».' },
      { id: 'conn_a2', type: 'connector', x: 515, y: 108, r: 16, label: 'A', ltr: true, role: 'مقصد اتصال‌دهنده A متصل به بلوک چاپ «اول نیست».' },
      { id: 'p_not', type: 'io', x: 515, y: 170, w: 152, h: 42, label: 'چاپ «اول نیست»', ltr: false, role: 'عدد یا کمتر از ۲ است یا مقسوم‌علیه‌ای پیدا کرده است.' },
      { id: 'p_prime', type: 'io', x: 515, y: 334, w: 152, h: 42, label: 'چاپ «اول است»', ltr: false, role: 'تمام مقسوم‌علیه‌های تا √N بررسی شدند و بخش‌پذیر نبود.' },
      { id: 'end', type: 'oval', x: 515, y: 252, w: 132, h: 38, label: 'پایان (End)', ltr: false, role: 'پایان الگوریتم بهینه.' }
    ];
    edges = [
      { id: 'e_start_read', from: 'start', to: 'read', d: 'M 310 53 L 310 74' },
      { id: 'e_read_edge', from: 'read', to: 'edge', d: 'M 310 114 L 310 138' },
      { id: 'e_edge_yes', from: 'edge', to: 'p_not', d: 'M 394 170 L 439 170', label: 'بله', branch: 'yes', lx: 416, ly: 157 },
      { id: 'e_edge_no', from: 'edge', to: 'init', d: 'M 310 202 L 310 230', label: 'خیر', branch: 'no', lx: 332, ly: 215 },
      { id: 'e_init_c1', from: 'init', to: 'cond1', d: 'M 310 270 L 310 301' },
      { id: 'e_c1_no', from: 'cond1', to: 'p_prime', d: 'M 398 334 L 439 334', label: 'خیر', branch: 'no', lx: 418, ly: 321 },
      { id: 'e_c1_yes', from: 'cond1', to: 'rem', d: 'M 310 367 L 310 406', label: 'بله', branch: 'yes', lx: 332, ly: 385 },
      { id: 'e_rem_c2', from: 'rem', to: 'cond2', d: 'M 310 450 L 310 486' },
      { id: 'e_c2_yes', from: 'cond2', to: 'conn_a1', d: 'M 393 518 L 439 518', label: 'بله', branch: 'yes', lx: 416, ly: 505 },
      { id: 'e_ca2_pn', from: 'conn_a2', to: 'p_not', d: 'M 515 124 L 515 149' },
      { id: 'e_pn_end', from: 'p_not', to: 'end', d: 'M 515 191 L 515 233' },
      { id: 'e_pp_end', from: 'p_prime', to: 'end', d: 'M 515 313 L 515 271' },
      { id: 'e_c2_no', from: 'cond2', to: 'inc', d: 'M 227 518 L 174 518', label: 'خیر', branch: 'no', lx: 202, ly: 505 },
      { id: 'e_inc_c1', from: 'inc', to: 'cond1', d: 'M 108 498 L 108 334 L 222 334' }
    ];
    pseudoLines = [
      'Start; Read N',
      'If N <= 1 Then Print "اول نیست"; Exit',
      'k <- 2',
      'While k * k <= N Do',
      '    r <- rem(N, k)',
      '    If r = 0 Then Goto A (Print "اول نیست")',
      '    k <- k + 1',
      'Print "اول است"; End'
    ];
    pythonLines = [
      'N = int(input())',
      'if N <= 1: print("اول نیست"); exit()',
      'k = 2',
      'while k * k <= N:',
      '    r = N % k',
      '    if r == 0: print("اول نیست"); break',
      '    k = k + 1',
      'else: print("اول است")'
    ];
  }

  const steps = [];
  let N = null, k = null, r = null;
  const out = [];

  function pushStep(opts) {
    steps.push({
      nodeId: opts.nodeId,
      edgeId: opts.edgeId || null,
      chosenOutEdgeId: opts.chosenOutEdgeId || null,
      branchTaken: opts.branchTaken || null,
      codeLine: opts.codeLine,
      vars: { N: N === null ? '-' : N, k: k === null ? '-' : k, r: r === null ? '-' : r },
      changedVars: opts.changedVars || [],
      outputLines: out.slice(),
      title: opts.title,
      what: opts.what,
      why: opts.why,
      isDone: !!opts.isDone,
      isError: !!opts.isError
    });
  }

  pushStep({
    nodeId: 'start',
    codeLine: 0,
    title: isBuggy ? 'شروع (نسخه خام جزوه)' : 'شروع (نسخه اصلاح‌شده و بهینه)',
    what: isBuggy
      ? 'تشخیص اول بودن N با شرط خام k = N آغاز می‌شود.'
      : 'تشخیص اول بودن N با بررسی حالت خاص N <= 1 و شرط بهینه k*k <= N آغاز می‌شود.',
    why: 'مقایسه دو نسخه اهمیت بررسی حالت‌های خاص و بهینه‌سازی حلقه را نشان می‌دهد.'
  });

  N = nVal;
  if (isBuggy) {
    pushStep({
      nodeId: 'read',
      edgeId: 'e_start_read',
      codeLine: 0,
      changedVars: ['N'],
      title: `خواندن ورودی: N = ${N}`,
      what: `عدد N = ${N} از کاربر دریافت شد.`,
      why: 'می‌خواهیم بررسی کنیم آیا این عدد مقسوم‌علیه‌ای غیر از ۱ و خودش دارد یا خیر.'
    });

    k = 2;
    pushStep({
      nodeId: 'init',
      edgeId: 'e_read_init',
      codeLine: 1,
      changedVars: ['k'],
      title: 'مقداردهی اولیه: k <- 2',
      what: 'اولین مقسوم‌علیه آزمایشی برابر ۲ قرار گرفت.',
      why: 'هر عددی بر ۱ بخش‌پذیر است، بنابراین آزمایش تقسیم را از ۲ شروع می‌کنیم.'
    });

    let prevEdge = 'e_init_cond1';
    let iter = 0;
    while (true) {
      iter++;
      const isEq = k === N;
      if (!isEq && iter > 9) {
        pushStep({
          nodeId: 'cond1',
          edgeId: prevEdge,
          chosenOutEdgeId: 'e_c1_no',
          branchTaken: 'no',
          codeLine: 2,
          title: `تله حلقه بی‌نهایت برای N = ${N}!`,
          what: `مقدار k به ${k} رسید و مدام اضافه می‌شود، اما N = ${N} است؛ پس شرط k = N هرگز درست نمی‌شود!`,
          why: 'نسخه خام برای N = 1 در حلقه بی‌نهایت می‌افتد. با انتخاب «اصلاح‌شده و بهینه» راه‌حل را ببینید.',
          isError: true
        });
        break;
      }

      pushStep({
        nodeId: 'cond1',
        edgeId: prevEdge,
        chosenOutEdgeId: isEq ? 'e_c1_yes' : 'e_c1_no',
        branchTaken: isEq ? 'yes' : 'no',
        codeLine: 2,
        title: `بررسی شرط: آیا k = N است؟ (${k} = ${N})`,
        what: isEq
          ? `بله! k به ${N} رسید و هیچ مقسوم‌علیه‌ای پیدا نشد ← عدد اول است.`
          : `خیر (${k} != ${N}). هنوز به N نرسیده‌ایم ← باید بخش‌پذیری N بر ${k} آزمایش شود.`,
        why: 'اگر تمام اعداد ۲ تا N-1 نتوانند N را بشمارند، N اول است.'
      });

      if (isEq) {
        out.push(`اول است (${N})`);
        pushStep({
          nodeId: 'p_prime',
          edgeId: 'e_c1_yes',
          codeLine: 6,
          title: 'چاپ نتیجه: اول است',
          what: `عبارت «اول است» برای عدد ${N} چاپ شد.`,
          why: 'هیچ باقی‌مانده صفری پیدا نشد.'
        });
        pushStep({
          nodeId: 'end',
          edgeId: 'e_pp_end',
          codeLine: 6,
          title: 'پایان الگوریتم',
          what: `بررسی عدد ${N} به پایان رسید.`,
          why: 'توقف اجرا.',
          isDone: true
        });
        break;
      }

      r = N % k;
      pushStep({
        nodeId: 'rem',
        edgeId: 'e_c1_no',
        codeLine: 3,
        changedVars: ['r'],
        title: `اجرای بلاک باقی‌مانده: r <- ${N} % ${k}`,
        what: `بلاک باقی‌مانده دو عدد ${N} و ${k} را گرفت و باقی‌مانده r = ${r} را برگرداند.`,
        why: 'به جای نوشتن دوباره حلقه تفریق متوالی، از فرم بلاکی rem (%) استفاده کرده‌ایم.'
      });

      const isDiv = r === 0;
      pushStep({
        nodeId: 'cond2',
        edgeId: 'e_rem_c2',
        chosenOutEdgeId: isDiv ? 'e_c2_yes' : 'e_c2_no',
        branchTaken: isDiv ? 'yes' : 'no',
        codeLine: 4,
        title: 'آیا بخش‌پذیر است؟ (r = 0 ?)',
        what: isDiv
          ? `بله! r = 0 است، یعنی ${N} بر ${k} بخش‌پذیر است ← پس ${N} اول نیست.`
          : `خیر! r = ${r} (غیرصفر) است ← ${k} مقسوم‌علیه نیست، سراغ k بعدی می‌رویم.`,
        why: 'پیدا شدن حتی یک مقسوم‌علیه کافی است تا عدد مرکب (غیراول) باشد.'
      });

      if (isDiv) {
        out.push(`اول نیست (${N})`);
        pushStep({
          nodeId: 'p_not',
          edgeId: 'e_c2_yes',
          codeLine: 4,
          title: 'چاپ نتیجه: اول نیست',
          what: `عبارت «اول نیست» چاپ شد (مقسوم‌علیه: ${k}).`,
          why: 'بلافاصله با پیدا شدن اولین مقسوم‌علیه خارج می‌شویم.'
        });
        pushStep({
          nodeId: 'end',
          edgeId: 'e_pn_end',
          codeLine: 4,
          title: 'پایان الگوریتم',
          what: 'الگوریتم متوقف شد.',
          why: 'نیازی به آزمایش اعداد بعدی نیست.',
          isDone: true
        });
        break;
      }

      k = k + 1;
      pushStep({
        nodeId: 'inc',
        edgeId: 'e_c2_no',
        codeLine: 5,
        changedVars: ['k'],
        title: 'افزایش مقسوم‌علیه: k <- k + 1',
        what: `مقدار k یک واحد زیاد شد و به ${k} رسید.`,
        why: 'آماده شدن برای آزمایش مقسوم‌علیه بعدی.'
      });
      prevEdge = 'e_inc_c1';
    }
  } else {
    pushStep({
      nodeId: 'read',
      edgeId: 'e_start_read',
      codeLine: 0,
      changedVars: ['N'],
      title: `خواندن ورودی: N = ${N}`,
      what: `عدد N = ${N} از ورودی خوانده شد.`,
      why: 'آماده بررسی حالت خاص و حلقه بهینه.'
    });

    const isEdge = N <= 1;
    pushStep({
      nodeId: 'edge',
      edgeId: 'e_read_edge',
      chosenOutEdgeId: isEdge ? 'e_edge_yes' : 'e_edge_no',
      branchTaken: isEdge ? 'yes' : 'no',
      codeLine: 1,
      title: `بررسی حالت خاص: آیا N <= 1 است؟ (${N} <= 1)`,
      what: isEdge
        ? `بله! عدد ${N} کوچکتر یا مساوی ۱ است ← مستقیماً «اول نیست» چاپ می‌شود و از تله حلقه بی‌نهایت جلوگیری شد.`
        : `خیر (${N} > 1) ← عدد در بازه معتبر است و وارد حلقه بهینه می‌شویم.`,
      why: 'قانون طلایی: همیشه حالت‌های خاص را در ابتدای فلوچارت شناسایی و مدیریت کنید.'
    });

    if (isEdge) {
      out.push(`اول نیست (${N})`);
      pushStep({
        nodeId: 'p_not',
        edgeId: 'e_edge_yes',
        codeLine: 1,
        title: 'چاپ نتیجه: اول نیست',
        what: `برای حالت خاص N = ${N} خروجی «اول نیست» چاپ شد.`,
        why: 'طبق تعریف ریاضی، عدد ۱ و اعداد کوچکتر اول نیستند.'
      });
      pushStep({
        nodeId: 'end',
        edgeId: 'e_pn_end',
        codeLine: 1,
        title: 'پایان الگوریتم',
        what: 'الگوریتم با سلامت کامل و بدون گیر افتادن در حلقه بی‌نهایت پایان یافت.',
        why: 'توقف ایمن.',
        isDone: true
      });
    } else {
      k = 2;
      pushStep({
        nodeId: 'init',
        edgeId: 'e_edge_no',
        codeLine: 2,
        changedVars: ['k'],
        title: 'مقداردهی اولیه: k <- 2',
        what: 'شمارنده مقسوم‌علیه روی ۲ قرار گرفت.',
        why: 'کوچک‌ترین مقسوم‌علیه اول عدد ۲ است.'
      });

      let prevEdge = 'e_init_c1';
      while (true) {
        const cond = k * k <= N;
        pushStep({
          nodeId: 'cond1',
          edgeId: prevEdge,
          chosenOutEdgeId: cond ? 'e_c1_yes' : 'e_c1_no',
          branchTaken: cond ? 'yes' : 'no',
          codeLine: 3,
          title: `شرط بهینه: آیا k*k <= N است؟ (${k}*${k}=${k * k} <= ${N})`,
          what: cond
            ? `بله (${k * k} <= ${N}) ← هنوز به √N نرسیده‌ایم؛ باقی‌مانده N بر ${k} را حساب می‌کنیم.`
            : `خیر (${k * k} > ${N}) ← از √N عبور کردیم و هیچ مقسوم‌علیه‌ای یافت نشد، پس ${N} حتماً اول است!`,
          why: 'شرط k*k <= N هم تعداد تکرارها را تا جذر N کاهش می‌دهد و هم به جای جذر از ضرب سریع CPU استفاده می‌کند.'
        });

        if (!cond) {
          out.push(`اول است (${N})`);
          pushStep({
            nodeId: 'p_prime',
            edgeId: 'e_c1_no',
            codeLine: 7,
            title: 'چاپ نتیجه: اول است',
            what: `عبارت «اول است» برای ${N} چاپ شد.`,
            why: `فقط تا k = ${k - 1} آزمایش شد (به جای ${N - 1} بار در روش خطی!).`
          });
          pushStep({
            nodeId: 'end',
            edgeId: 'e_pp_end',
            codeLine: 7,
            title: 'پایان الگوریتم',
            what: 'اجرای بهینه پایان یافت.',
            why: 'توقف.',
            isDone: true
          });
          break;
        }

        r = N % k;
        pushStep({
          nodeId: 'rem',
          edgeId: 'e_c1_yes',
          codeLine: 4,
          changedVars: ['r'],
          title: `بلاک باقی‌مانده: r <- ${N} % ${k}`,
          what: `بلاک باقی‌مانده مقدار r = ${r} را محاسبه کرد.`,
          why: 'فراخوانی ماژولار الگوریتم باقی‌مانده.'
        });

        const isDiv = r === 0;
        pushStep({
          nodeId: 'cond2',
          edgeId: 'e_rem_c2',
          chosenOutEdgeId: isDiv ? 'e_c2_yes' : 'e_c2_no',
          branchTaken: isDiv ? 'yes' : 'no',
          codeLine: 5,
          title: 'بررسی بخش‌پذیری: r = 0 ?',
          what: isDiv
            ? `بله (r = 0) ← عدد ${N} بر ${k} بخش‌پذیر است؛ از طریق اتصال‌دهنده A به چاپ «اول نیست» می‌رویم.`
            : `خیر (r = ${r}) ← بخش‌پذیر نیست؛ k را افزایش می‌دهیم.`,
          why: 'تصمیم‌گیری بر اساس نتیجه بلاک باقی‌مانده.'
        });

        if (isDiv) {
          pushStep({
            nodeId: 'conn_a1',
            edgeId: 'e_c2_yes',
            codeLine: 5,
            title: 'اتصال‌دهنده خروجی A',
            what: 'جریان اجرا از پایین نمودار به برچسب هم‌نام A در بالای فلوچارت منتقل می‌شود.',
            why: 'اتصال‌دهنده A از کشیدن یک خط بلند و متقاطع روی کل فلوچارت جلوگیری می‌کند.'
          });
          pushStep({
            nodeId: 'conn_a2',
            edgeId: null,
            codeLine: 5,
            title: 'ادامه از اتصال‌دهنده ورودی A',
            what: 'نشانگر از برچسب A وارد مسیر بلوک چاپ «اول نیست» می‌شود.',
            why: 'حفظ تمیزی و خوانایی نمودار.'
          });
          out.push(`اول نیست (${N})`);
          pushStep({
            nodeId: 'p_not',
            edgeId: 'e_ca2_pn',
            codeLine: 5,
            title: 'چاپ نتیجه: اول نیست',
            what: `عبارت «اول نیست» چاپ شد (مقسوم‌علیه: ${k}).`,
            why: 'خاتمه به محض کشف اولین مقسوم‌علیه.'
          });
          pushStep({
            nodeId: 'end',
            edgeId: 'e_pn_end',
            codeLine: 5,
            title: 'پایان الگوریتم',
            what: 'الگوریتم متوقف شد.',
            why: 'پایان کار.',
            isDone: true
          });
          break;
        }

        k = k + 1;
        pushStep({
          nodeId: 'inc',
          edgeId: 'e_c2_no',
          codeLine: 6,
          changedVars: ['k'],
          title: 'افزایش شمارنده: k <- k + 1',
          what: `مقدار k برابر ${k} شد.`,
          why: 'تست مقسوم‌علیه بعدی.'
        });
        prevEdge = 'e_inc_c1';
      }
    }
  }

  return {
    viewBox: isBuggy ? '0 0 700 505' : '0 0 700 575',
    nodes,
    edges,
    pseudoLines,
    pythonLines,
    columns: [
      { key: 'N', label: 'N' },
      { key: 'k', label: 'k' },
      { key: 'r', label: 'r (N%k)' }
    ],
    steps
  };
}

/* 7. NESTED LOOP: Print All Primes up to M (Lesson 9) */
function buildNestedPrimesScenario(cfg) {
  const mVal = clampInt(cfg.m, 2, 20, 10);

  const nodes = [
    { id: 'start', type: 'oval', x: 310, y: 36, w: 136, h: 40, label: 'شروع (Start)', ltr: false, role: 'آغاز الگوریتم چاپ تمام اعداد اول تا سقف M.' },
    { id: 'read', type: 'io', x: 310, y: 102, w: 164, h: 42, label: 'Read M', ltr: true, role: 'دریافت سقف بازه (M).' },
    { id: 'init', type: 'process', x: 310, y: 168, w: 156, h: 42, label: 'N <- 2', ltr: true, role: 'شروع حلقه بیرونی از اولین عدد اول یعنی ۲.' },
    { id: 'cond_outer', type: 'diamond', x: 310, y: 258, w: 168, h: 68, label: 'N <= M ?', ltr: true, role: 'شرط حلقه بیرونی: تا زمانی که N کوچکتر یا مساوی M است ادامه بده.' },
    { id: 'blk_prime', type: 'block', x: 310, y: 356, w: 184, h: 48, label: 'isPrime(N)', ltr: true, role: 'بلاک تشخیص عدد اول (حلقه درونی)! الگوریتم درس قبل را به شکل یک بلاک اینجا گذاشته‌ایم.' },
    { id: 'cond_p', type: 'diamond', x: 310, y: 448, w: 168, h: 66, label: 'N اول بود؟', ltr: false, role: 'بررسی خروجی بلاک: آیا N عدد اول تشخیص داده شد؟' },
    { id: 'print', type: 'io', x: 512, y: 448, w: 148, h: 42, label: 'Print N', ltr: true, role: 'چاپ N در صورت اول بودن.' },
    { id: 'inc', type: 'process', x: 115, y: 448, w: 136, h: 42, label: 'N <- N + 1', ltr: true, role: 'رفتن به عدد بعدی در حلقه بیرونی.' },
    { id: 'end', type: 'oval', x: 512, y: 258, w: 136, h: 42, label: 'پایان (End)', ltr: false, role: 'اتمام بررسی تمام اعداد تا M.' }
  ];
  const edges = [
    { id: 'e_start_read', from: 'start', to: 'read', d: 'M 310 56 L 310 81' },
    { id: 'e_read_init', from: 'read', to: 'init', d: 'M 310 123 L 310 147' },
    { id: 'e_init_co', from: 'init', to: 'cond_outer', d: 'M 310 189 L 310 224' },
    { id: 'e_co_no', from: 'cond_outer', to: 'end', d: 'M 394 258 L 444 258', label: 'خیر', branch: 'no', lx: 418, ly: 245 },
    { id: 'e_co_yes', from: 'cond_outer', to: 'blk_prime', d: 'M 310 292 L 310 332', label: 'بله', branch: 'yes', lx: 332, ly: 312 },
    { id: 'e_blk_cp', from: 'blk_prime', to: 'cond_p', d: 'M 310 380 L 310 415' },
    { id: 'e_cp_yes', from: 'cond_p', to: 'print', d: 'M 394 448 L 438 448', label: 'بله', branch: 'yes', lx: 416, ly: 435 },
    { id: 'e_cp_no', from: 'cond_p', to: 'inc', d: 'M 226 448 L 183 448', label: 'خیر', branch: 'no', lx: 204, ly: 435 },
    { id: 'e_print_inc', from: 'print', to: 'inc', d: 'M 512 469 L 512 512 L 115 512 L 115 469' },
    { id: 'e_inc_co', from: 'inc', to: 'cond_outer', d: 'M 115 427 L 115 258 L 226 258' }
  ];

  const pseudoLines = [
    'Start; Read M',
    'N <- 2',
    'While N <= M Do',
    '    prime <- isPrime(N)',
    '    If prime = Yes Then Print N',
    '    N <- N + 1',
    'End'
  ];

  const pythonLines = [
    'M = int(input())',
    'N = 2',
    'while N <= M:',
    '    prime = is_prime(N)',
    '    if prime: print(N)',
    '    N = N + 1',
    '# پایان'
  ];

  const steps = [];
  let M = null, N = null, testedK = '-', primeStatus = '-';
  const out = [];

  function pushStep(opts) {
    steps.push({
      nodeId: opts.nodeId,
      edgeId: opts.edgeId || null,
      chosenOutEdgeId: opts.chosenOutEdgeId || null,
      branchTaken: opts.branchTaken || null,
      codeLine: opts.codeLine,
      vars: { M: M === null ? '-' : M, N: N === null ? '-' : N, k_inner: testedK, prime: primeStatus },
      changedVars: opts.changedVars || [],
      outputLines: out.slice(),
      title: opts.title,
      what: opts.what,
      why: opts.why,
      isDone: !!opts.isDone,
      isError: false
    });
  }

  pushStep({
    nodeId: 'start',
    codeLine: 0,
    title: 'شروع الگوریتم تودرتو (چاپ اعداد اول)',
    what: 'می‌خواهیم تمام اعداد اول بین ۲ تا M را پیدا و چاپ کنیم.',
    why: 'حلقه بیرونی روی N می‌چرخد و در هر دور حلقه درونیِ تشخیص عدد اول (در قالب یک بلاک) اجرا می‌شود.'
  });

  M = mVal;
  pushStep({
    nodeId: 'read',
    edgeId: 'e_start_read',
    codeLine: 0,
    changedVars: ['M'],
    title: `خواندن سقف بازه: M = ${M}`,
    what: `مقدار M = ${M} وارد شد.`,
    why: 'تعیین آخرین عددی که باید اول بودن آن بررسی شود.'
  });

  N = 2;
  pushStep({
    nodeId: 'init',
    edgeId: 'e_read_init',
    codeLine: 1,
    changedVars: ['N'],
    title: 'شروع حلقه بیرونی: N <- 2',
    what: 'اولین عدد کاندید N = 2 قرار داده شد.',
    why: 'اعداد کوچکتر از ۲ اول نیستند.'
  });

  let prevEdge = 'e_init_co';
  while (true) {
    const inRange = N <= M;
    testedK = '-';
    primeStatus = '-';
    pushStep({
      nodeId: 'cond_outer',
      edgeId: prevEdge,
      chosenOutEdgeId: inRange ? 'e_co_yes' : 'e_co_no',
      branchTaken: inRange ? 'yes' : 'no',
      codeLine: 2,
      title: `شرط حلقه بیرونی: آیا N <= M است؟ (${N} <= ${M})`,
      what: inRange
        ? `بله (${N} <= ${M}) ← وارد بررسی عدد N = ${N} می‌شویم.`
        : `خیر (${N} > ${M}) ← از سقف M عبور کردیم و حلقه بیرونی پایان می‌یابد.`,
      why: 'کنترل بازه اعداد ۲ تا M.'
    });

    if (!inRange) {
      pushStep({
        nodeId: 'end',
        edgeId: 'e_co_no',
        codeLine: 6,
        title: 'پایان الگوریتم تودرتو',
        what: `تمام اعداد اول تا ${M} چاپ شدند: [ ${out.join(', ')} ].`,
        why: 'توقف حلقه بیرونی.',
        isDone: true
      });
      break;
    }

    const kList = [];
    let isP = true;
    for (let k = 2; k * k <= N; k++) {
      kList.push(k);
      if (N % k === 0) {
        isP = false;
        break;
      }
    }
    testedK = kList.length ? kList.join(',') : 'none';
    primeStatus = isP ? 'Yes' : 'No';

    pushStep({
      nodeId: 'blk_prime',
      edgeId: 'e_co_yes',
      codeLine: 3,
      changedVars: ['k_inner', 'prime'],
      title: `اجرای بلاک درونی isPrime(${N})`,
      what: kList.length
        ? `حلقه درونی بلاک عدد اول مقسوم‌علیه‌های k = ${testedK} را برای ${N} آزمایش کرد ← نتیجه: ${isP ? 'اول است' : `اول نیست (بخش‌پذیر بر ${kList[kList.length - 1]})`}.`
        : `برای N = ${N} شرط k*k <= N از همان k=2 نادرست است ← نتیجه: اول است.`,
      why: 'قرار دادن الگوریتم عدد اول به صورت یک بلاک باعث می‌شود بدون شلوغ شدن فلوچارت، یک حلقه درونی داخل حلقه بیرونی اجرا شود.'
    });

    pushStep({
      nodeId: 'cond_p',
      edgeId: 'e_blk_cp',
      chosenOutEdgeId: isP ? 'e_cp_yes' : 'e_cp_no',
      branchTaken: isP ? 'yes' : 'no',
      codeLine: 4,
      title: `تصمیم‌گیری: آیا ${N} اول بود؟`,
      what: isP
        ? `بله! بلاک تشخیص داد ${N} اول است ← به بلوک چاپ می‌رویم.`
        : `خیر! ${N} اول نبود ← چاپ نمی‌شود و مستقیماً سراغ عدد بعدی می‌رویم.`,
      why: 'تنها اعداد اول باید در خروجی چاپ شوند.'
    });

    if (isP) {
      out.push(String(N));
      pushStep({
        nodeId: 'print',
        edgeId: 'e_cp_yes',
        codeLine: 4,
        title: `چاپ عدد اول: ${N}`,
        what: `عدد ${N} به لیست اعداد اول خروجی اضافه شد.`,
        why: 'ثبت نتیجه مثبت.'
      });
      prevEdge = 'e_print_inc';
    } else {
      prevEdge = 'e_cp_no';
    }

    N = N + 1;
    testedK = '-';
    primeStatus = '-';
    pushStep({
      nodeId: 'inc',
      edgeId: prevEdge,
      codeLine: 5,
      changedVars: ['N'],
      title: 'افزایش شمارنده حلقه بیرونی: N <- N + 1',
      what: `N به ${N} افزایش یافت و به بالای حلقه بیرونی برمی‌گردیم.`,
      why: 'آزمایش عدد بعدی تا رسیدن به M.'
    });
    prevEdge = 'e_inc_co';
  }

  return {
    viewBox: '0 0 700 535',
    nodes,
    edges,
    pseudoLines,
    pythonLines,
    columns: [
      { key: 'M', label: 'M' },
      { key: 'N', label: 'N' },
      { key: 'k_inner', label: 'k (درونی)' },
      { key: 'prime', label: 'اول؟' }
    ],
    steps
  };
}

/* 8. NESTED LOOP: Number Triangle Pattern 1..i (Lesson 10) */
function buildNestedPatternScenario(cfg) {
  const nVal = clampInt(cfg.n, 1, 6, 4);

  const nodes = [
    { id: 'start', type: 'oval', x: 310, y: 32, w: 136, h: 38, label: 'شروع (Start)', ltr: false, role: 'آغاز الگوریتم چاپ الگوی مثلثی عددی (حلقه تودرتو i و j).' },
    { id: 'read', type: 'io', x: 310, y: 94, w: 164, h: 40, label: 'Read N', ltr: true, role: 'تعیین تعداد سطرهای الگو.' },
    { id: 'init_i', type: 'process', x: 310, y: 156, w: 156, h: 40, label: 'i <- 1', ltr: true, role: 'شمارنده حلقه بیرونی (شماره سطر فعلی) از ۱ شروع می‌شود.' },
    { id: 'cond_i', type: 'diamond', x: 310, y: 236, w: 168, h: 64, label: 'i <= N ?', ltr: true, role: 'شرط حلقه بیرونی: آیا هنوز سطری برای چاپ باقی مانده است؟' },
    { id: 'end', type: 'oval', x: 112, y: 236, w: 132, h: 40, label: 'پایان (End)', ltr: false, role: 'اتمام چاپ هر N سطر الگو.' },
    { id: 'init_j', type: 'process', x: 310, y: 318, w: 156, h: 40, label: 'j <- 1', ltr: true, role: 'در شروع هر سطر، شمارنده حلقه درونی j باید دوباره به ۱ برگردد!' },
    { id: 'cond_j', type: 'diamond', x: 310, y: 400, w: 168, h: 64, label: 'j <= i ?', ltr: true, role: 'شرط حلقه درونی: در سطر iام، اعداد ۱ تا i را چاپ کن.' },
    { id: 'print_j', type: 'io', x: 310, y: 484, w: 164, h: 40, label: 'Print j (هم‌سطر)', ltr: false, role: 'چاپ عدد j در کنار اعداد قبلی همین سطر.' },
    { id: 'inc_j', type: 'process', x: 310, y: 550, w: 156, h: 40, label: 'j <- j + 1', ltr: true, role: 'افزایش شمارنده حلقه درونی.' },
    { id: 'newline', type: 'io', x: 512, y: 400, w: 152, h: 42, label: 'چاپ سطر جدید', ltr: false, role: 'با پایان حلقه درونی، مکان‌نما به خط بعدی می‌رود.' },
    { id: 'inc_i', type: 'process', x: 512, y: 318, w: 152, h: 40, label: 'i <- i + 1', ltr: true, role: 'افزایش شماره سطر در حلقه بیرونی.' }
  ];
  const edges = [
    { id: 'e_start_read', from: 'start', to: 'read', d: 'M 310 51 L 310 74' },
    { id: 'e_read_ii', from: 'read', to: 'init_i', d: 'M 310 114 L 310 136' },
    { id: 'e_ii_ci', from: 'init_i', to: 'cond_i', d: 'M 310 176 L 310 204' },
    { id: 'e_ci_no', from: 'cond_i', to: 'end', d: 'M 226 236 L 178 236', label: 'خیر', branch: 'no', lx: 202, ly: 223 },
    { id: 'e_ci_yes', from: 'cond_i', to: 'init_j', d: 'M 310 268 L 310 298', label: 'بله', branch: 'yes', lx: 332, ly: 282 },
    { id: 'e_ij_cj', from: 'init_j', to: 'cond_j', d: 'M 310 338 L 310 368' },
    { id: 'e_cj_yes', from: 'cond_j', to: 'print_j', d: 'M 310 432 L 310 464', label: 'بله', branch: 'yes', lx: 332, ly: 447 },
    { id: 'e_pj_incj', from: 'print_j', to: 'inc_j', d: 'M 310 504 L 310 530' },
    { id: 'e_incj_cj', from: 'inc_j', to: 'cond_j', d: 'M 232 550 L 112 550 L 112 400 L 226 400' },
    { id: 'e_cj_no', from: 'cond_j', to: 'newline', d: 'M 394 400 L 436 400', label: 'خیر', branch: 'no', lx: 414, ly: 387 },
    { id: 'e_nl_inci', from: 'newline', to: 'inc_i', d: 'M 512 379 L 512 338' },
    { id: 'e_inci_ci', from: 'inc_i', to: 'cond_i', d: 'M 512 298 L 512 236 L 394 236' }
  ];

  const pseudoLines = [
    'Start; Read N',
    'i <- 1',
    'While i <= N Do',
    '    j <- 1',
    '    While j <= i Do',
    '        Print j (inline); j <- j + 1',
    '    Print Newline; i <- i + 1',
    'End'
  ];

  const pythonLines = [
    'N = int(input())',
    'i = 1',
    'while i <= N:',
    '    j = 1',
    '    while j <= i:',
    '        print(j, end=""); j += 1',
    '    print(); i += 1',
    '# پایان'
  ];

  const steps = [];
  let N = null, i = null, j = null, lineStr = '';
  const lines = [];

  function pushStep(opts) {
    steps.push({
      nodeId: opts.nodeId,
      edgeId: opts.edgeId || null,
      chosenOutEdgeId: opts.chosenOutEdgeId || null,
      branchTaken: opts.branchTaken || null,
      codeLine: opts.codeLine,
      vars: {
        N: N === null ? '-' : N,
        i: i === null ? '-' : i,
        j: j === null ? '-' : j,
        line: lineStr === '' ? '-' : lineStr
      },
      changedVars: opts.changedVars || [],
      outputLines: lines.concat(lineStr ? [lineStr] : []),
      title: opts.title,
      what: opts.what,
      why: opts.why,
      isDone: !!opts.isDone,
      isError: false
    });
  }

  pushStep({
    nodeId: 'start',
    codeLine: 0,
    title: 'شروع الگوریتم حلقه تودرتو (الگوی 1..i)',
    what: 'اجرای الگوی مثلثی عددی (1، 12، 123، ...) آغاز می‌شود.',
    why: 'برای چاپ ساختار دو بعدی (سطر و ستون) به دو حلقه تودرتو نیاز داریم: i برای سطرها و j برای ستون‌ها.'
  });

  N = nVal;
  pushStep({
    nodeId: 'read',
    edgeId: 'e_start_read',
    codeLine: 0,
    changedVars: ['N'],
    title: `خواندن تعداد سطرها: N = ${N}`,
    what: `تعداد کل سطرها N = ${N} تعیین شد.`,
    why: 'مشخص کردن مرز حلقه بیرونی.'
  });

  i = 1;
  pushStep({
    nodeId: 'init_i',
    edgeId: 'e_read_ii',
    codeLine: 1,
    changedVars: ['i'],
    title: 'مقداردهی حلقه بیرونی: i <- 1',
    what: 'شمارنده سطر روی ۱ قرار گرفت.',
    why: 'چاپ از سطر اول شروع می‌شود.'
  });

  let prevOuterEdge = 'e_ii_ci';
  while (true) {
    const outerCond = i <= N;
    pushStep({
      nodeId: 'cond_i',
      edgeId: prevOuterEdge,
      chosenOutEdgeId: outerCond ? 'e_ci_yes' : 'e_ci_no',
      branchTaken: outerCond ? 'yes' : 'no',
      codeLine: 2,
      title: `شرط حلقه بیرونی: آیا i <= N است؟ (${i} <= ${N})`,
      what: outerCond
        ? `بله (${i} <= ${N}) ← وارد ساخت سطر ${i}ام می‌شویم.`
        : `خیر (${i} > ${N}) ← هر ${N} سطر چاپ شدند و از الگوریتم خارج می‌شویم.`,
      why: 'کنترل تعداد سطرهای الگو.'
    });

    if (!outerCond) {
      pushStep({
        nodeId: 'end',
        edgeId: 'e_ci_no',
        codeLine: 7,
        title: 'پایان الگوریتم الگو',
        what: `الگوی کامل تا سطر ${N} با موفقیت رسم شد.`,
        why: 'خاتمه حلقه بیرونی.',
        isDone: true
      });
      break;
    }

    j = 1;
    lineStr = '';
    pushStep({
      nodeId: 'init_j',
      edgeId: 'e_ci_yes',
      codeLine: 3,
      changedVars: ['j'],
      title: 'ریست حلقه درونی: j <- 1',
      what: `در ابتدای سطر ${i}ام، مقدار j دوباره برابر ۱ قرار داده شد.`,
      why: 'اگر j <- 1 داخل حلقه بیرونی نباشد، در سطر دوم چاپ از عدد ۱ شروع نمی‌شود.'
    });

    let prevInnerEdge = 'e_ij_cj';
    while (true) {
      const innerCond = j <= i;
      pushStep({
        nodeId: 'cond_j',
        edgeId: prevInnerEdge,
        chosenOutEdgeId: innerCond ? 'e_cj_yes' : 'e_cj_no',
        branchTaken: innerCond ? 'yes' : 'no',
        codeLine: 4,
        title: `شرط حلقه درونی: آیا j <= i است؟ (${j} <= ${i})`,
        what: innerCond
          ? `بله (${j} <= ${i}) ← باید عدد ${j} را در سطر ${i}ام چاپ کنیم.`
          : `خیر (${j} > ${i}) ← تمام اعداد سطر ${i}ام چاپ شده‌اند؛ از حلقه درونی خارج شده و به سطر جدید می‌رویم.`,
        why: 'تعداد اعداد هر سطر دقیقاً برابر شماره آن سطر (i) است.'
      });

      if (!innerCond) {
        lines.push(lineStr);
        lineStr = '';
        pushStep({
          nodeId: 'newline',
          edgeId: 'e_cj_no',
          codeLine: 6,
          changedVars: ['line'],
          title: 'رفتن به سطر جدید',
          what: `سطر ${i}ام با مقدار «${lines[lines.length - 1]}» کامل شد و مکان‌نما به خط پایین رفت.`,
          why: 'جدا کردن سطرهای الگو از هم.'
        });

        i = i + 1;
        j = '-';
        pushStep({
          nodeId: 'inc_i',
          edgeId: 'e_nl_inci',
          codeLine: 6,
          changedVars: ['i'],
          title: 'افزایش شماره سطر: i <- i + 1',
          what: `شمارنده حلقه بیرونی i به ${i} تغییر کرد.`,
          why: 'آماده شدن برای سطر بعدی الگو.'
        });
        prevOuterEdge = 'e_inci_ci';
        break;
      }

      lineStr = lineStr + String(j);
      pushStep({
        nodeId: 'print_j',
        edgeId: 'e_cj_yes',
        codeLine: 5,
        changedVars: ['line'],
        title: `چاپ هم‌سطر j = ${j}`,
        what: `عدد ${j} در سطر فعلی چاپ شد (محتوای فعلی سطر: ${lineStr}).`,
        why: 'ساخت رشته سطری مانند 123... مطابق جدول انتهای جزوه.'
      });

      j = j + 1;
      pushStep({
        nodeId: 'inc_j',
        edgeId: 'e_pj_incj',
        codeLine: 5,
        changedVars: ['j'],
        title: 'افزایش ستون: j <- j + 1',
        what: `شمارنده حلقه درونی j به ${j} رسید.`,
        why: 'حرکت به عدد بعدی در همین سطر.'
      });
      prevInnerEdge = 'e_incj_cj';
    }
  }

  return {
    viewBox: '0 0 700 590',
    nodes,
    edges,
    pseudoLines,
    pythonLines,
    columns: [
      { key: 'N', label: 'N' },
      { key: 'i', label: 'i' },
      { key: 'j', label: 'j' },
      { key: 'line', label: 'سطر فعلی' }
    ],
    steps
  };
}
