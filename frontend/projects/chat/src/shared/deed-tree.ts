import type { ProjectCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import type { TextBuilder, ViewOption } from 'dmg-ui/chat-ui';
import { briefLine } from './deed-line';
import { GOAL_SIGN, PROJECT_SIGN } from './path-lines';

type Deeds = NonNullable<DataOf<typeof ProjectCardScreenDef>['deeds']>;
type Deed = Deeds[number];

const SIGNS = {
  current: '',
  project: `${PROJECT_SIGN} `,
  goal: `${GOAL_SIGN} `,
  task: '',
} as const;
const UNREAD = {
  goals: 'Цели внутри сейчас не открываются, загляни чуть позже.',
  tasks: 'Задачи внутри сейчас не открываются, загляни чуть позже.',
} as const;
const STEP = '  ';
/** Под именем первой ступени: «1. ». */
const UNDER = '   ';
const KEYS_IN_ROW = 5;

const deedLine = ({ kind, number, level, name, words, inside }: Deed) => {
  const start = `${STEP.repeat(level - 1)}${number}${level === 1 ? '.' : ''}`;
  const line = `${start} ${SIGNS[kind]}${briefLine({ name, words })}`;
  return inside === undefined ? line : `${line} · ${inside}`;
};

/** Где лежит, когда по ступеням не видно: строкой ниже. */
const placeLine = (place: string) =>
  `${UNDER}${SIGNS.goal}${briefLine({ name: place })}`;

/** Дерево своим абзацем, строка на дело; ниже — что внутри не прочиталось. */
export const deedLines = (
  text: TextBuilder,
  {
    deeds = [],
    unread = [],
  }: {
    readonly deeds?: Deeds | undefined;
    readonly unread?: readonly (keyof typeof UNREAD)[] | undefined;
  },
) => {
  for (const [index, deed] of deeds.entries()) {
    (index === 0 ? text.paragraph() : text.line()).text(deedLine(deed));
    if (deed.place !== undefined) text.line().text(placeLine(deed.place));
  }
  for (const what of unread) text.paragraph().text(UNREAD[what]);
};

/** На кнопке строки — её номер: имя рядом в тексте, а в ряд встаёт пять. */
export const deedKeys = (
  options: readonly ViewOption[],
  deeds: Deeds = [],
): readonly ViewOption[] => {
  const places = new Map(deeds.map(({ id }, index) => [id, index]));
  return options.map((option) => {
    const index = option.kind === 'row' ? places.get(option.value) : undefined;
    const deed = index === undefined ? undefined : deeds[index];
    return index === undefined || deed === undefined
      ? option
      : {
          ...option,
          label: deed.number,
          row: `deeds-${Math.floor(index / KEYS_IN_ROW)}`,
        };
  });
};
