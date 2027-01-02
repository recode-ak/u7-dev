import * as v from 'valibot';
import { DeedRow } from './deed-row';

/** Дело, которого ждут: чьё слово и где оно стоит. */
export const WaitingDeed = {
  kind: v.pipe(
    v.picklist(['goal', 'task']),
    v.description('Сданная цель или задача без исполнителя'),
  ),
  name: DeedRow.name,
  words: v.pipe(
    v.string(),
    v.description('Кто примет, предложена ли читателю или никто не взял'),
  ),
  place: v.pipe(
    v.optional(v.array(v.string())),
    v.description(
      'Имена ступеней над делом сверху вниз; вне проектов — «Текущие»; нет — не прочитать',
    ),
  ),
};
