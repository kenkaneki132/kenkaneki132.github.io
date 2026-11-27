# AI Apps (on-device)

Four general-purpose AI tools that run **entirely in the browser** with [transformers.js](https://github.com/huggingface/transformers.js) 3.8.1. There are no API keys and no backend, and user data never leaves the device. Models download once from the Hugging Face CDN and are cached by the browser.

| App | Task | Model | Size |
|---|---|---|---|
| `jobfit/` | Résumé ↔ job description matching, skill gaps, tailoring tips | Xenova/all-MiniLM-L6-v2 (embeddings) | ~23 MB |
| `voice-notes/` | Record/upload → timestamped transcript, summary, action items with due dates, Markdown export | Xenova/whisper-tiny.en / base.en / small | 40–250 MB |
| `lens/` | Object detection, counts, scene description, CSV of boxes | Xenova/detr-resnet-50 | ~45 MB |
| `text-sorter/` | Zero-shot classification into user-defined labels, with confidence gating | Xenova/nli-deberta-v3-xsmall or mobilebert-uncased-mnli | 25–90 MB |

## Run it on a new machine

**Requirements:** a recent Chrome, Edge, Firefox or Safari; any static web server (the commands below use Python 3); **Node.js 20+** only for the tests. Nothing to install: no `npm install`, no keys, no build step.

The apps live inside the portfolio and reuse its theme (`../assets/css/tokens.css`, `../assets/js/theme.js`), so serve the **portfolio root**, not this folder:

```bash
git clone https://github.com/kenkaneki132/kenkaneki132.github.io.git portfolio && cd portfolio
python -m http.server 5500          # or: npx serve .
# open http://localhost:5500/ai-apps/
```

The first run of each app downloads its model (see sizes above), so it needs internet access once. After that the model is cached and the app works offline. Opening `index.html` straight from disk (`file://`) does not work, because browsers block ES modules and model workers there.

### Using one app in another site

Copy the app folder plus `shared/`, and either copy `assets/css/tokens.css` and `assets/js/theme.js` next to them or change the two `../../assets/...` paths in the app's `index.html`. The app logic in `lib.js` has no dependencies and can be imported on its own.

## Test

```bash
cd ai-apps
npm test        # node --test: 33 tests, zero dependencies
```

All non-model logic lives in a pure `lib.js` per app, and that is what the tests cover: skill extraction, sentence splitting, cosine matching and fit scoring, extractive summarization, action-item and due-date detection, IoU/NMS, label grouping and CSV escaping. Model calls are not unit-tested; they were checked by hand in a browser (below).

## Verified in a browser (2026-11-26)

- **JobFit:** the example posting vs. résumé scored 58 ("Good match"), correctly flagging Kafka, Kubernetes and testing as gaps.
- **Voice Notes:** whisper-tiny.en transcribed the JFK sample correctly, with timestamps.
- **Lens:** the COCO "cats" sample → "Found 2 cats, 2 remotes and a couch."
- **Text Sorter:** with DeBERTa-v3, 6 of 7 support tickets were sorted correctly with high confidence, and the 7th was flagged for review with the right top label.

## Troubleshooting

- **"Failed to fetch" on first use:** the model download was blocked (offline, proxy or ad blocker). Allow `huggingface.co` and `cdn.jsdelivr.net`.
- **Slow first run:** models are tens of MB; later runs load from the browser cache.
- **Microphone not available in Voice Notes:** browsers only allow the microphone on `localhost` or HTTPS.
