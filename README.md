# #043 Facial Recognition Demo — Intermediate

A **heuristic demo** of the kind of pixel statistics that sit far below real facial recognition: skin-tone-like colour regions, brightness, contrast and a bounding box, computed locally on canvas pixels.

## Features
- Draw on a canvas, upload an image (processed locally only), or load two synthetic sample faces built from shapes
- Real local analysis: skin-tone-like pixel percentage (classic RGB rule), mean brightness, luminance contrast, average colour, dark-pixel share, skin-region bounding box drawn on the canvas
- Enrol profiles storing only an 8-number feature vector in `localStorage` (never the image)
- Compare current features against an enrolled profile with cosine similarity, explained as a colour-statistic score

## How to run
Open `index.html` in any browser. Works from `file://`, fully offline. No camera is used.

## Tech
Single self-contained HTML file, inline CSS/JS, inline SVG logo, Canvas 2D, `localStorage` only. No CDN, no models, no network calls.

## Honest limits
- **This is not facial recognition.** There is no machine-learning model, no face detection and no identity matching. Skin-tone pixel counting is fooled by lighting, backgrounds and skin-coloured objects, and similarity scores only reflect similar colour/brightness statistics.
- Never use anything like this for identity, access control or surveillance decisions.
- Uploaded images never leave the device; enrolled data is just 8 numbers per profile in this browser.

Built by MITHAIGHAR TOUFIQ
