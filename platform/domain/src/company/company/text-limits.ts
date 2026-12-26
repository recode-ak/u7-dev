import * as v from 'valibot';
import { TEXT_MAX } from './company.state';

const upTo =
  (max: number) =>
  <T extends string | undefined>() =>
    v.check<T, string>(
      (text) => text === undefined || text.length <= max,
      `Слишком длинно: можно до ${max} знаков`,
    );

/** Длиннее имя не помещается на кнопку списка. */
export const fitsName = upTo(60);
/** Проект целиком — одно сообщение. */
export const fitsResult = upTo(1000);
/** Описание и слова о Голосе — тот же предел, что у текстов «Приёмной». */
export const fitsRecord = upTo(TEXT_MAX);
