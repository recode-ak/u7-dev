import { describe, expect, it } from 'bun:test';
import { NOTE_ROOM } from '@u7-dev/chat-kit';
import { GoalCardScreenDef } from '@u7-dev/ui';

/** `dmg-ui` ставит её под заметкой, когда сервис молчит; наружу не отдаёт. */
const STALE =
  'Данные могли устареть. Нажми кнопку действия — покажу, как сейчас.';
const LONGEST_NAME = 'я'.repeat(500);

describe('место под заметку об исходе', () => {
  const { accepted, returned } = GoalCardScreenDef.notes;

  it.each([
    ['приняли', accepted],
    ['вернули', returned],
  ])('%s, а open-polis замолчал — заметка влезает целиком', (_title, note) => {
    const said = note.label.replace('{name}', LONGEST_NAME);
    expect(`${said}\n\n${STALE}\n\n`.length).toBeLessThanOrEqual(NOTE_ROOM);
  });
});
