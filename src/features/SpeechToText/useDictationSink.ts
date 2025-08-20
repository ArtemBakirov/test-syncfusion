import { onMounted, onBeforeUnmount } from 'vue';
import { useSpeechToTextStore } from '@/stores/useSpeechToText.ts';

export function useDictationSink(onText: (text: string) => void) {
  const store = useSpeechToTextStore();
  let off: (() => void) | undefined;

  onMounted(() => { off = store.subscribeFinal(onText); });
  onBeforeUnmount(() => { off?.(); off = undefined; });
}
