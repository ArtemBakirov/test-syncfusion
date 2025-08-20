import { defineStore } from 'pinia';

export const useSpeechToTextStore = defineStore('speechToText', {
  state: () => ({
    interim: '' as string,
    finalQueue: [] as string[], // chunks to insert
    listening: false,
    lang: 'de-DE',
    cancelNextStop: false,
    _finalSubscribers: [] as Array<(text: string) => void>, // not persisted
  }),
  actions: {
    setInterim(t: string) { this.interim = t; },
    subscribeFinal(cb: (text: string) => void): () => void {
      this._finalSubscribers.push(cb);
      return () => {
        const i = this._finalSubscribers.indexOf(cb);
        if (i >= 0) this._finalSubscribers.splice(i, 1);
      };
    },
    pushFinal(t: string) {
      const text = t?.trim();
      if (!text) return;
      this.finalQueue.push(text);
      for (const cb of this._finalSubscribers) cb(text);
    },
    popNext(): string | undefined { return this.finalQueue.shift(); },
    setListening(v: boolean) { this.listening = v; },
    setCancelNextStop(v: boolean) { this.cancelNextStop = v; }
  }
});
