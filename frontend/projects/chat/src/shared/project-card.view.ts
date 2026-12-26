import { NOTE_ROOM, whole } from '@u7-dev/chat-kit';
import { ProjectCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { noProjects } from './no-projects';

type Project = NonNullable<DataOf<typeof ProjectCardScreenDef>['project']>;

const ALL_SILENT = 'Проекты сейчас не открываются, загляни чуть позже.';
const SILENT =
  'Проект сейчас не открывается. Загляни чуть позже или посмотри другие.';
const NO_STAGES = 'Стадий в плане сейчас нет.';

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

const fact = (text: TextBuilder, label: string, value: string | number) =>
  text.bold(`${label}:`).text(` ${value}`);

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
  if (reason !== undefined) text.line().text(`Причина: ${reason}`);
};

const names = (text: TextBuilder, stages: readonly string[]) => {
  for (const name of stages) text.line().text(`• ${name}`);
};

const plan = (text: TextBuilder, project: Project) => {
  const { state, accepted, submitted, total, waiting, started } = project;
  if (total === 0) {
    if (state === 'open') text.paragraph().text(NO_STAGES);
    return;
  }
  fact(text.paragraph(), 'Принято стадий', `${accepted} из ${total}`);
  // У закрытого проекта приёмки уже не ждут и ничего не делают.
  if (state !== 'open') return;
  if (submitted > 0) {
    names(fact(text.paragraph(), 'Ждут приёмки', submitted), waiting);
  }
  if (started.length > 0) {
    names(text.paragraph().bold('В работе:'), started);
  }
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
    // Не больше трёх рядов и «Назад»: на телефоне кнопки не теснят текст.
    const { options } = ViewRows.of(kit.options)
      .join('about', ['stages', 'work', 'history'])
      .join('more', ['edit', 'list', 'options'])
      .join('turn', ['previous', 'next']);
    const { project } = data;
    const text = new TextBuilder().bold(title(project, data.place)).paragraph();
    facts(text, project);
    text.paragraph().text(project.result);
    closing(text, project);
    plan(text, project);
    return whole(kit, text.build(), options, NOTE_ROOM);
  },
});
