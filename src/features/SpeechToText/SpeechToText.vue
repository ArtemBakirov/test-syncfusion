<script setup lang="ts">
import { ref, defineExpose } from 'vue'
import { SpeechToTextComponent as EjsSpeechtotext } from '@syncfusion/ej2-vue-inputs'
import { useSpeechToTextStore } from '@/stores/useSpeechToText.ts'

const store = useSpeechToTextStore()

const sttRef = ref<any>(null)

// expose programmatic controls to parent
function start() {
  sttRef.value?.startListening?.()
}
function stop() {
  sttRef.value?.stopListening?.()
}
defineExpose({ start, stop })

const onTranscriptChanged = (args: { transcript: string }) => {
  store.setrecognizedText(args.transcript)
}

const onStart = () => store.setListening(true)
const onStop = () => {
  if (!store.cancelNextStop && store.recognizedText.trim()) {
    store.pushFinal(store.recognizedText)
  }
  store.setListening(false)
  store.setrecognizedText('')
  store.setCancelNextStop(false)
}
const onError = (e: unknown) => {
  console.error('SpeechToText error:', e)
}
</script>

<template>
  <ejs-speechtotext
    id="speechtotext"
    ref="sttRef"
    style="display: none"
    :lang="store.lang"
    :allow-interim-results="true"
    :continuous="true"
    :autoPunctuation="true"
    @transcript-changed="onTranscriptChanged"
    @error="onError"
    @start="onStart"
    @stop="onStop"
  />
</template>
