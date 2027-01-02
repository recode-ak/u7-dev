import { NOTE_ROOM, whole } from '@u7-dev/chat-kit';
import { WaitingDeedsScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { PLACES_UNREAD, waitingLines } from '../shared/waiting-lines';

type Data = DataOf<typeof WaitingDeedsScreenDef>;

const ABOUT = 'Сданное без приёмки и задачи, которые никто не взял.';
const NONE = 'Сейчас никого не ждут: всё сданное принято, у задач есть люди.';
const SILENT = 'Сейчас не открывается, загляни чуть позже.';
const UNREAD = {
  goals: 'Сданные цели сейчас не открываются, загляни чуть позже.',
  tasks: 'Задачи без исполнителя сейчас не открываются, загляни чуть позже.',
  places: PLACES_UNREAD,
} as const;
const GROUPS = {
  yours: 'Ждёт тебя',
  nobody: 'Никто не взял',
  acceptance: 'Ждёт приёмки',
} as const;

const about = ({ deeds, unread = [] }: Data) => {
  const text = new TextBuilder().bold(WaitingDeedsScreenDef.label);
  if (unread.includes('goals') && unread.includes('tasks')) {
    return text.paragraph().text(SILENT).build();
  }
  if (deeds.length > 0) text.line().text(ABOUT);
  else if (unread.length === 0) text.paragraph().text(NONE);
  for (const [index, deed] of deeds.entries()) {
    if (deed.group !== deeds[index - 1]?.group) {
      text.paragraph().bold(GROUPS[deed.group]);
    }
    waitingLines(text, `${deed.number}.`, deed);
  }
  for (const what of unread) text.paragraph().text(UNREAD[what]);
  return text.build();
};

/** «Кого ждут дела» в беседе. */
export const WaitingDeedsView = ScreenPresenter.of(WaitingDeedsScreenDef, {
  render: ({ data }, kit) => {
    const { options } = ViewRows.of(kit.options).join('pages', [
      'first',
      'more',
    ]);
    const text = about(data ?? { deeds: [], unread: ['goals', 'tasks'] });
    return whole(kit, text, options, NOTE_ROOM);
  },
});
