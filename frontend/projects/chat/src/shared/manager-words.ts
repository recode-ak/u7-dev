/** Кто ведёт; имени не прочитать — и слов нет. */
export const managerWords = ({
  manager,
  managerLeft,
}: {
  readonly manager?: string | undefined;
  readonly managerLeft: boolean;
}): string | undefined =>
  manager === undefined
    ? undefined
    : `ведёт ${manager}${managerLeft ? ', уже не в компании' : ''}`;
