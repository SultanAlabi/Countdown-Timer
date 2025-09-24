# Countdown Timer

A minimal, interactive countdown timer built with plain HTML, CSS and JavaScript. Includes start/pause/reset controls, quick presets, and a visual progress bar.

How to run locally:

1. Open the folder in your browser directly (double-click `index.html`) or run a simple local server.

Example using Python (PowerShell):

```powershell
Set-Location 'C:\Users\GBOLLYBOY-03\Desktop\Countdown Timer'; python -m http.server 5500
```

Then open http://localhost:5500 in your browser.

Files created:
- `index.html` — main UI
- `styles.css` — styling
- `script.js` — timer logic
- `README.md` — this file

Notes:
- The timer uses an absolute end time internally for better accuracy.
- Uses WebAudio API for a short beep when time elapses.
