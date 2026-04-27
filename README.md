# 🧠 Customized AI Notes Assistant (Chrome Extension)

A powerful Chrome extension that transforms how you take notes while browsing.
Save selected text directly into your own Google Drive files with **AI-powered formatting, structuring, and intelligent placement**.

---

## 🚀 Overview

This extension allows users to:

* Select text from any webpage
* Process it using different AI modes
* Insert it into a chosen Google Doc or text file
* Preview changes before saving

Built for students, researchers, and productivity-focused users who want **organized, intelligent notes without switching tabs**.

---

## ✨ Core Features

### 📌 Smart Text Capture

* Select any text on a webpage
* A floating **Save button** appears instantly
* No manual copy-paste needed

---

### 🤖 AI Modes (Choose How Notes Are Generated)

Users can select from 5 modes:

* 🧾 **Structured Notes**
  Converts raw text into clean, organized notes

* 📖 **Explain Mode**
  Simplifies and explains the selected content

* 🧠 **Summarize Mode**
  Generates concise summaries

* ✍️ **Custom Prompt Mode**
  User defines how AI should process the text

* 📄 **Raw Mode (No AI)**
  Saves text exactly as selected

---

### 🧩 Section Control (Where Notes Go)

* 🔧 **Manual Mode**
  User specifies the section where content should be added

* 🤖 **AI Mode**
  AI decides the most relevant section in the document

---

### 👀 Preview Before Saving

* After clicking **Save**, user opens the extension popup
* Full file content is displayed
* 🟡 Newly added content is **highlighted**
* User confirms before final save

---

### 📂 Google Drive Integration

* Select a **Google Doc or text file**
* Content is appended intelligently
* Works seamlessly with existing notes

---

### 🔒 Tab-Specific Workflow

* File selection is **tab-specific**
* Each new tab requires selecting a file again
* Prevents accidental mixing of notes across contexts

---

### ⚠️ Error Handling & Edge Cases

* 🚫 Prevents saving before selecting a file
* ⚠️ Alerts if selected file does not exist
* 🧠 Ensures smooth and predictable behavior

---

## 🛠️ Tech Stack

* **Frontend:** HTML, CSS, JavaScript
* **Chrome APIs:**

  * `chrome.storage`
  * `chrome.tabs`
  * `chrome.scripting`
* **Backend (optional):** Node.js (for AI processing)
* **APIs:**

  * Google Drive API
  * AI API (e.g., OpenAI / Groq)

---

## 📦 Project Structure

```bash
/extension
│── manifest.json
│── popup.html
│── popup.js
│── content.js
│── background.js

```



## 🔧 How It Works

1. Open extension popup
2. Select a file from Google Drive
3. Choose:

   * AI Mode
   * Section Mode
4. Browse any webpage
5. Select text → Click **Save button**
6. Open popup → Preview changes
7. Click **Confirm Save**
8. Notes are appended ✅

---

## 📌 Key Design Decisions

* **Preview-first approach** → avoids unwanted edits
* **Tab-specific file binding** → prevents note conflicts
* **AI + Manual hybrid control** → flexibility + automation

---

## ⚠️ Limitations

* Requires file selection for each tab
* Depends on Google Drive API availability
* Popup must be opened manually after clicking Save (current version)

---

## 🔮 Future Improvements

* 💾 Save to **local files**
* ⚡ Auto-open popup after clicking Save
* 🔍 AI-powered search across notes
* 🏷️ Auto-tagging and categorization



## 💡 Vision

To create a seamless, AI-powered note-taking experience where users can
**capture → process → organize → store knowledge instantly** while browsing.
