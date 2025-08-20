<script setup lang="ts">
import {provide, ref, watch, nextTick} from 'vue';
import { RichTextEditorComponent as EjsRichtexteditor, Toolbar, Link, Image, HtmlEditor, QuickToolbar } from "@syncfusion/ej2-vue-richtexteditor";
import {useSpeechToTextStore} from "@/stores/useSpeechToText.ts";
import SpeechToText from "@/features/SpeechToText/SpeechToText.vue";
import {useDictationSink} from "@/features/SpeechToText/useDictationSink.ts";

const value = ref("<p></p>");
const rteRef = ref<any>(null);
const stt = ref<InstanceType<typeof SpeechToText> | null>(null);
const richtexteditor = [Toolbar, Link, Image, HtmlEditor, QuickToolbar];
provide('richtexteditor', richtexteditor);

const store = useSpeechToTextStore();

const toolbarItems = [
  { id: 'dictation-slot', tooltipText: 'Sprache zu Text', template: `<div id="dictation-slot" class="dictation-slot"></div>` },
  'Bold','Italic','Underline','|',
  '|','Undo','Redo',
  { id: 'dictation-vu', tooltipText: 'Mikrofonpegel', template: `<div id="dictation-vu"></div>` }
];


function insert(text: string) {
  const ej = rteRef.value?.ej2Instances;
  ej?.executeCommand('insertText', text + ' ');
}

useDictationSink(insert);


// --- Minimal voice meter (Web Audio + canvas) ---
let audioCtx: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let raf = 0;
let stream: MediaStream | null = null;

async function initVu(canvas: HTMLCanvasElement) {
  destroyVu();
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch { return; }

  audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  const src = audioCtx.createMediaStreamSource(stream);
  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 512;
  src.connect(analyser);

  const ctx = canvas.getContext('2d'); if (!ctx) return;
  const data = new Uint8Array(analyser.frequencyBinCount);

  const draw = () => {
    if (!analyser) return;
    analyser.getByteFrequencyData(data);
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const bars = 32, step = Math.floor(data.length / bars);
    for (let i = 0; i < bars; i++) {
      const v = data[i * step] / 255;
      const bh = Math.max(1, Math.round(v * h));
      const x = (w / bars) * i + 1;
      ctx.fillRect(x, h - bh, (w / bars) - 2, bh);
    }
    raf = requestAnimationFrame(draw);
  };
  draw();
}

function destroyVu() {
  cancelAnimationFrame(raf);
  if (stream) stream.getTracks().forEach(t => t.stop());
  if (audioCtx) audioCtx.close();
  stream = null; audioCtx = null; analyser = null;
}




// ---- slot helpers ----
function getSlotEl(): HTMLElement | null {
  const el = document.getElementById("dictation-slot");
  console.log("el", el);
  return el;
}

function getEl(id: string) { return document.getElementById(id); }

function renderIdleUI() {
  const el = getSlotEl(); if (!el) return;
  const vu = getEl("dictation-vu");
  destroyVu();
  el.innerHTML = `
        <div style="display:flex; padding-right:14px; padding-left:14px; justify-content:center">
            <button class="e-tbar-btn e-btn mic-btn" type="button" aria-label="Start">
                <span class="e-btn-icon e-icons e-listen-icon"></span>
            </button>
        </div>
`;
  el.querySelector<HTMLButtonElement>('.mic-btn')!
    .addEventListener('click', () => stt.value?.start());
  if (vu) { destroyVu(); vu.innerHTML = ''; } // nothing at the end while idle
}

function renderListeningUI() {
  const vu = getEl("dictation-vu");
  const el = getSlotEl(); if (!el) return;
  el.innerHTML = `
    <div style="display:flex">
        <button class="e-tbar-btn e-btn ok-btn"     type="button" aria-label="Übernehmen"><span class="e-btn-icon">✓</span></button>
        <button class="e-tbar-btn e-btn cancel-btn" type="button" aria-label="Verwerfen"><span class="e-btn-icon">✕</span></button>
    </div>

  `;
  el.querySelector<HTMLButtonElement>('.ok-btn')!
    .addEventListener('click', () => stt.value?.stop());
  el.querySelector<HTMLButtonElement>('.cancel-btn')!
    .addEventListener('click', () => { store.setCancelNextStop(true); stt.value?.stop(); });
  if (vu) {
    vu.innerHTML = `<canvas class="vu" width="160" height="22"></canvas>`;
    const canvas = vu.querySelector<HTMLCanvasElement>('canvas');
    if (canvas) initVu(canvas);
  }
}

// Render the first time when the RTE is ready
async function onRteCreated() {
  console.log("RTE created");
  await nextTick();  // ensure toolbar is in DOM
  renderIdleUI();
}

// Swap slot content when listening toggles (no RTE re-render)
watch(() => store.listening, (on) => {
  on ? renderListeningUI() : renderIdleUI();
});

</script>

<template>
  <main style="max-width:900px;margin:2rem auto;padding:1rem;">
    <p>Testing syncfusion Text Editor</p>
    <div>
      <div class="control-section">
        <div class="sample-container">
          <div class="default-section">
            <ejs-richtexteditor
              ref="rteRef"
              :value="value"
              :toolbarSettings="{ items: toolbarItems }"
              :created="onRteCreated"
            >
              <!-- v-bind:value="value" -->
            </ejs-richtexteditor>
            <SpeechToText ref="stt"/>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>


<style scoped>
/* Make the mic button small (icon-only) and highlight when active */
#dictation-toggle.e-tbar-btn,
#dictation-toggle .e-tbar-btn {
  padding: 0 6px;
  min-width: auto;
}
#dictation-toggle.is-listening,
#dictation-toggle.is-listening .e-tbar-btn {
  outline: 2px solid #3b82f6;
  outline-offset: -2px;
  border-radius: 6px;
}

.mic-btn, .ok-btn, .cancel-btn { padding: 0 6px; min-width: auto; }
.ok-btn    { outline: 2px solid #16a34a; outline-offset: -2px; border-radius: 6px; }
.cancel-btn{ outline: 2px solid #ef4444; outline-offset: -2px; border-radius: 6px; }

.mic-btn, .ok-btn, .cancel-btn { padding: 0 6px; min-width: auto; }
.vu { background: rgba(0,0,0,.06); vertical-align: middle; display: inline-block; }
/* optional: keep items from wrapping */
:deep(.e-toolbar) { white-space: nowrap; }

</style>
