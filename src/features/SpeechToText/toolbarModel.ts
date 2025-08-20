// src/features/dictation/toolbarModel.ts
export type DictationIds = { controlsId: string; vuId: string }

export function createToolbarWithDictation(uid: string) {
  const ids: DictationIds = {
    controlsId: `dict-ctrl-${uid}`,
    vuId: `dict-vu-${uid}`,
  }

  const items = [
    {
      tooltipText: 'Sprache zu Text',
      template: `<div id="${ids.controlsId}"></div>`,
    },
    'Bold',
    'Italic',
    'Underline',
    '|',
    'Undo',
    'Redo',
    {
      tooltipText: 'Mikrofonpegel',
      template: `<div id="${ids.vuId}"></div>`,
    },
  ]

  return { items, ids }
}
