import type { Polis } from './read-company';

/**
 * Свой ли человек: руководитель или член компании. Не прочитали компанию —
 * считаем своим: «На мне» и «Я поручил» сами скажут о сбое.
 */
export const isOurs = (polis: Polis | undefined, uuid: string): boolean =>
  polis === undefined ||
  polis.leader.personId === uuid ||
  polis.members.some(({ person }) => person.personId === uuid);
