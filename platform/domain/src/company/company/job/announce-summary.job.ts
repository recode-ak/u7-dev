import { JobDef } from 'dmg-core';
import { GetPolisUcDef } from '../../../polis/contract';
import { ListDaySummariesUcDef } from '../../../reports/contract';
import { CompanyArDef } from '../company.ar';
import { CompanyEvents } from '../company.events';

/** Полчаса: на столько сообщение отстаёт от девяти утра и от опоздавшего итога. */
export const ANNOUNCE_SUMMARY_INTERVAL_MS = 30 * 60 * 1000;

export const AnnounceSummaryJobDef = JobDef.define({
  name: 'announceSummary',
  label: 'Сказать об итоге дня',
  description:
    'При старте и раз в полчаса смотрит, собран ли в open-polis итог дня компании, и с девяти утра до девяти вечера по её часам один раз говорит о нём организаторам. Пропущено несколько дней — только о последнем. Итог или организаторы не прочитаны — не отмечает ничего и пробует в следующий раз.',
  schedule: {
    kind: 'interval',
    intervalMs: ANNOUNCE_SUMMARY_INTERVAL_MS,
    runAtStart: true,
  },
  scans: [CompanyArDef],
  calls: [ListDaySummariesUcDef, GetPolisUcDef],
  emits: [CompanyEvents.summaryAnnounced],
});
