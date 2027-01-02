import { GetCurrentUcDef } from '@u7-dev/domain/projects/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { DeedId, DeedRow } from '../shared/deed-row';
import { pageNumber } from '../shared/goal-place';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
import { ProjectListScreenDef } from '../shared/project-list.screen';
import { ProjectsPlace } from '../shared/projects-place';
import { TaskCardScreenDef } from './task-card.screen';

const LIST = (): readonly AnyScreenDef[] => [CurrentDeedsScreenDef];

const Deed = v.object({
  id: DeedId,
  number: v.pipe(v.number(), v.description('Которое в списке')),
  name: DeedRow.name,
  line: DeedRow.line,
  group: v.pipe(
    v.picklist(['goals', 'tasks']),
    v.description('Цель или задача вне проектов'),
  ),
  words: v.pipe(
    v.optional(v.string()),
    v.description('Чей ход в задаче; у цели его нет'),
  ),
});

const WINDOW = {
  id: '5c8d0e21-6f30-4b47-9e2c-0a1f4d7b8c32',
  group: 'goals',
  number: 1,
  name: 'Навести порядок в витрине',
  line: '1. 🎯 Навести порядок в витрине',
} as const;
const CHAIRS = {
  id: 'a1f6c3d7-5e28-4b90-8c14-92d0e7b3f586',
  group: 'tasks',
  number: 2,
  name: 'Заказать стулья в переговорную',
  words: 'никто не взял',
  line: '2. Заказать стулья в переговорную — никто не взял',
} as const;

/** «Текущие»: открытое вне проектов — мелкое, что заводят без большой цели. */
export const CurrentDeedsScreenDef = ScreenDef.define({
  name: 'currentDeeds',
  label: 'Текущие',
  description: 'Открытые цели и задачи компании вне проектов, давние первыми.',
  params: v.strictObject({ ...ProjectsPlace, page: pageNumber('«Текущих»') }),
  reads: [GetCurrentUcDef],
  data: v.object({
    deeds: v.pipe(
      v.optional(v.array(Deed)),
      v.description(
        'Страница дел: цели, за ними задачи; пусто — их нет; нет поля — не прочитать',
      ),
    ),
    page: v.pipe(
      v.optional(v.number()),
      v.description('Какая это страница, с единицы; нет — она одна'),
    ),
    more: v.pipe(
      v.optional(v.literal(true)),
      v.description('Есть и следующая страница'),
    ),
  }),
  actions: {
    open: {
      label: 'Открыть дело',
      description: 'Карточка цели или задачи из строки списка.',
      input: v.object({ id: DeedId }),
      row: { list: 'deeds', key: 'id', label: 'line' },
      to: (): readonly AnyScreenDef[] => [
        ProjectCardScreenDef,
        TaskCardScreenDef,
      ],
    },
    first: {
      label: 'К началу списка',
      description: 'Первая страница дел.',
      to: LIST,
    },
    more: {
      label: 'Ещё дела',
      description: 'Следующая страница дел.',
      to: LIST,
    },
    all: {
      label: 'Все дела',
      description: 'К списку того, чем занята компания.',
      to: (): readonly AnyScreenDef[] => [ProjectListScreenDef],
    },
  },
  examples: {
    several: {
      label: 'Цель и задача',
      description: 'Слово, чей ход, — только у задачи.',
      params: {},
      data: { deeds: [WINDOW, CHAIRS] },
    },
    nextPage: {
      label: 'Вторая страница из трёх',
      description: 'Номера продолжаются.',
      params: { page: 2 },
      data: {
        deeds: [
          {
            ...CHAIRS,
            number: 9,
            line: '9. Заказать стулья в переговорную — никто не взял',
          },
        ],
        page: 2,
        more: true,
      },
    },
    none: {
      label: 'Пусто',
      description: 'Открыли из старого сообщения: всё закрыли.',
      params: {},
      data: { deeds: [] },
    },
    silent: {
      label: 'Не прочитать',
      description: 'open-polis молчит.',
      params: {},
      data: {},
    },
  },
});
