import { ListDaySummariesUcDef } from '@u7-dev/domain/reports/contract';
import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { BEFORE_DAY } from '../shared/goal-steps.const';
import { DaySummariesScreenDef } from './day-summaries.screen';

const ID = 'e95a3c18-7f46-42d0-b8e1-03c7d6fa492b';
const PLACE = {
  day: '2026-12-31',
  summaryId: '0d3f8f52-93a7-4c0b-8a53-5a3f0f6c1b02',
} as const;
const PartId = F.uuid('проекта, полиса или цели');

/** «Выбрать проект», «Выбрать цель»: строки открытого итога, за каждой — её итог. */
export const ReportPartsScreenDef = ScreenDef.define({
  name: 'reportParts',
  label: 'Итоги внутри',
  description:
    'Проекты или цели из открытого итога; за каждой строкой — её итог за тот же день.',
  params: v.strictObject({
    projectId: v.pipe(
      v.optional(F.uuid('проекта')),
      v.description('Чей итог открыт; нет ни его, ни полиса — всей компании'),
    ),
    polisId: v.pipe(
      v.optional(F.uuid('полиса')),
      v.description('Чей итог, когда у проекта своя компания'),
    ),
    day: F.day('День'),
    summaryId: F.uuid('итога'),
  }),
  reads: [ListDaySummariesUcDef],
  data: v.object({
    name: v.pipe(
      v.optional(v.string()),
      v.description('Чей итог; нет — его сейчас не прочитать'),
    ),
    day: v.pipe(v.string(), v.description('За какой день, словами')),
    to: v.pipe(
      v.optional(F.timestamp('конца итога')),
      v.description('Когда этот день кончился: итогов за день бывает два'),
    ),
    kind: v.pipe(
      v.optional(v.picklist(['projects', 'goals'])),
      v.description('Что в строках; нет — строк нет'),
    ),
    parts: v.pipe(
      v.optional(
        v.array(
          v.object({
            id: PartId,
            line: v.pipe(v.string(), v.description('Имя и состояние цели')),
            own: v.pipe(
              v.optional(v.literal(true)),
              v.description('У проекта своя компания: id — её, а не цели'),
            ),
          }),
        ),
      ),
      v.description(
        'Строки в порядке итога; пусто — внутри ничего не двигалось; нет — сейчас не прочитать',
      ),
    ),
    more: v.pipe(
      v.optional(v.number()),
      v.description('Сколько не поместилось в итог; нет — видны все'),
    ),
  }),
  actions: {
    open: {
      label: 'Открыть итог',
      description: 'Итог проекта или цели из строки за тот же день.',
      input: v.object({ id: PartId }),
      row: { list: 'parts', key: 'id', label: 'line' },
      to: (): readonly AnyScreenDef[] => [DaySummariesScreenDef],
    },
  },
  examples: {
    projects: {
      label: 'Проекты компании',
      description: 'У цели, стоящей прямо в компании, — её состояние.',
      params: PLACE,
      data: {
        name: 'u7-dev',
        day: '31 декабря',
        kind: 'projects',
        parts: [
          {
            id: '6b2d8e14-9c3f-4a7b-8d20-1e5f7a9c3b21',
            line: 'Сайт пекарни',
            own: true,
          },
          {
            id: '9e4f1b76-2a8d-4c6e-b135-7d0c2f8e5a32',
            line: 'Карта приложений — в работе',
          },
        ],
        more: 2,
      },
    },
    goals: {
      label: 'Цели проекта',
      description: 'Сверху та, что ждёт приёмки.',
      params: { projectId: ID, ...PLACE },
      data: {
        name: 'Сайт пекарни',
        day: '31 декабря',
        kind: 'goals',
        parts: [
          {
            id: '6b2d8e14-9c3f-4a7b-8d20-1e5f7a9c3b21',
            line: 'Оплата — ждёт приёмки',
          },
          {
            id: '3f1c9a52-0b7e-4d5a-9c1f-6a2e8d4b7c10',
            line: `Форма заказа — закрыта ${BEFORE_DAY}`,
          },
        ],
      },
    },
    none: {
      label: 'Внутри пусто',
      description: 'Итога уже нет или в нём ни строки.',
      params: PLACE,
      data: { name: 'u7-dev', day: '31 декабря', parts: [] },
    },
    silent: {
      label: 'Итог не прочитать',
      description: 'open-polis молчит.',
      params: PLACE,
      data: { day: '31 декабря' },
    },
  },
});
