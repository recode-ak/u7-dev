import { F } from 'dmg-core';
import { type AnyScreenDef, ScreenDef } from 'dmg-ui';
import * as v from 'valibot';
import { ProjectListScreenDef } from './project-list.screen';
import { ProjectOrder, ProjectsPlace } from './projects-place';
import { SummaryTimesScreenDef } from './summary-times.screen';

const LIST = (): readonly AnyScreenDef[] => [ProjectListScreenDef];

/** «Опции» проектов: порядок и видимость; нажатие применяет и возвращает к списку. */
export const ProjectOptionsScreenDef = ScreenDef.define({
  name: 'projectOptions',
  label: 'Опции',
  description: 'В каком порядке показывать проекты и видны ли закрытые.',
  params: v.strictObject({
    ...ProjectsPlace,
    projectId: v.pipe(
      v.optional(F.uuid('проекта')),
      v.description(
        'Из прежних сообщений, где «Опции» открывали с проекта; на список не едет',
      ),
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
      to: LIST,
    },
    since: {
      label: 'Как заводили',
      description: 'В том порядке, в котором проекты завели.',
      to: LIST,
    },
    due: {
      label: 'По сроку',
      description: 'Ближайший срок первым, без срока — в конце.',
      to: LIST,
    },
    showClosed: {
      label: 'Показать закрытые',
      description: 'Видны и выполненные, и остановленные.',
      to: LIST,
    },
    hideClosed: {
      label: 'Скрыть закрытые',
      description: 'Видны только открытые проекты.',
      to: LIST,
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
