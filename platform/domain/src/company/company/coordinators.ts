/**
 * Группа координаторов проектов. Пока в ней один руководитель; назначать других
 * негде — появится где, изменится только эта функция.
 */
export const coordinatorsOf = ({
  leaderId,
}: {
  readonly leaderId: string;
}): readonly string[] => [leaderId];

/** Кто решает о стадии по open-polis, кроме координаторов. */
export type StageDeciders = {
  /** Назван принимающий: решает только он. */
  readonly acceptorId?: string | undefined;
  /** Свой полис проекта: его стадии принимают его организаторы. */
  readonly ownPolisId?: string | undefined;
};

/** Кто может принять и вернуть стадию; пусто — решают не у нас. */
export const acceptorsOf = ({
  leaderId,
  acceptorId,
  ownPolisId,
}: StageDeciders & { readonly leaderId: string }): readonly string[] => {
  if (acceptorId !== undefined) return [acceptorId];
  return ownPolisId === undefined ? coordinatorsOf({ leaderId }) : [];
};
