'use strict';

// ─────────────────────────────────────────────────────────────────────────────
//  json-humanized · Content Script
//  Auto-detects JSON pages and provides floating reader & selection overlay
// ─────────────────────────────────────────────────────────────────────────────

(() => {
  if (window.__JH_CONTENT_INITIALIZED__) return;
  window.__JH_CONTENT_INITIALIZED__ = true;

  const ICON_SVG = `<svg width="20" height="20" viewBox="0 0 128 128" fill="none" style="vertical-align:middle;">
    <circle cx="48" cy="44" r="19" fill="#ffffff"/>
    <path d="M 40 60 L 56 60 L 56 72 Q 74 76 76 96 L 20 96 Q 22 76 40 72 Z" fill="#ffffff"/>
    <path d="M 72 38 A 16 16 0 0 1 72 58" stroke="#00e5ff" stroke-width="6" stroke-linecap="round"/>
    <path d="M 84 30 A 28 28 0 0 1 84 66" stroke="#00e5ff" stroke-width="6" stroke-linecap="round"/>
    <path d="M 96 22 A 40 40 0 0 1 96 74" stroke="#00e5ff" stroke-width="6" stroke-linecap="round"/>
  </svg>`;

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === 'HUMANIZE_SELECTION' && msg.text) {
      showHumanizedModal(msg.text);
      sendResponse({ status: 'ok' });
    }
  });

  initBadgeCheck();

  async function initBadgeCheck() {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        const stored = await chrome.storage.local.get(['jh_show_badge']);
        if (stored.jh_show_badge === false) return;
      }
    } catch {
      // Ignore storage read errors
    }
    checkAndInjectRawJsonBadge();
  }

  function checkAndInjectRawJsonBadge() {
    const isJsonMime = document.contentType === 'application/json';
    const isSimplePage = document.body && document.body.children.length <= 2;
    const pre = document.querySelector('pre');

    if (!isJsonMime && !isSimplePage) return;
    if (!document.body) return;

    const raw = (pre ? pre.innerText : document.body.innerText).trim();
    if (!raw.startsWith('{') && !raw.startsWith('[')) return;

    try {
      const data = JSON.parse(raw);
      injectFloatingBadge(data);
    } catch {
      // Not valid JSON
    }
  }

  function showToast(message, isError = false) {
    const existing = document.getElementById('jh-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'jh-toast';
    toast.textContent = message;
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: '100000001',
      background: isError ? '#2a1218' : '#12131d',
      color: isError ? '#ff8a8a' : '#00e5ff',
      border: `1px solid ${isError ? '#ff5555' : '#00e5ff'}`,
      borderRadius: '10px',
      padding: '10px 16px',
      fontSize: '13px',
      fontWeight: '600',
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.6)',
      maxWidth: '340px'
    });
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  }

  function injectFloatingBadge(parsedData) {
    if (document.getElementById('jh-floating-badge')) return;

    const isRu = (navigator.language || '').toLowerCase().startsWith('ru');
    const badgeText = isRu ? 'Очеловечить JSON' : 'Humanize JSON';

    const badge = document.createElement('div');
    badge.id = 'jh-floating-badge';
    badge.innerHTML = `
      <style>
        #jh-floating-badge {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 99999999;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        #jh-floating-btn {
          background: #0d0e16;
          color: #ffffff;
          border: 1.5px solid #00e5ff;
          font-weight: 700;
          font-size: 13px;
          padding: 8px 16px;
          border-radius: 99px;
          box-shadow: 0 4px 20px rgba(0, 229, 255, 0.45);
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: transform 0.15s, box-shadow 0.15s, background 0.15s;
        }
        #jh-floating-btn:hover {
          transform: translateY(-2px);
          background: #141624;
          box-shadow: 0 6px 26px rgba(0, 229, 255, 0.65);
        }
      </style>
      <button id="jh-floating-btn">${ICON_SVG} <span>${badgeText}</span></button>
    `;

    document.body.appendChild(badge);

    document.getElementById('jh-floating-btn').addEventListener('click', () => {
      showHumanizedModal(parsedData, 'json');
    });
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

  function showHumanizedModal(input, forcedFmt = null) {
    let data;
    let detectedFmt = forcedFmt || 'json';
    const isRuDefault = (navigator.language || '').toLowerCase().startsWith('ru');

    if (typeof input === 'string') {
      try {
        if (typeof detectBrowserFormat === 'function' && typeof parseBrowserData === 'function') {
          detectedFmt = forcedFmt || detectBrowserFormat(input);
          data = parseBrowserData(input, detectedFmt);
        } else {
          data = JSON.parse(input);
        }
      } catch (e) {
        const msg = isRuDefault
          ? `Не удалось распознать JSON/YAML/TOML: ${e.message}`
          : `Invalid JSON/YAML/TOML selected: ${e.message}`;
        showToast(msg, true);
        return;
      }
    } else {
      data = input;
    }

    const existingModal = document.getElementById('jh-modal-container');
    if (existingModal) existingModal.remove();

    let currentModalLang = isRuDefault ? 'ru' : 'en';
    let currentMode = 'structured';
    let currentOutFmt = 'plain';
    let isSpeaking = false;

    function renderContent() {
      if (typeof humanizeEngine === 'function') {
        return humanizeEngine(data, detectedFmt, currentOutFmt, currentMode, currentModalLang);
      }
      return JSON.stringify(data, null, 2);
    }

    const modal = document.createElement('div');
    modal.id = 'jh-modal-container';
    modal.innerHTML = `
      <style>
        #jh-modal-container {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(8, 9, 14, 0.82);
          backdrop-filter: blur(8px);
          z-index: 100000000;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          animation: jhFadeIn 0.2s ease-out;
        }
        @keyframes jhFadeIn {
          from { opacity: 0; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
        .jh-modal-box {
          background: #12131d;
          border: 1px solid #28293d;
          border-radius: 14px;
          width: 640px;
          max-width: 92vw;
          max-height: 86vh;
          display: flex;
          flex-direction: column;
          box-shadow: 0 16px 48px rgba(0, 0, 0, 0.7);
          overflow: hidden;
          color: #eaeaf5;
        }
        .jh-modal-header {
          padding: 14px 20px;
          border-bottom: 1px solid #232436;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #171826;
          gap: 10px;
          flex-wrap: wrap;
        }
        .jh-modal-title {
          font-weight: 800;
          font-size: 15px;
          color: #ffffff;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .jh-modal-title span { color: #00e5ff; }
        .jh-modal-controls {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .jh-select, .jh-lang-btn {
          background: #232436;
          border: 1px solid #35364e;
          color: #cfd0e8;
          padding: 4px 8px;
          border-radius: 6px;
          font-size: 11px;
          cursor: pointer;
          outline: none;
        }
        .jh-select:focus, .jh-lang-btn:hover {
          border-color: #00e5ff;
        }
        .jh-modal-close {
          background: transparent;
          border: none;
          color: #8888aa;
          font-size: 22px;
          cursor: pointer;
          line-height: 1;
          padding: 0 4px;
        }
        .jh-modal-close:hover { color: #ffffff; }
        .jh-modal-body {
          padding: 18px 22px;
          overflow-y: auto;
          font-family: 'SF Mono', Consolas, Monaco, monospace;
          font-size: 13px;
          line-height: 1.7;
          white-space: pre-wrap;
          color: #d8d9f0;
          flex: 1;
        }
        .jh-modal-footer {
          padding: 12px 20px;
          border-top: 1px solid #232436;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #151624;
        }
        .jh-btn {
          background: #232436;
          border: 1px solid #35364e;
          color: #e0e0f0;
          padding: 7px 14px;
          border-radius: 6px;
          font-size: 12px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.15s;
        }
        .jh-btn:hover { background: #35364e; }
        .jh-btn-primary {
          background: #00e5ff;
          color: #000;
          border-color: #00e5ff;
        }
        .jh-btn-primary:hover { opacity: 0.92; }
      </style>
      <div class="jh-modal-box">
        <div class="jh-modal-header">
          <div class="jh-modal-title">
            ${ICON_SVG}
            <span>json-<span>humanized</span></span>
          </div>
          <div class="jh-modal-controls">
            <select class="jh-select" id="jh-modal-mode">
              <option value="structured">Structured</option>
              <option value="story">Story</option>
              <option value="prose">Prose</option>
              <option value="sentence">Sentence</option>
            </select>
            <select class="jh-select" id="jh-modal-fmt">
              <option value="plain">Plain</option>
              <option value="markdown">Markdown</option>
              <option value="story">Story Box</option>
            </select>
            <button class="jh-lang-btn" id="jh-modal-lang-toggle">${currentModalLang === 'ru' ? '🇷🇺 RU' : '🇬🇧 EN'}</button>
            <button class="jh-modal-close" id="jh-close-btn" title="Esc">&times;</button>
          </div>
        </div>
        <div class="jh-modal-body" id="jh-body-text">${escapeHtml(renderContent())}</div>
        <div class="jh-modal-footer">
          <div style="display:flex; gap:8px;">
            <button class="jh-btn" id="jh-speak-btn">🔊 ${currentModalLang === 'ru' ? 'Слушать' : 'Listen'}</button>
            <button class="jh-btn" id="jh-copy-btn">📋 ${currentModalLang === 'ru' ? 'Копировать' : 'Copy'}</button>
          </div>
          <button class="jh-btn jh-btn-primary" id="jh-done-btn">${currentModalLang === 'ru' ? 'Закрыть' : 'Done'}</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const closeModal = () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      document.removeEventListener('keydown', onKeyDown);
      modal.remove();
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    document.addEventListener('keydown', onKeyDown);

    const updateTexts = () => {
      document.getElementById('jh-body-text').innerHTML = escapeHtml(renderContent());
      document.getElementById('jh-modal-lang-toggle').textContent = currentModalLang === 'ru' ? '🇷🇺 RU' : '🇬🇧 EN';
      document.getElementById('jh-speak-btn').textContent = `🔊 ${currentModalLang === 'ru' ? 'Слушать' : 'Listen'}`;
      document.getElementById('jh-copy-btn').textContent = `📋 ${currentModalLang === 'ru' ? 'Копировать' : 'Copy'}`;
      document.getElementById('jh-done-btn').textContent = currentModalLang === 'ru' ? 'Закрыть' : 'Done';
    };

    document.getElementById('jh-modal-mode').addEventListener('change', (e) => {
      currentMode = e.target.value;
      updateTexts();
    });

    document.getElementById('jh-modal-fmt').addEventListener('change', (e) => {
      currentOutFmt = e.target.value;
      updateTexts();
    });

    document.getElementById('jh-modal-lang-toggle').addEventListener('click', () => {
      currentModalLang = currentModalLang === 'ru' ? 'en' : 'ru';
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      isSpeaking = false;
      updateTexts();
    });

    document.getElementById('jh-close-btn').addEventListener('click', closeModal);
    document.getElementById('jh-done-btn').addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    document.getElementById('jh-copy-btn').addEventListener('click', async () => {
      const text = document.getElementById('jh-body-text').innerText;
      const ok = await copyTextSafely(text);
      const btn = document.getElementById('jh-copy-btn');
      btn.textContent = ok
        ? (currentModalLang === 'ru' ? '✓ Скопировано' : '✓ Copied')
        : (currentModalLang === 'ru' ? '✖ Ошибка' : '✖ Failed');
      setTimeout(() => {
        btn.textContent = `📋 ${currentModalLang === 'ru' ? 'Копировать' : 'Copy'}`;
      }, 1500);
    });

    document.getElementById('jh-speak-btn').addEventListener('click', () => {
      if (!('speechSynthesis' in window)) {
        showToast('Speech synthesis is not supported in this browser.', true);
        return;
      }
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        isSpeaking = false;
        document.getElementById('jh-speak-btn').textContent = `🔊 ${currentModalLang === 'ru' ? 'Слушать' : 'Listen'}`;
        return;
      }
      window.speechSynthesis.cancel();
      const text = document.getElementById('jh-body-text').innerText;
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = currentModalLang === 'ru' ? 'ru-RU' : 'en-US';
      utt.onstart = () => {
        isSpeaking = true;
        document.getElementById('jh-speak-btn').textContent = `⏹ ${currentModalLang === 'ru' ? 'Стоп' : 'Stop'}`;
      };
      utt.onend = utt.onerror = () => {
        isSpeaking = false;
        document.getElementById('jh-speak-btn').textContent = `🔊 ${currentModalLang === 'ru' ? 'Слушать' : 'Listen'}`;
      };
      window.speechSynthesis.speak(utt);
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
})();
