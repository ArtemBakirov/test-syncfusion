<script setup lang="ts">
import { ref, defineExpose } from 'vue';
import { SpeechToTextComponent as EjsSpeechtotext } from '@syncfusion/ej2-vue-inputs';
import {useSpeechToTextStore} from "@/stores/useSpeechToText.ts";

const store = useSpeechToTextStore();

const sttRef = ref<any>(null);
const transcript = ref('');


// expose programmatic controls to parent
function start() {
  console.log("start listening text to speech");
  sttRef.value?.startListening?.();
}
function stop()  {
  console.log("stop listening text to speech");
  sttRef.value?.stopListening?.();
}
defineExpose({ start, stop });

const onTranscriptChanged = (args: { transcript: string }) => {
  console.log("onTranscriptChanged", args);
  transcript.value = args.transcript;
  store.setInterim(args.transcript);
};

const onStart = () => store.setListening(true);
const onStop = () => {
  if (!store.cancelNextStop && store.interim.trim()) {
    store.pushFinal(store.interim);
  }
  store.setListening(false);
  store.setInterim('');
  store.setCancelNextStop(false); // reset
};
const onError = (e: unknown) => {
  console.error('SpeechToText error:', e);
};
</script>


<template>
  <ejs-speechtotext
    id="speechtotext"
    ref="sttRef"
    style="display:none"
    :lang="store.lang"
    :allow-interim-results="true"
    :continuous="true"
    :autoPunctuation="true"
    @transcript-changed="onTranscriptChanged"
    @error="onError"
    @start="onStart"
    @stop="onStop"
  />

  <!--:button-settings="{ content: 'Start', stopContent: 'Stop' }"-->

  <!--<label>Transcript</label>
  <textarea :value="transcript" rows="5" style="width:100%" readonly />-->
</template>

