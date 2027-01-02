import { NOTE_ROOM, whole } from '@u7-dev/chat-kit';
import { ProjectListScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import {
  ScreenPresenter,
  TextBuilder,
  type ViewOption,
  ViewRows,
} from 'dmg-ui/chat-ui';
import { deedKeys, deedLines } from './deed-tree';
import { noProjects } from './no-projects';

type Data = DataOf<typeof ProjectListScreenDef>;

const SILENT = 'Проекты сейчас не открываются, загляни чуть позже.';
/** Не прочиталось ничего: одной строкой, а не пятью о том же. */
const ALL_SILENT = 'Дела сейчас не открываются, загляни чуть позже.';
const UNREAD = {
  current: '«Текущие» сейчас не открываются, загляни чуть позже.',
  waiting: 'Кого ждут дела, сейчас не открывается, загляни чуть позже.',
} as const;

/** Сколько ждут — на самой кнопке: видно, стоит ли открывать. */
const counted = (
  options: readonly ViewOption[],
  waiting: number | undefined,
): readonly ViewOption[] =>
  options.map((option) =>
    option.kind === 'action' &&
    option.name === 'waiting' &&
    waiting !== undefined
      ? { ...option, label: `${option.label} · ${waiting}` }
      : option,
  );

const about = (data: Data) => {
  const { company, deeds = [], unread = [], readable } = data;
  const { label } = ProjectListScreenDef;
  const text = new TextBuilder().bold(
    company === undefined ? label : `${label} ${company}`,
  );
  const hasProjects = deeds.some(({ kind }) => kind === 'project');
  if (!readable && unread.includes('waiting') && unread.includes('current')) {
    return text.paragraph().text(ALL_SILENT).build();
  }
  deedLines(text, {
    deeds,
    // Проектов и «Текущих» не видно — и внутрь заглядывать некуда.
    unread:
      deeds.length === 0
        ? []
        : unread.filter((what) => what === 'goals' || what === 'tasks'),
  });
  if (!readable) text.paragraph().text(SILENT);
  else if (!hasProjects) text.paragraph().text(noProjects(data));
  for (const what of ['current', 'waiting'] as const) {
    if (unread.includes(what)) text.paragraph().text(UNREAD[what]);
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
    return whole(
      kit,
      about(data),
      counted(deedKeys(options, data.deeds), data.waiting),
      NOTE_ROOM,
    );
  },
});
