'use strict';

// ── Localized UI dictionary ──────────────────────────────────────────────────
const UI_TEXTS = {
  en: {
    subtitle: '🗣️ Human language for data',
    pageBtn: 'Page',
    detected: 'Found JSON on active tab!',
    importBtn: 'Import',
    tabHum: '📝 Humanize',
    tabDiff: '🔀 Diff',
    tabHist: '🕒 History',
    tabSet: '⚙️ Settings',
    samples: 'Sample:',
    sUser: 'user',
    sApi: 'api',
    sErr: 'error',
    inputPh: 'Paste JSON / YAML / TOML or drop a file here... (Ctrl+Enter to run)',
    btnRun: 'Humanize →',
    resLbl: 'Result',
    btnSpeak: 'Listen',
    btnSpeaking: 'Stop',
    btnCopy: 'Copy',
    btnSave: 'Save',
    outPlaceholder: 'Humanized prose will appear here...',
    diffA: 'Original (Before)',
    diffB: 'Updated (After)',
    diffRun: 'Compare Differences →',
    diffPlaceholder: 'Changes summary will appear here...',
    diffHint: 'Drop files or paste (JSON/YAML/TOML):',
    diffSwap: 'Swap',
    diffSample: 'Sample',
    histTitle: 'Recent Snippets',
    histClear: 'Clear',
    histEmpty: 'No history yet. Humanize some data first!',
    setEng: 'Engine',
    setKey: 'API Key',
    setKeyNote: 'Stored securely in your local browser storage.',
    setOllama: 'Ollama URL & Model',
    setLang: 'Default Output Language',
    setBadge: 'Show floating "Humanize JSON" button on JSON pages',
    btnSaveSet: 'Save Settings',
    setSaved: '✓ Settings saved successfully!',
    emptyWarn: '⚠ Please paste some input first',
    parseErr: '✖ Error: ',
    copied: '✓ Copied',
    prettifyTitle: 'Format / Prettify (2 spaces)',
    clearTitle: 'Clear input',
    aiMissingKey: 'API key is required for this AI engine. Add it in Settings.',
    aiWorking: 'Humanizing with AI…',
  },
  ru: {
    subtitle: '🗣️ Понятный язык для данных',
    pageBtn: 'Вкладка',
    detected: 'Обнаружен JSON на открытой странице!',
    importBtn: 'Вставить',
    tabHum: '📝 Очеловечить',
    tabDiff: '🔀 Сравнение',
    tabHist: '🕒 История',
    tabSet: '⚙️ Настройки',
    samples: 'Примеры:',
    sUser: 'пользователь',
    sApi: 'ответ API',
    sErr: 'ошибка',
    inputPh: 'Вставьте JSON / YAML / TOML или перетащите файл... (Ctrl+Enter)',
    btnRun: 'Очеловечить →',
    resLbl: 'Результат',
    btnSpeak: 'Слушать',
    btnSpeaking: 'Стоп',
    btnCopy: 'Копировать',
    btnSave: 'Скачать',
    outPlaceholder: 'Здесь появится понятный текст на человеческом языке...',
    diffA: 'До (Оригинал)',
    diffB: 'После (Обновленный)',
    diffRun: 'Сравнить различия →',
    diffPlaceholder: 'Сводка различий появится здесь...',
    diffHint: 'Перетащите файлы или вставьте (JSON/YAML/TOML):',
    diffSwap: 'Поменять',
    diffSample: 'Пример',
    histTitle: 'Недавние запросы',
    histClear: 'Очистить',
    histEmpty: 'История пуста. Сначала обработайте данные!',
    setEng: 'Движок обработки',
    setKey: 'API-ключ',
    setKeyNote: 'Хранится локально в вашем браузере, безопасно.',
    setOllama: 'URL и модель Ollama',
    setLang: 'Язык вывода по умолчанию',
    setBadge: 'Показывать кнопку «Очеловечить JSON» на JSON-страницах',
    btnSaveSet: 'Сохранить настройки',
    setSaved: '✓ Настройки успешно сохранены!',
    emptyWarn: '⚠ Вставьте данные JSON, YAML или TOML',
    parseErr: '✖ Ошибка: ',
    copied: '✓ Скопировано',
    prettifyTitle: 'Форматировать (отступы 2 пробела)',
    clearTitle: 'Очистить поле',
    aiMissingKey: 'Для этого ИИ-движка требуется API-ключ. Укажите его в Настройках.',
    aiWorking: 'Обработка через ИИ…',
  }
};

