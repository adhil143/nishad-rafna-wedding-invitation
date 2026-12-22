# Nishad & Rafna — Digital Wedding Invitation

A lightweight, responsive, single-page digital wedding invitation built with semantic HTML5, CSS3, and vanilla JavaScript, designed for free static hosting on GitHub Pages.

## Project Structure

```text
invitation_card/
├── index.html             # Single-page structure: opening envelope, main invitation, Quranic verse, event details, and printable keepsake card
├── css/
│   └── style.css          # Theme tokens (emerald, ivory, champagne gold), typography, envelope 3D animation, responsive layout, and print styles
├── js/
│   └── main.js            # Envelope opening transition, scroll reveal observer, print card action, and user-initiated music controls
├── assets/
│   ├── images/            # Reserved for future personal photographs or custom artwork
│   └── music/             # Reserved for background.mp3 audio track
└── README.md              # Project overview, implementation plan, and hosting instructions
```

## Implementation Plan

1. **Stage 1 — Foundation & Opening Experience (Current):**
   - Clean GitHub Pages–ready static directory layout using relative paths.
   - Tactile envelope opening experience with an Islamic geometric gold seal and smooth reveal of the invitation on the same page.
   - Main invitation presenting confirmed names, parents' names, date, time, and venue.
   - Surah Ar-Rum (30:21) rendered with right-to-left Arabic typography and English meaning.
   - Responsive Date, Time, and Venue cards plus a compact printable keepsake card.
   - Accessible music toggle wired to `assets/music/background.mp3` (starts only after user interaction and handles an absent audio file gracefully).
2. **Stage 2 — Media & Verified Refinements (Future):**
   - Add verified venue map link once the exact map pin is confirmed.
   - Add `assets/music/background.mp3` and any approved imagery in `assets/images/`.
   - Fine-tune typography, metadata/Open Graph tags for link sharing, and final cross-device polish.

## Running Locally & Hosting on GitHub Pages

- **Local preview:** Open `index.html` directly or serve the folder with any static server (for example, `python -m http.server 8000`).
- **GitHub Pages:** Push the repository to GitHub and enable **Settings → Pages → Deploy from a branch** (`main` / `/root`). All asset paths are relative for compatibility with both custom domains and project subpath URLs.
