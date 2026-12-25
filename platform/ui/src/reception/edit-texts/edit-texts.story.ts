import { StoryDef } from 'dmg-ui';
import { TextListScreenDef } from './text-list.screen';
import { TextPartScreenDef } from './text-part.screen';
// gen:imports

/** Руководитель правит то, что бот говорит о компании. Дверь — в «Приёмной». */
export const EditTextsStoryDef = StoryDef.define({
  name: 'editTexts',
  label: 'Правка текстов',
  description:
    'Руководитель меняет приглашение, телефон, срок ответа и тексты страниц.',
  callers: ['user'],
  goal: 'чтобы люди видели верные слова, а программист для этого был не нужен',
  start: TextListScreenDef,
  screens: [
    TextListScreenDef,
    TextPartScreenDef,
    // gen:screens
  ],
  outcomes: {},
});
