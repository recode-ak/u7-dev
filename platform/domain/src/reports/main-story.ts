import type { OutputOf } from 'dmg-core';
import type { ListWeeksUcDef } from 'open-polis/reports';

type Week = OutputOf<typeof ListWeeksUcDef>['weeks'][number];
type Told = Pick<
  Week['reports'][number],
  'person' | 'words' | 'rows' | 'other'
>;

/**
 * Отчёт о неделе, который показывают и о котором пишут: первый — присланный
 * главнее собранного. О труде одного человека и стёртый — не о неделе дела.
 */
export const mainStory = <Report extends Told>(
  reports: readonly Report[],
): Report | undefined =>
  reports.find(
    ({ person, words, rows }) =>
      person === undefined && (words !== undefined || rows !== undefined),
  );
