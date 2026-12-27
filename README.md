<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:050807,50:0a2e22,100:2dffb3&height=220&section=header&text=043%20FACIAL%20RECOGNITION%20DEMO%20%E2%80%94%20INTERMEDIATE&fontSize=52&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Heuristic%20pixel-statistics%20demo%2C%20no%20real%20recognition&descAlignY=60&descSize=16" width="100%"/>

[![Typing SVG](https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=700&size=20&duration=2200&pause=600&color=2DFFB3&center=true&vCenter=true&width=760&lines=Draw%20on%20a%20canvas%2C%20upload%20an%20image%20%28processed%20locally%20only%29%2C%20;Enrol%20profiles%20storing%20only%20an%208-number%20feature%20vector%20in%20lo;Compare%20current%20features%20against%20an%20enrolled%20profile%20with%20co)](https://github.com/mithaighar-toufiq/043-facial-recognition-demo)

![Language](https://img.shields.io/badge/JavaScript-2dffb3?style=for-the-badge)
![Stars](https://img.shields.io/github/stars/mithaighar-toufiq/043-facial-recognition-demo?style=for-the-badge&color=ffd700)
![Built by](https://img.shields.io/badge/Built%20by-MITHAIGHAR%20TOUFIQ-black?style=for-the-badge)

</div>

---

Heuristic pixel-statistics demo, no real recognition

## Features

| Feature | Details |
|---|---|
| **Feature** | Draw on a canvas, upload an image (processed locally only), or load two synthetic sample faces built from shapes |
| **Feature** | Enrol profiles storing only an 8-number feature vector in localStorage (never the image) |
| **Feature** | Compare current features against an enrolled profile with cosine similarity, explained as a colour-statistic score |

## How It Works

```mermaid
flowchart LR
    A[User] --> B[043 Facial Recognition Demo — Intermediate]
    B --> C[Core Features]
    C --> D[Result]
```

---

## Project Details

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

---

<div align="center">

### Built by MITHAIGHAR TOUFIQ

Founder, TOUSI — Agentic AI Ecosystem

[GitHub](https://github.com/mithaighar-toufiq) · [X](https://x.com/Toufiq_ts)

</div>