// ── Samples ──────────────────────────────────────────────────────────────────
const SAMPLES = {
  user: `{
  "id": "usr_8f3k2",
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "age": 28,
  "password": "hunter2",
  "balance": 4250.75,
  "created_at": "2024-03-15T10:30:00Z",
  "last_login": "2024-06-28T14:22:00Z",
  "is_active": true,
  "address": { "city": "San Francisco", "country": "US" },
  "tags": ["premium", "early-adopter"]
}`,
  api: `{
  "data": {
    "courses": [
      { "id": 101, "title": "Intro to AI", "rating": 9.2 },
      { "id": 102, "title": "Modern JavaScript", "rating": 8.8 }
    ],
    "total": 42
  },
  "meta": { "page": 1, "per_page": 2, "took_ms": 34 }
}`,
  error: `{
  "error": {
    "code": 403,
    "message": "Access denied",
    "details": "Insufficient permissions to view billing details"
  },
  "timestamp": "2024-08-10T12:00:00Z"
}`
};

// ── State ────────────────────────────────────────────────────────────────────
let currentFmt = 'json';
let currentLang = 'en';
let config = {
  engine: 'local',
  apiKey: '',
  ollamaUrl: 'http://localhost:11434',
  ollamaModel: 'llama3.2',
  defaultLang: 'en',
  showBadge: true,
  mode: 'structured',
  outFmt: 'plain'
};
let isSpeaking = false;
let detectedPageJson = null;

// ── Storage Helpers ──────────────────────────────────────────────────────────
async function storageGet(keys) {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    return await chrome.storage.local.get(keys);
  }
  return {};
}

async function storageSet(obj) {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    await chrome.storage.local.set(obj);
  }
}

async function copyTextSafely(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      return true;
    } catch {
      return false;
    }
  }
}

// ── AI Engine Callers ────────────────────────────────────────────────────────
function buildAiPrompt(parsed, mode, outFmt, lang) {
  const langName = lang === 'ru' ? 'Russian' : 'English';
  const snippet = JSON.stringify(parsed, null, 2).slice(0, 12000);
  return (
    `Transform the following structured data into clear, natural, human-readable ${langName}.\n` +
    `Mode: ${mode}. Output format: ${outFmt}.\n` +
    `Rules: Mask any passwords, tokens, or secrets as "*** (hidden for security)". ` +
    `Format dates, money, durations, and booleans naturally. Return only the humanized text without markdown fences unless format is markdown.\n\n` +
    `Data:\n${snippet}`
  );
}

async function humanizeWithAI(parsed, mode, outFmt, lang) {
  const prompt = buildAiPrompt(parsed, mode, outFmt, lang);
  const t = UI_TEXTS[lang] || UI_TEXTS.en;

  if (config.engine === 'openai') {
    if (!config.apiKey) throw new Error(t.aiMissingKey);
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3
      })
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.error?.message || `OpenAI HTTP ${res.status}`);
    const content = json?.choices?.[0]?.message?.content;
    if (!content) throw new Error('Empty response from OpenAI');
    return content.trim();
  }

  if (config.engine === 'anthropic') {
    if (!config.apiKey) throw new Error(t.aiMissingKey);
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: 'claude-3-5-haiku-latest',
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }]
      })
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.error?.message || `Anthropic HTTP ${res.status}`);
    const content = json?.content?.[0]?.text;
    if (!content) throw new Error('Empty response from Anthropic');
    return content.trim();
  }

  if (config.engine === 'ollama') {
    const baseUrl = (config.ollamaUrl || 'http://localhost:11434').replace(/\/+$/, '');
    const model = config.ollamaModel || 'llama3.2';
    const res = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt, stream: false })
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.error || `Ollama HTTP ${res.status}`);
    if (!json.response) throw new Error('Empty response from Ollama');
    return json.response.trim();
  }

  throw new Error(`Unknown engine: ${config.engine}`);
}

// ── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  const stored = await storageGet([
    'jh_engine', 'jh_api_key', 'jh_ollama_url', 'jh_ollama_model',
    'jh_lang', 'jh_show_badge', 'jh_mode', 'jh_out_fmt'
  ]);

  if (stored.jh_engine) config.engine = stored.jh_engine;
  if (stored.jh_api_key) config.apiKey = stored.jh_api_key;
  if (stored.jh_ollama_url) config.ollamaUrl = stored.jh_ollama_url;
  if (stored.jh_ollama_model) config.ollamaModel = stored.jh_ollama_model;
  if (stored.jh_show_badge !== undefined) config.showBadge = stored.jh_show_badge;
  if (stored.jh_mode) config.mode = stored.jh_mode;
  if (stored.jh_out_fmt) config.outFmt = stored.jh_out_fmt;

  if (stored.jh_lang) {
    config.defaultLang = stored.jh_lang;
    currentLang = stored.jh_lang;
  } else if (navigator.language && navigator.language.toLowerCase().startsWith('ru')) {
    currentLang = 'ru';
    config.defaultLang = 'ru';
  }

  document.getElementById('lang-select').value = currentLang;
  document.getElementById('sel-mode').value = config.mode;
  document.getElementById('sel-format').value = config.outFmt;
  applyLocalization(currentLang);

  document.getElementById('cfg-engine').value = config.engine;
  document.getElementById('cfg-api-key').value = config.apiKey;
  document.getElementById('cfg-ollama-url').value = config.ollamaUrl;
  document.getElementById('cfg-ollama-model').value = config.ollamaModel;
  document.getElementById('cfg-lang').value = config.defaultLang === 'ru' ? 'Russian' : 'English';
  document.getElementById('cfg-show-badge').checked = config.showBadge;
  updateEngineFieldsVisibility();

  document.getElementById('input-text').value = SAMPLES.user;

  setupTabs();
  setupFormats();
  setupSamples();
  setupDragAndDrop();
  setupActions();
  setupHistory();
  setupSettings();
  setupActiveTabDetector();
});

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function applyLocalization(lang) {
  const t = UI_TEXTS[lang] || UI_TEXTS.en;

  setText('hdr-sub', t.subtitle);
  setText('lbl-page-btn', t.pageBtn);
  setText('lbl-detected', t.detected);
  setText('btn-load-detected', t.importBtn);

  setText('nav-hum', t.tabHum);
  setText('nav-diff', t.tabDiff);
  setText('nav-hist', t.tabHist);
  setText('nav-set', t.tabSet);

  setText('lbl-samples', t.samples);
  setText('s-user', t.sUser);
  setText('s-api', t.sApi);
  setText('s-err', t.sErr);

  const inputEl = document.getElementById('input-text');
  if (inputEl) inputEl.placeholder = t.inputPh;
  setText('btn-run', t.btnRun);

  setText('lbl-res', t.resLbl);
  setText('lbl-speak', isSpeaking ? t.btnSpeaking : t.btnSpeak);
  setText('lbl-copy', t.btnCopy);
  setText('lbl-save', t.btnSave);

  const out = document.getElementById('output-text');
  if (out && out.classList.contains('placeholder')) {
    out.textContent = t.outPlaceholder;
  }

  setText('lbl-diff-a', t.diffA);
  setText('lbl-diff-b', t.diffB);
  setText('btn-diff-run', t.diffRun);
  setText('lbl-diff-hint', t.diffHint);
  setText('lbl-diff-swap', t.diffSwap);
  setText('lbl-diff-sample', t.diffSample);

  const prettify = document.getElementById('btn-prettify');
  if (prettify) prettify.title = t.prettifyTitle;
  const clearBtn = document.getElementById('btn-clear');
  if (clearBtn) clearBtn.title = t.clearTitle;

  const diffOut = document.getElementById('diff-output');
  if (diffOut && diffOut.classList.contains('placeholder')) {
    diffOut.textContent = t.diffPlaceholder;
  }

  setText('lbl-hist-title', t.histTitle);
  setText('lbl-hist-clear', t.histClear);
  setText('hist-empty', t.histEmpty);

  setText('lbl-set-eng', t.setEng);
  setText('lbl-set-key', t.setKey);
  setText('lbl-set-key-note', t.setKeyNote);
  setText('lbl-set-ollama', t.setOllama);
  setText('lbl-set-lang', t.setLang);
  setText('lbl-set-badge', t.setBadge);
  setText('btn-save-settings', t.btnSaveSet);
}

