<div align="center">

<img src="docs/icon.svg" width="104" height="104" alt="json-humanized logo" />

# 🗣️ json-humanized

### **Turn any JSON, YAML, or TOML into natural human language — in 1 click or 1 command**

<p>
  <a href="https://github.com/anom-developer/json-humanized/actions/workflows/ci.yml">
    <img src="https://github.com/anom-developer/json-humanized/actions/workflows/ci.yml/badge.svg" alt="CI Status" />
  </a>
  <a href="package.json">
    <img src="https://img.shields.io/badge/version-2.2.0-00ff9d?style=for-the-badge" alt="Version 2.2.0" />
  </a>
  <a href="extension/manifest.json">
    <img src="https://img.shields.io/badge/extension-v2.3.0-00e5ff?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Extension v2.3.0" />
  </a>
  <a href="package.json">
    <img src="https://img.shields.io/badge/node-%3E%3D16-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node >= 16" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/license-MIT-a78bfa?style=for-the-badge" alt="MIT License" />
  </a>
</p>

<p>
  <a href="https://anom-developer.github.io/json-humanized/"><b>🌐 Live Web Demo</b></a>
  &nbsp;·&nbsp;
  <a href="#-browser-extension-v23"><b>🧩 Browser Extension</b></a>
  &nbsp;·&nbsp;
  <a href="#-cli-usage"><b>⚡ CLI</b></a>
  &nbsp;·&nbsp;
  <a href="#-javascript--typescript-api"><b>📦 API</b></a>
  &nbsp;·&nbsp;
  <a href="CONTRIBUTORS.md"><b>👥 Contributors</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/anom-developer/json-humanized/issues"><b>🐛 Report Bug</b></a>
</p>

<br/>

<a href="https://anom-developer.github.io/json-humanized/">
  <img src="docs/demo.svg" alt="json-humanized interactive transformation demo" width="100%" />
</a>

</div>

---

## ✨ Why json-humanized?

Raw API responses, config files, and nested logs are built for machines — not humans. **json-humanized** translates **JSON, YAML, and TOML** into clean, natural English or Russian prose:

- 🔒 **Privacy-first & Offline by default** — Works 100% locally with zero API keys, and automatically masks `password`, `token`, `secret`, `api_key`, and hashes.
- 🧠 **Smart Context Formatting** — Automatically humanizes ISO dates, currencies (`$4.3K`), durations (`34 ms` / `2.5 hours`), percentages, ages, ratings, and Russian/English plurals.
- 🤖 **Optional AI Superpowers** — Plug in **Anthropic Claude**, **OpenAI GPT-4o mini**, or local **Ollama** whenever you want LLM-crafted narratives.
- 🌐 **Use Everywhere** — Browser Extension (Chrome/Edge/Brave/Opera/Yandex), Standalone Web UI, VS Code Extension, CLI, and Node.js / TypeScript library.

---

## 🔀 Before & After

<table>
<tr>
<th width="48%">Raw JSON Input</th>
<th width="52%">Humanized Output</th>
</tr>
<tr>
<td>

```json
{
  "id": "usr_8f3k2",
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "age": 28,
  "password": "hunter2",
  "balance": 4250.75,
  "created_at": "2024-03-15T10:30:00Z",
  "is_active": true
}
```

</td>
<td>

```text
This JSON contains a structured object with 8 fields.
• Identifier: usr_8f3k2
• Name: Alice Johnson
• Email address: alice@example.com
• Age: 28 years old
• Password: *** (hidden for security)
• Balance: $4.3K
• Created at: March 15, 2024 at 10:30 AM
• Is active: yes (active is enabled)
```

</td>
</tr>
</table>

---

## 🧩 Browser Extension (v2.3)

Transform JSON, YAML, or TOML directly on any webpage — **no terminal required!** Compatible with **Chrome, Edge, Brave, Opera, and Yandex Browser** (Manifest V3).

### Key Features

| Feature | Description |
| :--- | :--- |
| ⚡ **Auto-Detect on API Pages** | Automatically spots raw JSON pages and shows a floating **"Humanize JSON"** button + instant import banner in the popup. |
| 🖱️ **Right-Click Context Menu** | Highlight any JSON, YAML, or TOML snippet on any website → Right-click → **🗣️ Humanize JSON / YAML / TOML** to open an interactive overlay modal with mode/format switching & `Esc` to close. |
| 🔀 **Recursive Semantic Diff** | Compare two JSON/YAML/TOML snippets side-by-side (including deeply nested keys), with **Swap A↔B**, **Drag & Drop**, and **1-click Copy**. |
| 🕒 **History Tab** | Automatically saves your last 10 humanized snippets locally for instant 1-click restore. |
| 📊 **Data Insights** | Real-time key count, nesting depth, masked secret counter (`🔒`), word count, and reading time. |
| 🔊 **Read Aloud (TTS)** | Built-in Text-to-Speech in English (`en-US`) and Russian (`ru-RU`). |
| 🤖 **Offline + Real AI Engines** | 100% offline by default, or switch to **OpenAI**, **Anthropic Claude**, or local **Ollama** in Settings. |
| ⌨️ **Keyboard & Drop Power** | `Ctrl+Enter` / `Cmd+Enter` to run, auto-format detection on paste/drop, and format-aware downloads (`.txt`, `.md`, `.html`, `.csv`). |

### 15-Second Installation

1. Open `chrome://extensions` (or `edge://extensions` / `browser://extensions`).
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select the [`extension/`](extension/) folder.
4. Pin **🗣️ json-humanized** to your toolbar — done!

