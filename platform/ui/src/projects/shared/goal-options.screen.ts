import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { GoalCardScreenDef } from './goal-card.screen';
import { GoalOrder, GoalPlace } from './goal-place';

const CARD = (): readonly AnyScreenDef[] => [GoalCardScreenDef];
const ID = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';

/** «Опции»: порядок и видимость; нажатие применяет и возвращает к карточке. */
export const GoalOptionsScreenDef = ScreenDef.define({
  name: 'goalOptions',
  label: 'Опции',
  description: 'В каком порядке листать цели и показывать ли закрытые.',
  params: v.strictObject(GoalPlace),
  reads: [],
  data: v.object({
    order: GoalOrder,
    closed: v.pipe(v.boolean(), v.description('Видны ли закрытые цели')),
  }),
  actions: {
    priority: {
      label: 'По приоритету',
      description: 'Сначала те, что ждут приёмки, потом те, что идут.',
      to: CARD,
    },
    plan: {
      label: 'По плану',
      description: 'В том порядке, в котором цели делают.',
      to: CARD,
    },
    due: {
      label: 'По сроку',
      description: 'Ближайший срок первым, без срока — в конце.',
      to: CARD,
    },
    showClosed: {
      label: 'Показать закрытые',
      description: 'Листать и принятые, сделанные и остановленные.',
      to: CARD,
    },
    hideClosed: {
      label: 'Скрыть закрытые',
      description: 'Листать только открытые цели.',
      to: CARD,
    },
  },
  examples: {
    usual: {
      label: 'Ничего не меняли',
      description: 'По приоритету, закрытые скрыты.',
      params: { goalId: ID },
      data: { order: 'priority', closed: false },
    },
    changed: {
      label: 'По плану и с закрытыми',
      description: 'Можно вернуть, как было.',
      params: { goalId: ID, order: 'plan', closed: true },
      data: { order: 'plan', closed: true },
    },
  },
});
