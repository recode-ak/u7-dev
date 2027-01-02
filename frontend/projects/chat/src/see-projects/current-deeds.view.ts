import { NOTE_ROOM, whole } from '@u7-dev/chat-kit';
import { CurrentDeedsScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { pointLine } from '../shared/deed-line';

type Deeds = DataOf<typeof CurrentDeedsScreenDef>['deeds'];

const ABOUT = 'Мелкое вне проектов.';
const NONE = 'Вне проектов ничего не открыто.';
const SILENT = '«Текущие» сейчас не открываются, загляни чуть позже.';
const GROUPS = { goals: 'Цели', tasks: 'Задачи' } as const;

const about = (deeds: Deeds) => {
  const text = new TextBuilder().bold(CurrentDeedsScreenDef.label);
  if (deeds === undefined) return text.paragraph().text(SILENT).build();
  if (deeds.length === 0) return text.paragraph().text(NONE).build();
  text.line().text(ABOUT);
  for (const [index, deed] of deeds.entries()) {
    if (deed.group !== deeds[index - 1]?.group) {
      text.paragraph().bold(GROUPS[deed.group]);
    }
    text.line().text(pointLine(deed, deed.group === 'goals'));
  }
  return text.build();
};

/** «Текущие» в беседе. */
export const CurrentDeedsView = ScreenPresenter.of(CurrentDeedsScreenDef, {
  render: ({ data }, kit) => {
    const { options } = ViewRows.of(kit.options).join('pages', [
      'first',
      'more',
    ]);
    return whole(kit, about(data?.deeds), options, NOTE_ROOM);
  },
});
