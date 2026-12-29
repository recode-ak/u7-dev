import { fact, NOTE_ROOM, whole } from '@u7-dev/chat-kit';
import { ProjectCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import {
  ScreenPresenter,
  TextBuilder,
  type ViewKit,
  ViewRows,
} from 'dmg-ui/chat-ui';
import { countGoals } from './goal-count';
import { noProjects } from './no-projects';

type Project = NonNullable<DataOf<typeof ProjectCardScreenDef>['project']>;

const ALL_SILENT = 'Проекты сейчас не открываются, загляни чуть позже.';
const SILENT =
  'Проект сейчас не открывается. Загляни чуть позже или посмотри другие.';
const NO_GOALS = 'Целей внутри пока нет.';
const UNREAD = '[данные не получены]';

const CLOSED = {
  completed: 'Проект выполнен',
  stopped: 'Проект остановлен',
} as const;

const title = (
  { name }: Project,
  place: DataOf<typeof ProjectCardScreenDef>['place'],
): string =>
  place === undefined
    ? `Проект: ${name}`
    : `Проект ${place.number} из ${place.of}: ${name}`;

const facts = (text: TextBuilder, project: Project) => {
  const { customer, company, manager, managerLeft } = project;
  const { state, due, dueMoves } = project;
  fact(text, 'Заказчик', customer ?? company);
  if (manager !== undefined) {
    const left = managerLeft ? ', уже не в компании' : '';
    fact(text.line(), 'Ведёт', `${manager}${left}`);
  }
  if (state !== 'open') return;
  if (due !== undefined) fact(text.line(), 'Срок', due);
  else if (dueMoves > 0) text.line().text('Срок сняли');
  if (due !== undefined && dueMoves > 0) {
    fact(text.line(), 'Срок меняли, раз', dueMoves);
  }
};

const closing = (text: TextBuilder, { state, closed, reason }: Project) => {
  if (state === 'open') return;
  const when = closed === undefined ? '' : ` ${closed}`;
  text.paragraph().text(`${CLOSED[state]}${when}.`);
  if (reason !== undefined) fact(text.line(), 'Причина', reason);
};

const names = (text: TextBuilder, goals: readonly string[] | undefined) => {
  if (goals === undefined) text.line().text(UNREAD);
  for (const name of goals ?? []) text.line().text(`• ${name}`);
};

const plan = (text: TextBuilder, project: Project) => {
  const { state, goals, waiting, started } = project;
  if (goals === undefined) {
    if (state === 'open') text.paragraph().text(NO_GOALS);
    return;
  }
  countGoals(text, goals);
  // У закрытого проекта приёмки уже не ждут и ничего не делают.
  if (state !== 'open') return;
  if (goals.submitted > 0) {
    names(fact(text.paragraph(), 'Ждут приёмки', goals.submitted), waiting);
  }
  if (goals.started > 0) {
    names(text.paragraph().bold('В работе:'), started);
  }
};

/**
 * Не больше трёх рядов по три кнопки и «Назад»: на телефоне они не теснят
 * текст. Чему нет места в своём ряду, начинает следующий.
 */
const rows = (
  options: ViewKit['options'],
  shown: { readonly goals: boolean; readonly edit: boolean },
) => {
  const about = ['goals', 'work', 'days'];
  const more = ['edit', 'list'];
  const turn = ['previous', 'next'];
  (shown.goals ? more : about).push('history');
  (shown.goals && shown.edit ? turn : more).push('options');
  return ViewRows.of(options)
    .join('about', about)
    .join('more', more)
    .join('turn', turn).options;
};

/** Страница проекта в беседе. */
export const ProjectCardView = ScreenPresenter.of(ProjectCardScreenDef, {
  render: ({ data }, kit) => {
    if (data?.empty === true) {
      return kit.message(noProjects(data));
    }
    if (data?.project === undefined) {
      return kit.message(data?.projectId === undefined ? ALL_SILENT : SILENT);
    }
    const { project } = data;
    const options = rows(kit.options, {
      goals: project.goals !== undefined,
      edit: data.canEdit,
    });
    const text = new TextBuilder().bold(title(project, data.place)).paragraph();
    facts(text, project);
    text.paragraph().text(project.result);
    closing(text, project);
    plan(text, project);
    return whole(kit, text.build(), options, NOTE_ROOM);
  },
});
