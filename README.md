# Madhankumar S V — Portfolio ☾ ☀

An interactive, dual-universe portfolio for **Madhankumar S V** — Software Engineer · Python · Automation · Backend · AI & Reinforcement Learning.

Pure **HTML + CSS + vanilla JS**. No frameworks, no build step — deploys straight to GitHub Pages.

## ✨ Two universes, two powers

| | ☾ Cosmos (dark) | ☀ Crimson (light) |
|---|---|---|
| **Design language** | Deep-space glassmorphism, neon glow, gradient text | Red & white editorial on engineering **grid paper**, ink borders, hard offset shadows |
| **Ambient power** | Live starfield with twinkling + parallax, **shooting stars** streak across the sky, drifting nebulas | **Code-glyph rain** — `{ } < > 0 1 λ π` drift down in red |
| **Click power** | Every click bursts **stardust** | Every click pops **code glyphs** |
| **Bottom power** | "☄ Make a wish" → **meteor storm** | "`</>` Execute" → **code storm** |
| **Back-to-top** | 🚀 rocket that actually launches | red editorial arrow |

### 🤖 MK·Bot — built-in offline chatbot
A floating assistant (bottom-right) that knows the portfolio inside-out: ask **"Where did he use Python?"** (or Flask, AWS, PyTorch, Node.js…) and it points to the exact job, project or research paper. Also answers experience, projects, research, education, certifications and contact questions — 100 % client-side, zero servers or API keys, works on GitHub Pages.

### ⚡ Power switch
The lightning button in the nav turns **all effects on/off** (starfield, rains, storms, bursts). The choice is remembered in `localStorage`, survives theme switches and page reloads — dark mode keeps a calm static sky when powers are off.

Plus: circular sweep theme transition (View Transitions API), typewriter hero roles, magnetic buttons, 3D-tilt cards, scroll-reveal, animated counters, custom cursor, film grain, marquee ribbon, animated orbit monogram, and a console easter egg (open DevTools 😉).

Theme + power choices are saved in `localStorage`. `prefers-reduced-motion` is fully respected.

## 📁 Structure

```
├── index.html            # all content lives here
├── css/style.css         # both themes (design tokens per [data-theme])
├── js/script.js          # canvas FX engine + interactions
├── assets/
│   ├── favicon.svg
│   └── Madhankumar_SV_Resume.pdf
└── .nojekyll
```

## 🚀 Deploy to GitHub Pages

```bash
git init
git add .
git commit -m "Launch portfolio"
git branch -M main
git remote add origin https://github.com/000mk/<repo-name>.git
git push -u origin main
```

Then on GitHub: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save.**
The site goes live at `https://000mk.github.io/<repo-name>/` in about a minute.

> Using the existing `madhan` repo? Just replace its contents with these files and push.

## 🖥 Run locally

Any static server works:

```bash
python -m http.server 8000
# → http://localhost:8000
```

## ✏️ Customising

- **Content** — everything is plain HTML in `index.html`, section by section.
- **Colors** — edit the design tokens at the top of `css/style.css` (`[data-theme="dark"]` / `[data-theme="light"]`).
- **Typed roles / quotes / wish messages** — arrays at the top of the relevant blocks in `js/script.js`.
- **Chatbot answers** — edit `SKILL_INFO`, `SKILL_ALIASES` and `INTENTS` in `js/script.js` (plain strings, `**` not needed — use `<b>` for highlights).
- **Resume file** — swap `assets/Madhankumar_SV_Resume.pdf`.
- After editing CSS/JS, bump the `?v=2` query in `index.html` so returning visitors get the fresh files.

## 📝 Note

The references section from the resume (professor's personal phone number) was intentionally left off the public site for privacy — it remains in the downloadable PDF.
