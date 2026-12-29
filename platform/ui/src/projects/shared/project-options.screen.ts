import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { SummaryTimesScreenDef } from '../see-projects/summary-times.screen';
import { ProjectCardScreenDef } from './project-card.screen';
import { ProjectOrder, ProjectsPlace } from './projects-place';

const CARD = (): readonly AnyScreenDef[] => [ProjectCardScreenDef];

/** «Опции» проектов: порядок и видимость; нажатие применяет и возвращает. */
export const ProjectOptionsScreenDef = ScreenDef.define({
  name: 'projectOptions',
  label: 'Опции',
  description: 'В каком порядке листать проекты и показывать ли закрытые.',
  params: v.strictObject({
    ...ProjectsPlace,
    projectId: v.pipe(
      v.optional(F.uuid('проекта')),
      v.description('С какого проекта пришли'),
    ),
  }),
  reads: [],
  data: v.object({
    order: ProjectOrder,
    closed: v.pipe(v.boolean(), v.description('Видны ли закрытые проекты')),
  }),
  actions: {
    priority: {
      label: 'По приоритету',
      description: 'Сначала те, где есть что принять.',
      to: CARD,
    },
    since: {
      label: 'Как заводили',
      description: 'В том порядке, в котором проекты завели.',
      to: CARD,
    },
    due: {
      label: 'По сроку',
      description: 'Ближайший срок первым, без срока — в конце.',
      to: CARD,
    },
    showClosed: {
      label: 'Показать закрытые',
      description: 'Листать и закрытые проекты.',
      to: CARD,
    },
    hideClosed: {
      label: 'Скрыть закрытые',
      description: 'Листать только открытые проекты.',
      to: CARD,
    },
    times: {
      label: 'Когда собирают итоги',
      description: 'Расписание итога дня и итога недели компании.',
      to: (): readonly AnyScreenDef[] => [SummaryTimesScreenDef],
    },
  },
  examples: {
    usual: {
      label: 'Ничего не меняли',
      description: 'По приоритету, закрытые скрыты.',
      params: {},
      data: { order: 'priority', closed: false },
    },
    changed: {
      label: 'Как заводили и с закрытыми',
      description: 'Можно вернуть, как было.',
      params: { order: 'since', closed: true },
      data: { order: 'since', closed: true },
    },
  },
});
