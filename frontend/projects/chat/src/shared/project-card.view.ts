import { fact, NOTE_ROOM, whole } from '@u7-dev/chat-kit';
import {
  CurrentDeedsScreenDef,
  ProjectCardScreenDef,
  ProjectListScreenDef,
} from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import {
  ScreenPresenter,
  TextBuilder,
  type ViewOption,
  ViewRows,
} from 'dmg-ui/chat-ui';
import { capital } from './capital';
import { counted } from './counted';
import { deedKeys, deedLines } from './deed-tree';
import { managerWords } from './manager-words';
import { noProjects } from './no-projects';
import { GOAL_SIGN, PROJECT_SIGN } from './path-lines';

type Data = DataOf<typeof ProjectCardScreenDef>;
type Project = NonNullable<Data['project']>;

const ALL_SILENT = 'Проекты сейчас не открываются, загляни чуть позже.';
const SILENT =
  'Проект сейчас не открывается. Загляни чуть позже или посмотри другие.';
const NOTHING_OPEN = 'Открытых целей и задач сейчас нет.';
const ABOUT_GOAL = 'Ещё о цели';

const PROJECT = {
  sign: PROJECT_SIGN,
  completed: 'Проект выполнен',
  stopped: 'Проект остановлен',
} as const;
/** Цель из «Текущих»: карточка та же, слова — о цели. */
const GOAL = {
  sign: GOAL_SIGN,
  completed: 'Цель выполнена',
  stopped: 'Цель остановлена',
} as const;
type Words = typeof PROJECT | typeof GOAL;

const facts = (text: TextBuilder, project: Project) => {
  const { state, due } = project;
  const said = [
    managerWords(project),
    // Закрытому срок уже ни к чему: сказано, когда закончили.
    due === undefined || state !== 'open' ? undefined : `срок ${due}`,
  ].filter((part) => part !== undefined);
  if (said.length > 0) text.line().text(capital(said.join(' · ')));
};

const closing = (
  text: TextBuilder,
  { state, closed, reason }: Project,
  words: Words,
) => {
  if (state === 'open') return;
  const when = closed === undefined ? '' : ` ${closed}`;
  text.paragraph().text(`${words[state]}${when}.`);
  if (reason !== undefined) fact(text.line(), 'Причина', reason);
};

const about = (project: Project, data: Data) => {
  const words = data.current ? GOAL : PROJECT;
  const above = data.current
    ? CurrentDeedsScreenDef.label
    : `${ProjectListScreenDef.label} ${project.company}`;
  const text = new TextBuilder()
    .text(`${above} ›`)
    .line()
    .bold(`${words.sign} ${project.name}`);
  facts(text, project);
  closing(text, project, words);
  deedLines(text, data);
  const { deeds = [], unread = [] } = data;
  if (project.state === 'open' && deeds.length + unread.length === 0) {
    text.paragraph().text(NOTHING_OPEN);
  }
  return text.build();
};

/** У цели из «Текущих» и кнопка — о цели. */
const aboutGoal = (options: readonly ViewOption[]): readonly ViewOption[] =>
  options.map((option) =>
    option.kind === 'action' && option.name === 'about'
      ? { ...option, label: ABOUT_GOAL }
      : option,
  );

/** Проект в беседе: о нём и дерево открытого внутри. */
export const ProjectCardView = ScreenPresenter.of(ProjectCardScreenDef, {
  render: ({ data }, kit) => {
    if (data?.empty === true) {
      return kit.message(noProjects(data));
    }
    const { options } = ViewRows.of(kit.options)
      .join('pages', ['first', 'more'])
      .join('about', ['closed', 'about'])
      .join('up', ['current', 'list']);
    if (data?.project === undefined) {
      return kit.message(
        data?.projectId === undefined ? ALL_SILENT : SILENT,
        options,
      );
    }
    const keys = counted(
      deedKeys(options, data.deeds),
      'closed',
      data.closedCount,
    );
    return whole(
      kit,
      about(data.project, data),
      data.current ? aboutGoal(keys) : keys,
      NOTE_ROOM,
    );
  },
});