> 📖 Full extension guide: [`extension/README.md`](extension/README.md) · 🇷🇺 Пошаговая инструкция: [`ИНСТРУКЦИЯ.md`](ИНСТРУКЦИЯ.md)

---

## 🖱️ Other Zero-Terminal Ways to Use

| Way | How to Start |
| :--- | :--- |
| 🌐 **Live Web App** | Open [anom-developer.github.io/json-humanized](https://anom-developer.github.io/json-humanized/) in any browser. |
| ⚡ **1-Click Desktop UI** | Double-click [`start-ui.bat`](start-ui.bat) (Windows) or run [`start-ui.sh`](start-ui.sh) (macOS/Linux). |
| 🔌 **VS Code Extension** | Copy [`vscode-extension/`](vscode-extension/) into your VS Code extensions folder and right-click any `.json` / `.yaml` / `.toml` file. |

---

## ⚡ CLI Usage

### Installation

```bash
git clone https://github.com/anom-developer/json-humanized.git
cd json-humanized
npm install
npm link   # makes `json-humanized` and `jh` available globally
```

### Commands & Examples

```bash
# Humanize a JSON, YAML, or TOML file
jh examples/user-profile.json
jh config.yaml --lang Russian

# Choose output mode (structured | story | prose | sentence)
jh examples/user-profile.json --mode story
jh examples/api-response.json --mode prose

# Choose output format (plain | markdown | story | json | sentence | csv | html)
jh data.json --format markdown
jh data.json --format html > report.html
jh data.json --format csv

# Compare two files in human language
jh --diff old.json new.json

# Watch a file and re-humanize on save
jh data.json --watch

# Launch the local Web UI server
jh --ui

# Use AI engines (Anthropic Claude, OpenAI, or local Ollama)
ANTHROPIC_API_KEY=sk-... jh data.json --ai
OPENAI_API_KEY=sk-...    jh data.json --ai --provider openai
jh data.json --ai --provider ollama

# Pipe from stdin
curl -s https://api.github.com/users/octocat | jh
```

---

## 📦 JavaScript / TypeScript API

Full TypeScript definitions are included in [`index.d.ts`](index.d.ts).

```js
const {
  humanize,
  humanizeFile,
  humanizeString,
  humanizeBatch,
  summarize,
  diff,
} = require('json-humanized');

// 1. Humanize an object
const text = await humanize(
  { name: 'Alice', age: 28, balance: 4250.75, password: 'secret' },
  { mode: 'structured', format: 'plain', lang: 'English' }
);

// 2. Humanize a file (JSON, YAML, or TOML)
const md = await humanizeFile('./examples/user-profile.json', {
  format: 'markdown',
  lang: 'Russian',
});

// 3. Humanize a raw string
const story = await humanizeString('{"status": "ok", "took_ms": 42}', {
  mode: 'story',
  format: 'story',
});

// 4. Batch process multiple items
const results = await humanizeBatch(
  [{ data: { a: 1 } }, { data: { b: 2 } }],
  { format: 'sentence' }
);

// 5. One-line summary
const oneLiner = summarize({ users: 120, active: true });

// 6. Human-readable diff
const changes = await diff.diff(
  { plan: 'free', quota: 100 },
  { plan: 'pro', quota: 5000 }
);
```

### Supported Formats & Modes

| Output Formats (`format`) | Narrative Modes (`mode`) |
| :--- | :--- |
| `plain` · `markdown` · `story` · `json` · `sentence` · `csv` · `html` | `structured` · `story` · `prose` · `sentence` |

---

## ⚙️ Config File

Create a `.jh.config.json` in your project root to set defaults:

```json
{
  "engine": "local",
  "format": "markdown",
  "mode": "structured",
  "lang": "English",
  "hiddenFields": ["ssn", "credit_card"]
}
```

---

## 🏗️ Project Architecture

```text
json-humanized/
├── extension/          # Chrome / Edge / Brave Manifest V3 Browser Extension
│   ├── manifest.json   # MV3 manifest (tabs, contextMenus, storage, AI host_permissions)
│   ├── engine.js       # Standalone offline engine (JSON/YAML/TOML + recursive diff + insights)
│   ├── popup.html/css/js # Popup UI (Humanize, Diff, History, Settings, AI callers, TTS)
│   ├── content.js      # Raw JSON page badge & interactive selection modal
│   └── background.js   # Service worker & context menu handler
├── src/                # Core Node.js library, parsers, formatters, AI strategies & UI server
├── bin/cli.js          # CLI entry point (`json-humanized` / `jh`)
├── docs/               # Standalone Web UI (GitHub Pages) & documentation
├── vscode-extension/   # VS Code extension
├── examples/           # Sample JSON files & runnable demo
└── test/               # Core, modes, Russian, extension, consistency & audit test suites
```

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for a deep dive.

---

## 🧪 Running Tests

```bash
npm test                            # 43 core unit tests
node test/modes.test.js             # Narrative modes suite
node test/russian.test.js           # Russian localization & pluralization suite
node test/extension_and_ui_check.js # Browser extension, engine & UI server checks
node test/final_check.js            # 133 cross-file consistency checks
node test/full_audit.js             # 88 exhaustive edge-case checks
```

---

## 🤝 Contributing & Contributors

Contributions, bug reports, and feature ideas are always welcome!

- Read [`CONTRIBUTING.md`](CONTRIBUTING.md) for setup instructions, code style, and how to add new field types or languages.
- Meet the people building this project in [`CONTRIBUTORS.md`](CONTRIBUTORS.md).

<div align="center">

Made with ❤️ by **[anom-developer](https://github.com/anom-developer)** and **[contributors](CONTRIBUTORS.md)**  
Released under the [MIT License](LICENSE)

</div>
