# AR storybook — the business card that opens a world

Scan the QR on the front of the card → `https://rznpro.github.io/razan-portfolio/ar/` opens in the phone's browser (no app).
Tap **افتح الكاميرا**, point the camera at the card front: a ring of light opens on the card, a leather book (modelled in
Blender) rises out of it and opens, and the painted world rises from its pages as pop-up layers with five places.
The phone's tilt sensor keeps the world upright: on a table it sits on the card; on a screen or a wall it stands at the card's foot.

| Place | Shows (from `assets/js/content.js`) |
|---|---|
| المكتبة The Library | education, certifications, skills, languages |
| المدينة The City | product projects, achievements |
| الغابة The Forest | how I work, experiments (apps, games, media) |
| النهر The River | now, experience timeline, what I'm looking for |
| البوابة The Gateway | LinkedIn (portal), GitHub (crystal), email (sealed letter), WhatsApp (lantern), CV, site |

Without a camera (desktop, refused permission, unsupported browser) the same world plays on screen: drag to turn, pinch or scroll to zoom.

## How it is built
- **MindAR 1.2.5** (MIT, free): image tracking of the card front, in the browser, iOS Safari and Android Chrome.
- **Three.js 0.160** (MIT): the book, roots, blossoms, clouds, light and the painted layers from `assets/img/art/`.
- No build step, no paid SDK. Libraries are vendored in `ar/vendor/` (see the LICENSE files there).

## Files
- `index.html`, `ar.css`, `ar.js`: the page, the camera / no-camera modes, panels.
- `world.js`: the 3D storybook world and its opening sequence.
- `assets/social.glb`: the Gateway's four contact objects (stone arch, crystals, sealed letter, lantern), made by `tools/social.py`
  (`Blender -b -P ar/tools/social.py -- ar/assets/social.glb ar/tools/logos`).
- `assets/book.glb`: the book, made by `tools/book.py` in Blender (`Blender -b -P ar/tools/book.py -- ar/assets/book.glb`).
- `assets/targets.mind`: the tracking data compiled from `assets/card-front.png`.
- `assets/qr.png`: QR for the URL above (error correction H).
- `print/razan-card-print.pdf`: front + back, 3.5 × 2 in with 1/8 in bleed, 300 dpi; `print/razan-card-preview.jpg` shows both faces.

## Changing the card front
The camera recognises the printed front, so the two must match:
1. Edit `tools/make-card.html`, open it through a local server, save both canvases as `assets/card-front.png` / `card-back.png`.
2. Open `tools/compile.html` to compile a new `targets.mind` (save `window.mindData` to `assets/targets.mind`).
3. Rebuild the print PDF, then print.
