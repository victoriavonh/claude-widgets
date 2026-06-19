# Down the Rabbit Hole — Alice's Mood Widget

A mood tracking widget themed around Lewis Carroll's *Alice's Adventures in Wonderland*. Each mood maps to a character from the original text, paired with an authentic quote from the novel.

## Moods

| Mood | Character | Symbol |
|------|-----------|--------|
| Curious | White Rabbit | 🐇 |
| Joyful | Alice | 🌟 |
| Anxious | March Hare | ⌛ |
| Confused | Caterpillar | 🌫️ |
| Melancholy | Mock Turtle | 💧 |
| Mischievous | Cheshire Cat | 🌙 |
| Bold | Queen of Hearts | ❤️ |
| Dreamy | Dormouse | 🌿 |
| Overwhelmed | Pack of Cards | 🃏 |

## Features

- **Mood selection** with Lewis Carroll quotes from the original 1865 text
- **Mood history** stored in localStorage (persists across sessions, last 50 entries)
- **Responsive design** that works in Notion embed blocks and standalone
- **Single-file** — no build step, no dependencies

## Notion Embedding

1. Host `index.html` on any static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages, etc.)
2. In Notion, type `/embed` and paste the hosted URL
3. Resize the embed block as needed (recommended: 420px+ wide)

### Quick deploy with GitHub Pages

1. Push this folder to a GitHub repo
2. Go to Settings → Pages → set source to main branch
3. Your widget will be live at `https://<username>.github.io/<repo>/alice-mood-widget/`

## Data Storage

Mood history is stored in the browser's `localStorage` under the key `alice-mood-history`. Data stays on the user's device and is never sent to any server. Clearing browser data will erase the history.
