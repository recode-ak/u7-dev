import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { StageCardScreenDef } from './stage-card.screen';
import { StageNumber, StagesPlace } from './stage-place';

const ID = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';

/** «Все стадии»: и принятые; порядок тот же, что в листании. */
export const StageListScreenDef = ScreenDef.define({
  name: 'stageList',
  label: 'Все стадии',
  description: 'Стадии проекта и что с каждой.',
  params: v.strictObject(StagesPlace),
  reads: [GetProjectUcDef],
  data: v.object({
    project: v.pipe(
      v.optional(v.string()),
      v.description('Имя проекта; нет — сейчас не прочитать'),
    ),
    stages: v.pipe(
      v.array(
        v.object({
          stage: StageNumber,
          line: v.pipe(v.string(), v.description('Номер, имя и состояние')),
        }),
      ),
      v.description('Стадии по порядку; пусто — в плане их нет'),
    ),
  }),
  actions: {
    open: {
      label: 'Открыть стадию',
      description: 'Карточка стадии из строки списка.',
      input: v.object({ stage: StageNumber }),
      row: { list: 'stages', key: 'stage', label: 'line' },
      to: (): readonly AnyScreenDef[] => [StageCardScreenDef],
    },
  },
  examples: {
    several: {
      label: 'Стадии есть',
      description: 'Сверху та, что ждёт приёмки.',
      params: { projectId: ID },
      data: {
        project: 'Сайт пекарни',
        stages: [
          { stage: 2, line: '2. Оплата — ждёт приёмки' },
          { stage: 3, line: '3. Доставка — впереди' },
          { stage: 1, line: '1. Форма заказа — принята' },
        ],
      },
    },
    none: {
      label: 'Стадий нет',
      description: 'План пуст.',
      params: { projectId: ID },
      data: { project: 'Бот компании', stages: [] },
    },
    silent: {
      label: 'Стадии не прочитать',
      description: 'open-polis молчит.',
      params: { projectId: ID },
      data: { stages: [] },
    },
  },
});