function updateEngineFieldsVisibility() {
  const engine = document.getElementById('cfg-engine').value;
  document.getElementById('group-api-key').style.display =
    (engine === 'openai' || engine === 'anthropic') ? 'flex' : 'none';
  document.getElementById('group-ollama').style.display =
    (engine === 'ollama') ? 'flex' : 'none';
}

function switchTab(tabName) {
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tabName));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.toggle('active', c.id === `tab-${tabName}`));
  if (tabName === 'history') renderHistoryList();
}

function setupTabs() {
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });
}

function setupFormats() {
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      selectChip(chip.dataset.fmt);
    });
  });

  // Auto-detect format on paste
  const inputEl = document.getElementById('input-text');
  inputEl.addEventListener('paste', () => {
    setTimeout(() => {
      const val = inputEl.value.trim();
      if (val && typeof detectBrowserFormat === 'function') {
        selectChip(detectBrowserFormat(val));
      }
    }, 0);
  });

  document.getElementById('lang-select').addEventListener('change', (e) => {
    currentLang = e.target.value;
    applyLocalization(currentLang);
    const raw = document.getElementById('input-text').value.trim();
    const out = document.getElementById('output-text');
    if (raw && !out.classList.contains('placeholder')) {
      document.getElementById('btn-run').click();
    }
  });
}

function setupSamples() {
  document.querySelectorAll('.sample-btn[data-sample]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sample = SAMPLES[btn.dataset.sample];
      if (sample) {
        document.getElementById('input-text').value = sample;
        selectChip('json');
      }
    });
  });

  const prettifyBtn = document.getElementById('btn-prettify');
  if (prettifyBtn) {
    prettifyBtn.addEventListener('click', () => {
      const textarea = document.getElementById('input-text');
      const raw = textarea.value.trim();
      if (!raw) return;
      try {
        const parsed = parseBrowserData(raw, currentFmt);
        if ((currentFmt === 'yaml' || currentFmt === 'yml') && typeof jsyaml !== 'undefined') {
          textarea.value = jsyaml.dump(parsed, { indent: 2 });
        } else {
          textarea.value = JSON.stringify(parsed, null, 2);
        }
      } catch {
        textarea.style.borderColor = '#ff6b6b';
        setTimeout(() => { textarea.style.borderColor = ''; }, 1000);
      }
    });
  }

  const clearBtn = document.getElementById('btn-clear');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      document.getElementById('input-text').value = '';
      const out = document.getElementById('output-text');
      out.className = 'output-pane placeholder';
      out.textContent = UI_TEXTS[currentLang].outPlaceholder;
      const statsEl = document.getElementById('popup-stats');
      if (statsEl) statsEl.style.display = 'none';
    });
  }

  const diffSampleBtn = document.getElementById('btn-diff-sample');
  if (diffSampleBtn) {
    diffSampleBtn.addEventListener('click', () => {
      document.getElementById('diff-a').value = JSON.stringify({
        user: { name: "Alice Johnson", city: "San Francisco" },
        plan: "standard",
        quota: 1000,
        features: ["chat", "export"]
      }, null, 2);

      document.getElementById('diff-b').value = JSON.stringify({
        user: { name: "Alice Johnson", city: "New York" },
        plan: "pro",
        quota: 50000,
        features: ["chat", "export", "teamwork"],
        verified: true
      }, null, 2);

      document.getElementById('btn-diff-run').click();
    });
  }

  const diffSwapBtn = document.getElementById('btn-diff-swap');
  if (diffSwapBtn) {
    diffSwapBtn.addEventListener('click', () => {
      const a = document.getElementById('diff-a');
      const b = document.getElementById('diff-b');
      const tmp = a.value;
      a.value = b.value;
      b.value = tmp;
    });
  }

  const diffClearBtn = document.getElementById('btn-diff-clear');
  if (diffClearBtn) {
    diffClearBtn.addEventListener('click', () => {
      document.getElementById('diff-a').value = '';
      document.getElementById('diff-b').value = '';
      const diffOut = document.getElementById('diff-output');
      diffOut.className = 'output-pane placeholder';
      diffOut.textContent = UI_TEXTS[currentLang].diffPlaceholder;
    });
  }
}

