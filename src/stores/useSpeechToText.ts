import { defineStore } from 'pinia'

export const useSpeechToTextStore = defineStore('speechToText', {
  state: () => ({
    recognizedText: '' as string,
    listening: false,
    lang: 'de-DE',
    cancelNextStop: false,
    _finalSubscribers: [] as Array<(text: string) => void>,
  }),
  actions: {
    setrecognizedText(t: string) {
      this.recognizedText = t
    },
    subscribeFinal(cb: (text: string) => void): () => void {
      this._finalSubscribers.push(cb)
      return () => {
        const i = this._finalSubscribers.indexOf(cb)
        if (i >= 0) this._finalSubscribers.splice(i, 1)
      }
    },
    pushFinal(t: string) {
      const text = t?.trim()
      if (!text) return
      for (const cb of this._finalSubscribers) cb(text)
    },
    setListening(v: boolean) {
      this.listening = v
    },
    setCancelNextStop(v: boolean) {
      this.cancelNextStop = v
    },
  },
})
