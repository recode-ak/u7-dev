import { fact, NOTE_ROOM, whole } from '@u7-dev/chat-kit';
import { ProjectCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { countGoals } from './goal-count';
import { noProjects } from './no-projects';
import { PROJECT_SIGN } from './path-lines';
import { projectInside } from './project-inside';

type Project = NonNullable<DataOf<typeof ProjectCardScreenDef>['project']>;

const ALL_SILENT = 'Проекты сейчас не открываются, загляни чуть позже.';
const SILENT =
  'Проект сейчас не открывается. Загляни чуть позже или посмотри другие.';

const CLOSED = {
  completed: 'Проект выполнен',
  stopped: 'Проект остановлен',
} as const;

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

/** Страница проекта в беседе: о нём, что внутри открыто и сколько закрыто. */
export const ProjectCardView = ScreenPresenter.of(ProjectCardScreenDef, {
  render: ({ data }, kit) => {
    if (data?.empty === true) {
      return kit.message(noProjects(data));
    }
    const { options } = ViewRows.of(kit.options)
      .join('pages', ['first', 'more'])
      .join('about', ['about', 'list']);
    if (data?.project === undefined) {
      return kit.message(
        data?.projectId === undefined ? ALL_SILENT : SILENT,
        options,
      );
    }
    const { project } = data;
    const text = new TextBuilder()
      .bold(`${PROJECT_SIGN} ${project.name}`)
      .line();
    facts(text, project);
    text.paragraph().text(project.result);
    closing(text, project);
    if (project.state === 'open') projectInside(text, data);
    else if (project.goals !== undefined) countGoals(text, project.goals);
    return whole(kit, text.build(), options, NOTE_ROOM);
  },
});
