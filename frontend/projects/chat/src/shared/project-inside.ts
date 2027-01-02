import { fact } from '@u7-dev/chat-kit';
import type { ProjectCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import type { TextBuilder } from 'dmg-ui/chat-ui';
import { deedLine } from './deed-line';
import { countGoals } from './goal-count';

type Data = DataOf<typeof ProjectCardScreenDef>;
type Deed = NonNullable<Data['deeds']>[number];
type Finished = NonNullable<Data['finished']>;

const TITLES = { tasks: 'Задачи', goals: 'Цели' } as const;
const UNREAD = {
  tasks: 'Задачи сейчас не открываются, загляни чуть позже.',
  goals: 'Цели сейчас не открываются, загляни чуть позже.',
} as const;
const NOTHING_YET = 'Целей и задач пока нет.';
export const NOTHING_OPEN = 'Открытых целей и задач сейчас нет.';
/** Задачи цели — на ступень глубже её самой. */
const DEEPER = '      ';

export const rest = (
  text: TextBuilder,
  count: number | undefined,
  indent = '',
) => {
  if (count !== undefined) text.line().text(`${indent}и ещё ${count}`);
};

const goalsInside = ({ open, submitted }: NonNullable<Deed['inside']>) =>
  `целей внутри: ${open}${submitted === undefined ? '' : `, ждут приёмки: ${submitted}`}`;

const deedLines = (text: TextBuilder, deed: Deed) => {
  text.line().text(deedLine(deed));
  if (deed.inside !== undefined) {
    text.line().text(`${DEEPER}${goalsInside(deed.inside)}`);
  }
  for (const task of deed.tasks ?? []) {
    text.line().text(`${DEEPER}${deedLine(task)}`);
  }
  rest(text, deed.moreTasks, DEEPER);
};

const finished = (text: TextBuilder, { goals, tasks }: Finished) => {
  const said = [
    ...(goals === undefined ? [] : [`целей ${goals}`]),
    ...(tasks === undefined ? [] : [`задач ${tasks}`]),
  ];
  fact(text.paragraph(), 'Закрыто', said.join(', '));
};

/** Открытое внутри проекта и счёт закрытого; что не прочиталось — на его месте. */
export const projectInside = (text: TextBuilder, data: Data) => {
  const { deeds = [], unread = [], project } = data;
  const section = (group: Deed['group']) => {
    if (unread.includes(group)) text.paragraph().text(UNREAD[group]);
    const shown = deeds.filter((deed) => deed.group === group);
    if (shown.length === 0) return;
    text.paragraph().bold(TITLES[group]);
    for (const deed of shown) deedLines(text, deed);
  };
  section('tasks');
  rest(text, data.moreTasks);
  section('goals');
  if (deeds.length === 0 && unread.length === 0) {
    const never = data.finished === undefined && project?.goals === undefined;
    text.paragraph().text(never ? NOTHING_YET : NOTHING_OPEN);
  }
  if (data.finished !== undefined) finished(text, data.finished);
  // Самих целей не прочитать, а сколько их — знает проект.
  else if (unread.includes('goals') && project?.goals !== undefined) {
    countGoals(text, project.goals);
  }
};
