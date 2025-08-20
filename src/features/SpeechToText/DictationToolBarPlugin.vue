<script setup lang="ts">
import { onMounted, onBeforeUnmount, nextTick, watch, ref } from 'vue'
import { useSpeechToTextStore } from '@/stores/useSpeechToText'
import SpeechToText from './SpeechToText.vue'
import type { DictationIds } from './toolbarModel'

type Props = {
  rteRef: any // <ejs-richtexteditor> ref from parent
  ids: DictationIds // controlsId + vuId
}
const props = defineProps<Props>()

// get STT API
type STTApi = { start: () => void; stop: () => void }
const stt = ref<STTApi | null>(null)

const store = useSpeechToTextStore()

// ---- editor insertion ----
function insert(text: string) {
  const ej = props.rteRef?.ej2Instances
  ej?.executeCommand('insertText', text + ' ')
}

// subscribe once here (no subscriptions in the editor)
let off: (() => void) | undefined
onMounted(() => {
  off = store.subscribeFinal(insert)
})
onBeforeUnmount(() => {
  off?.()
  off = undefined
  destroyVu()
})

// ---- toolbar slot rendering ----
function getEl(id: string) {
  return document.getElementById(id)
}

function renderIdleUI() {
  const controls = getEl(props.ids.controlsId)
  const vu = getEl(props.ids.vuId)
  if (controls) {
    controls.innerHTML = `
        <div style="display:flex; padding:0 14px">
          <button class="e-tbar-btn e-btn mic-btn" type="button" aria-label="Start">
            <span class="e-btn-icon e-icons e-listen-icon"></span>
          </button>
        </div>
      `
    controls
      .querySelector<HTMLButtonElement>('.mic-btn')!
      .addEventListener('click', () => stt.value?.start())
  }
  if (vu) {
    destroyVu()
    vu.innerHTML = ''
  }
}

function renderListeningUI() {
  const controls = getEl(props.ids.controlsId)
  const vu = getEl(props.ids.vuId)
  if (controls) {
    controls.innerHTML = `
       <div style="display:flex">
        <button class="e-tbar-btn e-btn ok-btn"     type="button" aria-label="Übernehmen"><span class="e-btn-icon">✓</span></button>
        <button class="e-tbar-btn e-btn cancel-btn" type="button" aria-label="Verwerfen"><span class="e-btn-icon">✕</span></button>
       </div>
     `
    controls
      .querySelector<HTMLButtonElement>('.ok-btn')!
      .addEventListener('click', () => stt.value?.stop())
    controls.querySelector<HTMLButtonElement>('.cancel-btn')!.addEventListener('click', () => {
      store.setCancelNextStop(true)
      stt.value?.stop()
    })
  }
  if (vu) {
    vu.innerHTML = `<canvas class="vu" width="160" height="22"></canvas>`
    const canvas = vu.querySelector<HTMLCanvasElement>('canvas')
    if (canvas) initVu(canvas)
  }
}

async function initToolbarOnceReady() {
  // wait for Syncfusion to create the toolbar DOM
  await nextTick()
  // simple retry if the toolbar is still building
  let tries = 0
  while ((!getEl(props.ids.controlsId) || !getEl(props.ids.vuId)) && tries < 10) {
    await new Promise((r) => setTimeout(r, 30))
    tries++
  }
  renderIdleUI()
}

onMounted(initToolbarOnceReady)

// react to listening state without touching the toolbar model
watch(
  () => store.listening,
  (on) => {
    on ? renderListeningUI() : renderIdleUI()
  },
)

// ---- VU meter (Web Audio) ----
let audioCtx: AudioContext | null = null
let analyser: AnalyserNode | null = null
let raf = 0
let stream: MediaStream | null = null

async function initVu(canvas: HTMLCanvasElement) {
  destroyVu()
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  } catch {
    return
  }
  audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
  const src = audioCtx.createMediaStreamSource(stream)
  analyser = audioCtx.createAnalyser()
  analyser.fftSize = 512
  src.connect(analyser)

  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const data = new Uint8Array(analyser.frequencyBinCount)
  const draw = () => {
    if (!analyser) return
    analyser.getByteFrequencyData(data)
    const w = canvas.width,
      h = canvas.height
    ctx.clearRect(0, 0, w, h)
    const bars = 32,
      step = Math.floor(data.length / bars)
    for (let i = 0; i < bars; i++) {
      const v = data[i * step] / 255
      const bh = Math.max(1, Math.round(v * h))
      const x = (w / bars) * i + 1
      ctx.fillRect(x, h - bh, w / bars - 2, bh)
    }
    raf = requestAnimationFrame(draw)
  }
  draw()
}

function destroyVu() {
  cancelAnimationFrame(raf)
  if (stream) stream.getTracks().forEach((t) => t.stop())
  if (audioCtx) audioCtx.close()
  stream = null
  audioCtx = null
  analyser = null
}
</script>

<template>
  <!-- Headless STT mounted once; this component manages everything -->
  <SpeechToText ref="stt" />
</template>
