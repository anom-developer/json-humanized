'use strict';

// ─────────────────────────────────────────────────────────────────────────────
//  json-humanized · Service Worker / Background Script
//  Manifest V3 Compliant
// ─────────────────────────────────────────────────────────────────────────────

function createContextMenus() {
  chrome.contextMenus.removeAll(() => {
    if (chrome.runtime.lastError) {
      console.warn('Context menu cleanup warning:', chrome.runtime.lastError.message);
    }
    chrome.contextMenus.create({
      id: 'jh-humanize-selection',
      title: '🗣️ Humanize JSON / YAML / TOML',
      contexts: ['selection']
    }, () => {
      if (chrome.runtime.lastError) {
        console.warn('Context menu create warning:', chrome.runtime.lastError.message);
      }
    });
  });
}

chrome.runtime.onInstalled.addListener(() => {
  createContextMenus();
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== 'jh-humanize-selection' || !tab || !tab.id) return;

  const selectedText = (info.selectionText || '').trim();
  if (!selectedText) return;

  try {
    await chrome.tabs.sendMessage(tab.id, {
      action: 'HUMANIZE_SELECTION',
      text: selectedText
    });
  } catch {
    // Content script not yet injected on this tab; inject and retry
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['lib/js-yaml.min.js', 'engine.js', 'content.js']
      });
      await chrome.tabs.sendMessage(tab.id, {
        action: 'HUMANIZE_SELECTION',
        text: selectedText
      });
    } catch (err) {
      console.error('Failed to trigger humanize modal on this tab:', err);
    }
  }
});
