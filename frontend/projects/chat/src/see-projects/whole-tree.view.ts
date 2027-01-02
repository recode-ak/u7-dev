import { NOTE_ROOM, whole } from '@u7-dev/chat-kit';
import { WholeTreeScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { briefLine } from '../shared/deed-line';
import { GOAL_SIGN, pathLines } from '../shared/path-lines';
import { NOTHING_OPEN } from '../shared/project-inside';

type Data = DataOf<typeof WholeTreeScreenDef>;
type Deed = Data['deeds'][number];

const ABOUT = 'Открытые цели и задачи.';
const PROJECT_SILENT = 'Проект сейчас не открывается, загляни чуть позже.';
const SILENT = 'Дерево сейчас не открывается, загляни чуть позже.';
const UNREAD = {
  goals: 'Показано не всё: цели сейчас не открываются, загляни чуть позже.',
  tasks: 'Показано не всё: задачи сейчас не открываются, загляни чуть позже.',
} as const;
const CLOSED = {
  project: { completed: 'Проект выполнен.', stopped: 'Проект остановлен.' },
  goal: { completed: 'Цель выполнена.', stopped: 'Цель остановлена.' },
} as const;

const STEP = '    ';
/** Глубже отступ не растёт: на телефоне строке не осталось бы места. */
const DEEPEST = 3;

const goalStart = (number: string) => `${number}. ${GOAL_SIGN} `;

const deedLine = (deed: Deed) => {
  const indent = STEP.repeat(Math.min(deed.depth, DEEPEST));
  const start = deed.number === undefined ? '– ' : goalStart(deed.number);
  return `${indent}${start}${briefLine(deed)}`;
};

const insideLine = (inside: NonNullable<Data['inside']>) =>
  `Внутри: ${inside
    .map(({ number, name }) => `${goalStart(number)}${briefLine({ name })}`)
    .join(' › ')}`;

const about = (data: Data) => {
  const { name, current, closed, deeds, inside, unread = [] } = data;
  const kind = current ? 'goal' : 'project';
  const text = pathLines(
    new TextBuilder(),
    name === undefined ? [] : [{ kind, name }],
  ).bold(WholeTreeScreenDef.label);
  if (closed !== undefined) {
    return text.paragraph().text(CLOSED[kind][closed]).build();
  }
  if (unread.length === 2) return text.paragraph().text(SILENT).build();
  if (deeds.length > 0) text.line().text(ABOUT);
  // Проект не ответил — что открытого в нём нет, утверждать не с чего.
  else if (unread.length === 0) {
    text.paragraph().text(name === undefined ? PROJECT_SILENT : NOTHING_OPEN);
  }
  if (inside !== undefined) text.paragraph().text(insideLine(inside));
  for (const [index, deed] of deeds.entries()) {
    (index === 0 ? text.paragraph() : text.line()).text(deedLine(deed));
  }
  for (const what of unread) text.paragraph().text(UNREAD[what]);
  return text.build();
};

/** «Всё дерево» в беседе. */
export const WholeTreeView = ScreenPresenter.of(WholeTreeScreenDef, {
  render: ({ data }, kit) => {
    const { options } = ViewRows.of(kit.options)
      .join('pages', ['first', 'more'])
      .join('up', ['toGoal', 'toProject', 'all']);
    const text = about(data ?? { deeds: [], unread: ['goals', 'tasks'] });
    return whole(kit, text, options, NOTE_ROOM);
  },
});