function bindDropZone(targetEl, onContent, onExtension) {
  if (!targetEl) return;
  targetEl.addEventListener('dragover', (e) => {
    e.preventDefault();
    targetEl.classList.add('dragover');
  });
  targetEl.addEventListener('dragleave', () => {
    targetEl.classList.remove('dragover');
  });
  targetEl.addEventListener('drop', (e) => {
    e.preventDefault();
    targetEl.classList.remove('dragover');
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = evt.target.result;
        onContent(text);
        const ext = (file.name || '').split('.').pop().toLowerCase();
        if (onExtension) onExtension(ext, text);
      };
      reader.onerror = () => {
        console.error('Failed to read dropped file');
      };
      reader.readAsText(file);
    }
  });
}

function setupDragAndDrop() {
  const mainInput = document.getElementById('input-text');
  bindDropZone(mainInput, (text) => {
    mainInput.value = text;
  }, (ext, text) => {
    if (ext === 'yaml' || ext === 'yml') selectChip('yaml');
    else if (ext === 'toml') selectChip('toml');
    else if (ext === 'json') selectChip('json');
    else if (typeof detectBrowserFormat === 'function') selectChip(detectBrowserFormat(text));
  });

  const diffA = document.getElementById('diff-a');
  bindDropZone(diffA, (text) => { diffA.value = text; });

  const diffB = document.getElementById('diff-b');
  bindDropZone(diffB, (text) => { diffB.value = text; });
}

function selectChip(fmt) {
  currentFmt = fmt;
  document.querySelectorAll('.chip').forEach(c => {
    c.classList.toggle('active', c.dataset.fmt === fmt);
  });
}

