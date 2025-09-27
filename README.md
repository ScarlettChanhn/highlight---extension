# Simple Text Highlighter Chrome Extension

A lightweight Chrome extension that allows users to highlight selected text on a webpage with a yellow background and optionally attach notes.

## Features

- Select text on a webpage and click the extension button to highlight it.
- Simple and user-friendly popup interface.
- Add notes to highlighted text.
- Edit or delete highlights.
- Highlights and notes are saved locally and restored on page reload.

## Installation

1. Clone this repository: `git clone <your-repo-url>`
2. Open Chrome and go to `chrome://extensions/`.
3. Enable "Developer mode", then click "Load unpacked" and select the project folder.
4. On any webpage, select text, click the extension icon, and then click "Highlight Selected Text".

## File Structure

- `manifest.json`: Extension configuration.
- `popup.html`: Popup interface.
- `popup.js`: Button logic.
- `popup.css`: Styling.
- `content.js`: Highlighting logic on the webpage.

## Future Improvements

- Add support for saving highlights permanently (e.g., syncing across devices).