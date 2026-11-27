// Shared helpers for the in-browser AI apps (transformers.js, pinned version).
// Models download once from the Hugging Face CDN and are cached by the browser; inference runs locally.
export const TRANSFORMERS_URL = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';

let lib;
export async function loadTransformers() {
  if (!lib) lib = await import(TRANSFORMERS_URL);
  return lib;
}

const fmtMB = (b) => (b / 1048576).toFixed(1);

/**
 * Loads a pipeline and reports download progress into a <progress>/<span> pair.
 * @returns the pipeline function
 */
export async function loadPipeline(task, model, { progressEl, labelEl, options = {} } = {}) {
  const { pipeline } = await loadTransformers();
  const files = new Map();
  const setLabel = (t) => { if (labelEl) labelEl.textContent = t; };
  setLabel(`Loading ${model}…`);
  const pipe = await pipeline(task, model, {
    ...options,
    progress_callback: (p) => {
      if (p.status === 'progress' && p.total) {
        files.set(p.file, { loaded: p.loaded, total: p.total });
        const loaded = [...files.values()].reduce((a, f) => a + f.loaded, 0);
        const total = [...files.values()].reduce((a, f) => a + f.total, 0);
        if (progressEl) { progressEl.max = total; progressEl.value = loaded; }
        setLabel(`Downloading model… ${fmtMB(loaded)} / ${fmtMB(total)} MB (cached after the first run)`);
      }
    },
  });
  if (progressEl) { progressEl.max = 1; progressEl.value = 1; }
  setLabel(`Model ready · runs fully in your browser`);
  return pipe;
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function download(filename, text, type = 'text/plain') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
