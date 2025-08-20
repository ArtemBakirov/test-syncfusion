<script setup lang="ts">
import { provide, ref } from 'vue'
import {
  RichTextEditorComponent as EjsRichtexteditor,
  Toolbar,
  Link,
  Image,
  HtmlEditor,
  QuickToolbar,
} from '@syncfusion/ej2-vue-richtexteditor'

import { createToolbarWithDictation, DictationToolBarPlugin } from '@/features/SpeechToText'

const rteRef = ref<any>(null)
const richtexteditor = [Toolbar, Link, Image, HtmlEditor, QuickToolbar]
provide('richtexteditor', richtexteditor)

// create a unique toolbar model per editor
const uid = 'editor-1' // or generate dynamically
const { items, ids } = createToolbarWithDictation(uid)
</script>

<template>
  <main style="max-width: 900px; margin: 2rem auto; padding: 1rem">
    <p>Rich Text Editor with Speech-to-Text</p>
    <ejs-richtexteditor ref="rteRef" :toolbarSettings="{ items }"> </ejs-richtexteditor>
    <DictationToolBarPlugin :rteRef="rteRef" :ids="ids" />
  </main>
</template>
