import { whole } from '@u7-dev/chat-kit';
import { ProjectCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { noProjects } from './no-projects';
import { progress } from './progress';

type Project = NonNullable<DataOf<typeof ProjectCardScreenDef>['project']>;

const ALL_SILENT = 'Проекты сейчас не открываются, загляни чуть позже.';
const SILENT =
  'Проект сейчас не открывается. Загляни чуть позже или посмотри другие.';
const NO_PARTS = 'Частей в плане сейчас нет.';

const STATES = {
  next: 'впереди',
  started: 'в работе',
  submitted: 'сделана, ждёт приёмки',
  accepted: 'принята',
} as const;

/** Проект закрыт: «в работе» и «впереди» уже неправда. */
const LEFT = {
  next: 'не начата',
  started: 'не закончена',
  submitted: 'сделана, не принята',
  accepted: 'принята',
} as const;

const CLOSED = {
  completed: 'Проект выполнен',
  stopped: 'Проект остановлен',
} as const;

const facts = (text: TextBuilder, project: Project) => {
  const { customer, manager, managerLeft, state, due, dueMoves } = project;
  text.text(
    customer === undefined ? 'Делаем для себя' : `Заказчик: ${customer}`,
  );
  if (manager !== undefined) {
    const left = managerLeft ? ', уже не в компании' : '';
    text.line().text(`Ведёт: ${manager}${left}`);
  }
  if (state !== 'open') return;
  if (due !== undefined) text.line().text(`Срок: ${due}`);
  else if (dueMoves > 0) text.line().text('Срок сняли');
  if (due !== undefined && dueMoves > 0) {
    text.line().text(`Срок меняли, раз: ${dueMoves}`);
  }
};

const closing = (text: TextBuilder, { state, closed, reason }: Project) => {
  if (state === 'open') return;
  const when = closed === undefined ? '' : ` ${closed}`;
  text.paragraph().text(`${CLOSED[state]}${when}.`);
  if (reason !== undefined) text.line().text(`Причина: ${reason}`);
};

const plan = (text: TextBuilder, project: Project) => {
  const { state, parts } = project;
  if (parts.length === 0) {
    if (state === 'open') text.paragraph().text(NO_PARTS);
    return;
  }
  text.paragraph().bold(progress(project));
  const states = state === 'open' ? STATES : LEFT;
  for (const [index, part] of parts.entries()) {
    const due =
      part.due === undefined || part.state === 'accepted' || state !== 'open'
        ? ''
        : `, срок ${part.due}`;
    text
      .line()
      .text(`${index + 1}. ${part.name} — ${states[part.state]}${due}`);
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
      .join('about', ['work', 'history'])
      .join('more', ['edit', 'list'])
      .join('turn', ['previous', 'next']);
    const { project } = data;
    const text = new TextBuilder()
      .bold(project.name)
      .paragraph()
      .text(project.result)
      .paragraph();
    facts(text, project);
    closing(text, project);
    plan(text, project);
    return whole(kit, text.build(), options);
  },
});
