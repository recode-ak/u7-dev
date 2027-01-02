import { NOTE_ROOM, whole } from '@u7-dev/chat-kit';
import { CurrentDeedsScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { deedKeys, deedLines } from '../shared/deed-tree';

type Data = DataOf<typeof CurrentDeedsScreenDef>;

const ABOUT = 'Мелкое вне проектов.';
const NONE = 'Вне проектов ничего не открыто.';
const SILENT = '«Текущие» сейчас не открываются, загляни чуть позже.';

const about = (data: Data) => {
  const text = new TextBuilder().bold(CurrentDeedsScreenDef.label);
  const { deeds } = data;
  if (deeds === undefined) return text.paragraph().text(SILENT).build();
  // Список свой: не прочиталось нутро целей — что он пуст, всё равно верно.
  if (deeds.length === 0) return text.paragraph().text(NONE).build();
  text.line().text(ABOUT);
  deedLines(text, data);
  return text.build();
};

/** «Текущие» в беседе. */
export const CurrentDeedsView = ScreenPresenter.of(CurrentDeedsScreenDef, {
  render: ({ data = {} }, kit) => {
    const { options } = ViewRows.of(kit.options).join('pages', [
      'first',
      'more',
    ]);
    return whole(kit, about(data), deedKeys(options, data.deeds), NOTE_ROOM);
  },
});
