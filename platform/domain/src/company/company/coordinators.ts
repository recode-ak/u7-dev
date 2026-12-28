/**
 * Группа координаторов проектов. Пока в ней один руководитель; назначать других
 * негде — появится где, изменится только эта функция.
 */
export const coordinatorsOf = ({
  leaderId,
}: {
  readonly leaderId: string;
}): readonly string[] => [leaderId];
