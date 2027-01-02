import { fact, NOTE_ROOM, whole } from '@u7-dev/chat-kit';
import { TaskCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { capital } from '../shared/capital';
import { pathLines, TASK_SIGN } from '../shared/path-lines';

type Data = DataOf<typeof TaskCardScreenDef>;

const SILENT = 'Задача сейчас не открывается, загляни чуть позже.';
const GONE = 'Этой задачи уже нет.';
const PATH_UNREAD = 'Где она стоит, сейчас не открывается.';
const ACTIONS_UNREAD =
  'Что с ней можно сделать, сейчас не открывается, загляни чуть позже.';

const about = (
  { text: what, words, author, since, due }: NonNullable<Data['task']>,
  { path, pathUnread, actions }: Data,
) => {
  const text = pathLines(new TextBuilder(), path).bold(`${TASK_SIGN} ${what}`);
  text.paragraph().text(capital(words));
  if (author === undefined) fact(text.line(), 'Поставлена', since);
  else fact(text.line(), 'Поставил', `${author}, ${since}`);
  if (due !== undefined) fact(text.line(), 'Срок', due);
  if (pathUnread) text.paragraph().text(PATH_UNREAD);
  if (actions === 'unread') text.paragraph().text(ACTIONS_UNREAD);
  return text.build();
};

/** Карточка задачи в беседе. */
export const TaskCardView = ScreenPresenter.of(TaskCardScreenDef, {
  render: ({ data }, kit) => {
    const { options } = ViewRows.of(kit.options).join('up', [
      'toGoal',
      'toProject',
      'current',
      'all',
    ]);
    if (data?.task === undefined) {
      return kit.message(data?.gone ? GONE : SILENT, options);
    }
    return whole(kit, about(data.task, data), options, NOTE_ROOM);
  },
});
