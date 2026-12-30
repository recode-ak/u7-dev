import { JobDef } from 'dmg-core';
import { GetPolisUcDef } from '../../../polis/contract';
import {
  ListDaySummariesUcDef,
  ListWeeksUcDef,
} from '../../../reports/contract';
import { CompanyArDef } from '../company.ar';
import { CompanyEvents } from '../company.events';

/** Полчаса: на столько сообщение отстаёт от девяти утра и от опоздавшего итога. */
export const ANNOUNCE_SUMMARY_INTERVAL_MS = 30 * 60 * 1000;

export const AnnounceSummaryJobDef = JobDef.define({
  name: 'announceSummary',
  label: 'Сказать об итоге дня или недели',
  description:
    'При старте и раз в полчаса смотрит, собраны ли в open-polis итоги дня и недели компании, и с девяти утра до девяти вечера по её часам один раз говорит о них организаторам. Кончилась неделя — сообщение одно, о неделе вместе с её последним днём; не соберут вовремя — о дне сразу, о неделе потом. Рассказать о неделе нечего, есть одно число записей — о ней молчит. Пропущено несколько — только о последних. Итоги или организаторы не прочитаны — не отмечает ничего и пробует в следующий раз.',
  schedule: {
    kind: 'interval',
    intervalMs: ANNOUNCE_SUMMARY_INTERVAL_MS,
    runAtStart: true,
  },
  scans: [CompanyArDef],
  calls: [ListDaySummariesUcDef, ListWeeksUcDef, GetPolisUcDef],
  emits: [CompanyEvents.summaryAnnounced, CompanyEvents.weekAnnounced],
});