// ── History Management ───────────────────────────────────────────────────────
async function saveToHistory(rawInput, fmt, outputPreview) {
  const { jh_history = [] } = await storageGet(['jh_history']);
  const entry = {
    id: Date.now(),
    fmt,
    input: rawInput.slice(0, 8000),
    preview: outputPreview.replace(/\s+/g, ' ').slice(0, 90),
    ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
  const deduped = jh_history.filter(item => item.input !== entry.input);
  const updated = [entry, ...deduped].slice(0, 10);
  await storageSet({ jh_history: updated });
}

async function renderHistoryList() {
  const listEl = document.getElementById('history-list');
  if (!listEl) return;
  const t = UI_TEXTS[currentLang] || UI_TEXTS.en;
  const { jh_history = [] } = await storageGet(['jh_history']);

  if (!jh_history.length) {
    listEl.innerHTML = `<div class="output-pane placeholder" id="hist-empty">${t.histEmpty}</div>`;
    return;
  }

  listEl.innerHTML = '';
  jh_history.forEach(item => {
    const card = document.createElement('div');
    card.className = 'history-item';

    const meta = document.createElement('div');
    meta.className = 'history-meta';

    const badge = document.createElement('span');
    badge.className = 'history-badge';
    badge.textContent = item.fmt || 'json';

    const time = document.createElement('span');
    time.textContent = item.ts || '';

    meta.appendChild(badge);
    meta.appendChild(time);

    const preview = document.createElement('div');
    preview.className = 'history-preview';
    preview.textContent = item.preview || item.input.slice(0, 80);

    card.appendChild(meta);
    card.appendChild(preview);

    card.addEventListener('click', () => {
      document.getElementById('input-text').value = item.input;
      selectChip(item.fmt || 'json');
      switchTab('humanize');
      document.getElementById('btn-run').click();
    });

    listEl.appendChild(card);
  });
}

function setupHistory() {
  const clearBtn = document.getElementById('btn-hist-clear');
  if (clearBtn) {
    clearBtn.addEventListener('click', async () => {
      await storageSet({ jh_history: [] });
      renderHistoryList();
    });
  }
}

// ── Main Actions ─────────────────────────────────────────────────────────────
function setupActions() {
  const runBtn = document.getElementById('btn-run');
  const outPane = document.getElementById('output-text');
  const t = () => UI_TEXTS[currentLang] || UI_TEXTS.en;

  // Ctrl+Enter / Cmd+Enter shortcuts
  document.getElementById('input-text').addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      runBtn.click();
    }
  });
  ['diff-a', 'diff-b'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          document.getElementById('btn-diff-run').click();
        }
      });
    }
  });

  runBtn.addEventListener('click', async () => {
    const raw = document.getElementById('input-text').value.trim();
    if (!raw) {
      outPane.textContent = t().emptyWarn;
      outPane.className = 'output-pane error';
      return;
    }

    const mode = document.getElementById('sel-mode').value;
    const outFmt = document.getElementById('sel-format').value;

    if (config.engine !== 'local') {
      outPane.textContent = t().aiWorking;
      outPane.className = 'output-pane placeholder';
    }

    try {
      const parsed = parseBrowserData(raw, currentFmt);
      const result = config.engine === 'local'
        ? humanizeEngine(parsed, currentFmt, outFmt, mode, currentLang)
        : await humanizeWithAI(parsed, mode, outFmt, currentLang);

      outPane.textContent = result;
      outPane.className = 'output-pane';

      // Insights & stats
      const statsEl = document.getElementById('popup-stats');
      if (statsEl) {
        const words = result.trim().split(/\s+/).filter(Boolean).length;
        const readingSecs = Math.max(1, Math.round(words / 3.5));
        const info = typeof analyzeBrowserData === 'function' ? analyzeBrowserData(parsed) : null;
        if (info) {
          const secPart = info.sensitive > 0
            ? (currentLang === 'ru' ? ` · 🔒${info.sensitive}` : ` · 🔒${info.sensitive}`)
            : '';
          document.getElementById('pop-insights').textContent = currentLang === 'ru'
            ? `полей: ${info.keys} · глуб: ${info.maxDepth}${secPart}`
            : `keys: ${info.keys} · depth: ${info.maxDepth}${secPart}`;
        }
        document.getElementById('pop-words').textContent = currentLang === 'ru' ? `слов: ${words}` : `words: ${words}`;
        document.getElementById('pop-read').textContent = currentLang === 'ru' ? `чтение: ~${readingSecs} сек` : `read: ~${readingSecs}s`;
        statsEl.style.display = 'flex';
      }

      saveToHistory(raw, currentFmt, result).catch(() => {});
    } catch (err) {
      outPane.textContent = t().parseErr + err.message;
      outPane.className = 'output-pane error';
      const statsEl = document.getElementById('popup-stats');
      if (statsEl) statsEl.style.display = 'none';
    }
  });

  // Persist & re-run on mode/format change
  document.getElementById('sel-mode').addEventListener('change', (e) => {
    config.mode = e.target.value;
    storageSet({ jh_mode: config.mode });
    const raw = document.getElementById('input-text').value.trim();
    if (raw && !outPane.classList.contains('placeholder')) {
      runBtn.click();
    }
  });

  document.getElementById('sel-format').addEventListener('change', (e) => {
    config.outFmt = e.target.value;
    storageSet({ jh_out_fmt: config.outFmt });
    const raw = document.getElementById('input-text').value.trim();
    if (raw && !outPane.classList.contains('placeholder')) {
      runBtn.click();
    }
  });

  // Diff run (supports JSON, YAML, TOML auto-detection!)
  document.getElementById('btn-diff-run').addEventListener('click', () => {
    const diffA = document.getElementById('diff-a').value.trim();
    const diffB = document.getElementById('diff-b').value.trim();
    const diffOut = document.getElementById('diff-output');

    if (!diffA || !diffB) {
      diffOut.textContent = currentLang === 'ru'
        ? '⚠ Введите оба фрагмента для сравнения'
        : '⚠ Please provide both values to compare';
      diffOut.className = 'output-pane error';
      return;
    }

    try {
      const parsedA = parseBrowserData(diffA, 'auto');
      const parsedB = parseBrowserData(diffB, 'auto');
      diffOut.textContent = diffBrowserData(parsedA, parsedB, currentLang);
      diffOut.className = 'output-pane';
    } catch (err) {
      diffOut.textContent = '✖ ' + err.message;
      diffOut.className = 'output-pane error';
    }
  });

  // Copy Diff button
  const diffCopyBtn = document.getElementById('btn-diff-copy');
  if (diffCopyBtn) {
    diffCopyBtn.addEventListener('click', async () => {
      const diffOut = document.getElementById('diff-output');
      const text = diffOut.textContent;
      if (text && !diffOut.classList.contains('placeholder')) {
        await copyTextSafely(text);
        diffCopyBtn.textContent = '✓';
        setTimeout(() => { diffCopyBtn.textContent = '📋'; }, 1500);
      }
    });
  }

  // Copy button
  document.getElementById('btn-copy').addEventListener('click', async () => {
    const text = outPane.textContent;
    if (text && !outPane.classList.contains('placeholder')) {
      const ok = await copyTextSafely(text);
      const btn = document.getElementById('lbl-copy');
      const orig = btn.textContent;
      btn.textContent = ok ? t().copied : '✖';
      setTimeout(() => { btn.textContent = orig; }, 1500);
    }
  });

  // Download button with format-aware extension
  document.getElementById('btn-download').addEventListener('click', () => {
    const text = outPane.textContent;
    if (text && !outPane.classList.contains('placeholder')) {
      const outFmt = document.getElementById('sel-format').value;
      const extMap = { markdown: 'md', html: 'html', csv: 'csv' };
      const mimeMap = { markdown: 'text/markdown', html: 'text/html', csv: 'text/csv' };
      const ext = extMap[outFmt] || 'txt';
      const mime = mimeMap[outFmt] || 'text/plain';
      const blob = new Blob([text], { type: `${mime};charset=utf-8` });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `humanized-${Date.now()}.${ext}`;
      a.click();
      URL.revokeObjectURL(url);
    }
  });

  // Text-to-speech button
  document.getElementById('btn-speak').addEventListener('click', () => {
    const text = outPane.textContent;
    if (!text || outPane.classList.contains('placeholder')) return;

    if (!('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      isSpeaking = false;
      document.getElementById('lbl-speak').textContent = t().btnSpeak;
      document.getElementById('btn-speak').classList.remove('speaking');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = currentLang === 'ru' ? 'ru-RU' : 'en-US';
    utterance.rate = 1.0;

    utterance.onstart = () => {
      isSpeaking = true;
      document.getElementById('lbl-speak').textContent = t().btnSpeaking;
      document.getElementById('btn-speak').classList.add('speaking');
    };

    utterance.onend = utterance.onerror = () => {
      isSpeaking = false;
      document.getElementById('lbl-speak').textContent = t().btnSpeak;
      document.getElementById('btn-speak').classList.remove('speaking');
    };

    window.speechSynthesis.speak(utterance);
  });
}

function setupSettings() {
  document.getElementById('cfg-engine').addEventListener('change', updateEngineFieldsVisibility);

  document.getElementById('btn-save-settings').addEventListener('click', async () => {
    const engine = document.getElementById('cfg-engine').value;
    const apiKey = document.getElementById('cfg-api-key').value.trim();
    const ollamaUrl = document.getElementById('cfg-ollama-url').value.trim() || 'http://localhost:11434';
    const ollamaModel = document.getElementById('cfg-ollama-model').value.trim() || 'llama3.2';
    const lang = document.getElementById('cfg-lang').value === 'Russian' ? 'ru' : 'en';
    const showBadge = document.getElementById('cfg-show-badge').checked;

    await storageSet({
      jh_engine: engine,
      jh_api_key: apiKey,
      jh_ollama_url: ollamaUrl,
      jh_ollama_model: ollamaModel,
      jh_lang: lang,
      jh_show_badge: showBadge
    });

    config.engine = engine;
    config.apiKey = apiKey;
    config.ollamaUrl = ollamaUrl;
    config.ollamaModel = ollamaModel;
    config.defaultLang = lang;
    config.showBadge = showBadge;
    currentLang = lang;
    document.getElementById('lang-select').value = lang;
    applyLocalization(currentLang);

    const status = document.getElementById('settings-status');
    status.textContent = UI_TEXTS[currentLang].setSaved;
    status.style.color = 'var(--green)';
    setTimeout(() => { status.textContent = ''; }, 2000);
  });
}

// Active Tab Inspector & Grabber
function setupActiveTabDetector() {
  const btn = document.getElementById('btn-from-tab');
  const banner = document.getElementById('tab-detect-banner');
  const loadBtn = document.getElementById('btn-load-detected');

  async function checkActiveTab() {
    if (typeof chrome === 'undefined' || !chrome.tabs) return;

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !tab.id) return;
      if (tab.url && /^(chrome|edge|about|chrome-extension):\/\//i.test(tab.url)) return;

      const [result] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const pre = document.querySelector('pre');
          const text = (pre ? pre.innerText : document.body.innerText).trim();
          if ((text.startsWith('{') && text.endsWith('}')) || (text.startsWith('[') && text.endsWith(']'))) {
            try {
              JSON.parse(text);
              return text;
            } catch {}
          }
          return null;
        }
      });

      if (result && result.result) {
        detectedPageJson = result.result;
        banner.style.display = 'flex';
      }
    } catch {
      // Quiet fail on restricted tabs
    }
  }

  checkActiveTab();

  loadBtn.addEventListener('click', () => {
    if (detectedPageJson) {
      document.getElementById('input-text').value = detectedPageJson;
      selectChip('json');
      banner.style.display = 'none';
      switchTab('humanize');
      document.getElementById('btn-run').click();
    }
  });

  btn.addEventListener('click', async () => {
    if (typeof chrome === 'undefined' || !chrome.tabs) return;

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !tab.id) return;

      const [result] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const pre = document.querySelector('pre');
          return (pre ? pre.innerText : document.body.innerText).trim();
        }
      });

      if (result && result.result) {
        const grabbed = result.result;
        document.getElementById('input-text').value = grabbed;
        const fmt = typeof detectBrowserFormat === 'function' ? detectBrowserFormat(grabbed) : 'json';
        selectChip(fmt);
        switchTab('humanize');
        document.getElementById('btn-run').click();
      }
    } catch (err) {
      const outPane = document.getElementById('output-text');
      outPane.textContent = (currentLang === 'ru'
        ? '✖ Не удалось прочитать активную вкладку (системная страница браузера).'
        : '✖ Cannot read active tab (restricted browser page).');
      outPane.className = 'output-pane error';
      console.warn('Could not grab content from tab:', err);
    }
  });
}
