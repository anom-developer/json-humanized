'use strict';

const vscode = require('vscode');
const fs = require('fs');
const path = require('path');

// Reference core module
const { humanizeString, diff } = require('../src/index');

function activate(context) {
  const disposableEn = vscode.commands.registerCommand('json-humanized.humanize', async (uri) => {
    await runHumanize('English', uri);
  });

  const disposableRu = vscode.commands.registerCommand('json-humanized.humanizeRussian', async (uri) => {
    await runHumanize('Russian', uri);
  });

  const disposableDiff = vscode.commands.registerCommand('json-humanized.diff', async () => {
    await runDiff();
  });

  context.subscriptions.push(disposableEn, disposableRu, disposableDiff);
}

async function runHumanize(lang = 'English', uri) {
  const editor = vscode.window.activeTextEditor;
  let text = '';
  let filename = '';

  if (uri && uri.fsPath) {
    text = fs.readFileSync(uri.fsPath, 'utf8');
    filename = path.basename(uri.fsPath);
  } else if (editor) {
    const selection = editor.selection;
    text = selection && !selection.isEmpty
      ? editor.document.getText(selection)
      : editor.document.getText();
    filename = path.basename(editor.document.fileName);
  }

  if (!text.trim()) {
    vscode.window.showWarningMessage('json-humanized: No text to humanize. Please open a JSON/YAML/TOML file.');
    return;
  }

  try {
    const output = await humanizeString(text, {
      format: 'markdown',
      mode: 'structured',
      lang,
      filename,
    });

    const doc = await vscode.workspace.openTextDocument({
      language: 'markdown',
      content: output,
    });

    await vscode.window.showTextDocument(doc, {
      viewColumn: vscode.ViewColumn.Beside,
      preview: true,
    });
  } catch (err) {
    vscode.window.showErrorMessage(`json-humanized error: ${err.message}`);
  }
}

async function runDiff() {
  const uris = await vscode.window.showOpenDialog({
    canSelectMany: true,
    openLabel: 'Select 2 JSON/YAML/TOML files to diff',
    filters: { Data: ['json', 'yaml', 'yml', 'toml'] },
  });

  if (!uris || uris.length !== 2) {
    vscode.window.showInformationMessage('json-humanized: Select exactly 2 files to compare.');
    return;
  }

  try {
    const output = await diff.diffFiles(uris[0].fsPath, uris[1].fsPath, {
      format: 'markdown',
      lang: 'English',
    });
    const doc = await vscode.workspace.openTextDocument({
      language: 'markdown',
      content: output,
    });
    await vscode.window.showTextDocument(doc, {
      viewColumn: vscode.ViewColumn.Beside,
      preview: true,
    });
  } catch (err) {
    vscode.window.showErrorMessage(`json-humanized diff error: ${err.message}`);
  }
}

function deactivate() {}

module.exports = { activate, deactivate };
