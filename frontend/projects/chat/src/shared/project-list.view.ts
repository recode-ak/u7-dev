import { NOTE_ROOM, whole } from '@u7-dev/chat-kit';
import { ProjectListScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import {
  ScreenPresenter,
  TextBuilder,
  type ViewOption,
  ViewRows,
} from 'dmg-ui/chat-ui';
import { noProjects } from './no-projects';
import { rest } from './project-inside';
import { projectLines } from './project-lines';
import { PLACES_UNREAD, waitingLines } from './waiting-lines';

type Data = DataOf<typeof ProjectListScreenDef>;

const SILENT = 'Проекты сейчас не открываются, загляни чуть позже.';
/** Не прочиталось ничего: одной строкой, а не тремя о том же. */
const ALL_SILENT = 'Дела сейчас не открываются, загляни чуть позже.';
const WAITING = 'Ждут приёмки или исполнителя';
const CURRENT = 'Текущие — мелкое вне проектов';
const UNREAD = {
  waiting: 'Кого ждут дела, сейчас не открывается, загляни чуть позже.',
  places: PLACES_UNREAD,
  current: '«Текущие» сейчас не открываются, загляни чуть позже.',
} as const;

/** Сколько там дел — на самой кнопке: видно, стоит ли открывать. */
const counted = (
  options: readonly ViewOption[],
  { waiting, current }: Data,
): readonly ViewOption[] => {
  const counts = new Map([
    ['waiting', waiting?.total],
    ['current', current],
  ]);
  return options.map((option) => {
    const count =
      option.kind === 'action' ? counts.get(option.name) : undefined;
    return count === undefined
      ? option
      : { ...option, label: `${option.label} · ${count}` };
  });
};

const about = (data: Data) => {
  const { company, waiting, current, unread = [], readable, projects } = data;
  const { label } = ProjectListScreenDef;
  const text = new TextBuilder().bold(
    company === undefined ? label : `${label} ${company}`,
  );
  if (!readable && unread.includes('waiting') && unread.includes('current')) {
    return text.paragraph().text(ALL_SILENT).build();
  }
  const missing = (what: keyof typeof UNREAD) => {
    if (unread.includes(what)) text.paragraph().text(UNREAD[what]);
  };
  if (waiting !== undefined) {
    text.paragraph().bold(`${WAITING}: ${waiting.total}`);
    for (const deed of waiting.first) waitingLines(text, deed);
    const more = waiting.total - waiting.first.length;
    if (more > 0) rest(text, more);
  }
  missing('waiting');
  missing('places');
  if (current !== undefined) text.paragraph().text(`${CURRENT}: ${current}`);
  missing('current');
  if (!readable) text.paragraph().text(SILENT);
  else if (projects.length === 0) text.paragraph().text(noProjects(data));
  else {
    text.paragraph().bold('Проекты');
    for (const project of projects) projectLines(text, project);
  }
  return text.build();
};

/** «Дела» в беседе. */
export const ProjectListView = ScreenPresenter.of(ProjectListScreenDef, {
  render: ({ data }, kit) => {
    const { options } = ViewRows.of(kit.options)
      .join('pages', ['first', 'more'])
      .join('manage', ['start', 'wantOrder', 'options']);
    if (data === undefined) {
      const { label } = ProjectListScreenDef;
      return kit.message(new TextBuilder().bold(label).build(), options);
    }
    return whole(kit, about(data), counted(options, data), NOTE_ROOM);
  },
});
