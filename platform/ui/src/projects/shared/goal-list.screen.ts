import { ListNestedGoalsUcDef } from '@u7-dev/domain/projects/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { GoalCardScreenDef } from './goal-card.screen';
import { GoalsPlace } from './goal-place';

const ID = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';
const GoalId = F.uuid('цели');

/** «Все цели»: и закрытые; порядок тот же, что в листании. */
export const GoalListScreenDef = ScreenDef.define({
  name: 'goalList',
  label: 'Все цели',
  description: 'Цели прямо внутри проекта или цели и что с каждой.',
  params: v.strictObject(GoalsPlace),
  reads: [ListNestedGoalsUcDef],
  data: v.object({
    within: v.pipe(
      v.optional(v.string()),
      v.description('Имя проекта или цели, внутри которой они; нет — их нет'),
    ),
    goals: v.pipe(
      v.optional(
        v.array(
          v.object({
            projectId: GoalId,
            line: v.pipe(v.string(), v.description('Номер, имя и состояние')),
          }),
        ),
      ),
      v.description(
        'Цели по порядку; пусто — их не заводили; нет — сейчас не прочитать',
      ),
    ),
  }),
  actions: {
    open: {
      label: 'Открыть цель',
      description: 'Карточка цели из строки списка.',
      input: v.object({ projectId: GoalId }),
      row: { list: 'goals', key: 'projectId', label: 'line' },
      to: (): readonly AnyScreenDef[] => [GoalCardScreenDef],
    },
  },
  examples: {
    several: {
      label: 'Цели есть',
      description: 'Сверху та, что ждёт приёмки.',
      params: { goalId: ID },
      data: {
        within: 'Сайт пекарни',
        goals: [
          {
            projectId: '6b2d8e14-9c3f-4a7b-8d20-1e5f7a9c3b21',
            line: '2. Оплата — ждёт приёмки',
          },
          {
            projectId: '9e4f1b76-2a8d-4c6e-b135-7d0c2f8e5a32',
            line: '3. Доставка — впереди',
          },
          {
            projectId: '3f1c9a52-0b7e-4d5a-9c1f-6a2e8d4b7c10',
            line: '1. Форма заказа — принята',
          },
        ],
      },
    },
    none: {
      label: 'Целей нет',
      description: 'Внутри ничего не заводили.',
      params: { goalId: ID },
      data: { goals: [] },
    },
    silent: {
      label: 'Цели не прочитать',
      description: 'open-polis молчит.',
      params: { goalId: ID },
      data: {},
    },
  },
});
