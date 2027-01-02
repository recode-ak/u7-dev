import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { GoalListScreenDef } from './goal-list.screen';
import { GoalOrder, GoalsPlace } from './goal-place';

const LIST = (): readonly AnyScreenDef[] => [GoalListScreenDef];
const ID = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';

/** «Опции»: порядок и видимость; нажатие применяет и возвращает к списку. */
export const GoalOptionsScreenDef = ScreenDef.define({
  name: 'goalOptions',
  label: 'Опции',
  description: 'В каком порядке показывать цели и видны ли закрытые.',
  params: v.strictObject({
    ...GoalsPlace,
    projectId: v.pipe(
      v.optional(F.uuid('цели')),
      v.description(
        'Из прежних сообщений, где «Опции» открывали с карточки цели; на список не едет',
      ),
    ),
  }),
  reads: [],
  data: v.object({
    order: GoalOrder,
    closed: v.pipe(v.boolean(), v.description('Видны ли закрытые цели')),
  }),
  actions: {
    priority: {
      label: 'По приоритету',
      description: 'Сначала те, что ждут приёмки, потом те, что идут.',
      to: LIST,
    },
    plan: {
      label: 'По плану',
      description: 'В том порядке, в котором цели делают.',
      to: LIST,
    },
    due: {
      label: 'По сроку',
      description: 'Ближайший срок первым, без срока — в конце.',
      to: LIST,
    },
    showClosed: {
      label: 'Показать закрытые',
      description: 'Видны и принятые, сделанные и остановленные.',
      to: LIST,
    },
    hideClosed: {
      label: 'Скрыть закрытые',
      description: 'Видны только открытые цели.',
      to: LIST,
    },
  },
  examples: {
    usual: {
      label: 'Ничего не меняли',
      description: 'По приоритету, закрытые видны.',
      params: { goalId: ID },
      data: { order: 'priority', closed: true },
    },
    changed: {
      label: 'По плану и без закрытых',
      description: 'Можно вернуть, как было.',
      params: { goalId: ID, order: 'plan', closed: false },
      data: { order: 'plan', closed: false },
    },
  },
});
