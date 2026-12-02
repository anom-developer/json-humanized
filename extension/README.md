# 🌐 json-humanized — Browser Extension (v2.3.0)

> Transform any **JSON, YAML, or TOML** into clear human language right in your browser — **100% offline** or powered by **OpenAI, Claude, or Ollama**.

Compatible with **Google Chrome, Microsoft Edge, Brave, Opera, and Yandex Browser** (Manifest V3).

---

## ⚡ Quick Install (15 Seconds)

1. Open your browser's Extensions page:
   - **Chrome / Brave / Opera:** `chrome://extensions`
   - **Microsoft Edge:** `edge://extensions`
   - **Yandex Browser:** `browser://extensions`
2. Turn on **Developer mode** (top-right switch).
3. Click **Load unpacked** (*Загрузить распакованное расширение*).
4. Select the **`extension`** folder inside this repository (`json-humanized/extension`).
5. Pin the **🗣️ json-humanized** icon to your toolbar!

---

## 🚀 Features

### 1. 📝 Smart Popup (`Humanize` Tab)
- Paste **JSON, YAML, or TOML** or **Drag & Drop** any file — the format chip auto-switches automatically.
- Choose narrative mode: **Structured**, **Story (📖)**, **Prose**, or **Sentence**.
- Choose output format: **Plain text**, **Markdown**, **Story Box**, **HTML**, or **CSV**.
- **Data Insights bar**: instant key count, nesting depth, masked secrets (`🔒`), word count, and reading time.
- **🔊 Listen** (Text-to-Speech in EN/RU), **📋 Copy**, and **💾 Save** (auto-picks `.txt` / `.md` / `.html` / `.csv`).
- Press **`Ctrl+Enter`** (or **`Cmd+Enter`**) to humanize immediately.

### 2. ⚡ Auto-Detect & Page Grabber (`📥 Page`)
- Open any raw JSON API endpoint (e.g. `https://api.github.com/users/octocat`).
- A sleek floating **"Humanize JSON"** button appears on the page (can be toggled in Settings).
- Opening the popup also shows an instant **"Found JSON on active tab!"** import banner, or click **📥 Page** anytime.

### 3. 🖱️ Right-Click Context Menu Overlay
- Select any **JSON, YAML, or TOML** snippet on any webpage.
- Right-click → **🗣️ Humanize JSON / YAML / TOML**.
- An interactive dark modal opens with live **Mode**, **Format**, and **Language (EN/RU)** switchers, **Copy**, **Listen**, and **`Esc`** to close.

### 4. 🔀 Recursive Semantic Diff (`Diff` Tab)
- Paste or drop two **JSON, YAML, or TOML** snippets (format is auto-detected!).
- Deeply compares nested objects and reports added, removed, and changed fields in plain English or Russian.
- Includes **⇄ Swap**, **📋 Sample**, **📋 Copy**, and **🗑️ Clear** buttons.

### 5. 🕒 History (`History` Tab)
- Automatically stores your last 10 humanized snippets in local browser storage for 1-click restore.

### 6. ⚙️ Settings & Real AI Providers
- **Local (Default):** 100% offline, instant, zero API keys, automatic secret masking.
- **OpenAI (`gpt-4o-mini`)**, **Anthropic (`claude-3-5-haiku-latest`)**, or **Ollama** (configurable URL & model).
- Toggle floating JSON page badge on/off and choose default output language.

---

## 🔒 Privacy & Permissions

| Permission | Why it's needed |
| :--- | :--- |
| `storage` | Saves your settings, preferred mode/format, and local snippet history. |
| `contextMenus` | Adds the right-click *"Humanize JSON / YAML / TOML"* menu item for selected text. |
| `activeTab` & `tabs` | Detects raw JSON on the active tab and reads page content when you click **📥 Page**. |
| `scripting` | Injects the reader modal when you trigger the context menu or **📥 Page**. |
| `host_permissions` | Strictly scoped to `api.openai.com`, `api.anthropic.com`, and `localhost:11434` — only used if you explicitly select an AI engine in Settings. |

No analytics, no tracking, and zero external requests in default Local mode.
