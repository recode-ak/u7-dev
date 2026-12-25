import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { StageCardScreenDef } from './stage-card.screen';
import { StageOrder, StagePlace } from './stage-place';

const CARD = (): readonly AnyScreenDef[] => [StageCardScreenDef];
const ID = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';

/** «Опции»: порядок и видимость; нажатие применяет и возвращает к карточке. */
export const StageOptionsScreenDef = ScreenDef.define({
  name: 'stageOptions',
  label: 'Опции',
  description: 'В каком порядке листать стадии и показывать ли принятые.',
  params: v.strictObject(StagePlace),
  reads: [],
  data: v.object({
    order: StageOrder,
    accepted: v.pipe(v.boolean(), v.description('Видны ли принятые стадии')),
  }),
  actions: {
    priority: {
      label: 'По приоритету',
      description: 'Сначала те, что ждут приёмки, потом те, что идут.',
      to: CARD,
    },
    plan: {
      label: 'По плану',
      description: 'В том порядке, в котором стадии делают.',
      to: CARD,
    },
    due: {
      label: 'По сроку',
      description: 'Ближайший срок первым, без срока — в конце.',
      to: CARD,
    },
    showAccepted: {
      label: 'Показать принятые',
      description: 'Листать и принятые стадии.',
      to: CARD,
    },
    hideAccepted: {
      label: 'Скрыть принятые',
      description: 'Листать только непринятые стадии.',
      to: CARD,
    },
  },
  examples: {
    usual: {
      label: 'Ничего не меняли',
      description: 'По приоритету, принятые скрыты.',
      params: { projectId: ID },
      data: { order: 'priority', accepted: false },
    },
    changed: {
      label: 'По плану и с принятыми',
      description: 'Можно вернуть, как было.',
      params: { projectId: ID, order: 'plan', accepted: true },
      data: { order: 'plan', accepted: true },
    },
  },
});
