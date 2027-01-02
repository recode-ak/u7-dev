/**
 * Чей ход в открытой задаче, словами: одни и те же на карточках и в итогах.
 * Имени не прочитать — известно только, что её кто-то делает.
 */
export const TASK_TURN = {
  agent: 'ведёт агент',
  app: 'ведёт приложение',
  offered: 'предложена тебе',
  nobody: 'никто не взял',
  reader: 'делаешь ты',
  person: (name: string | undefined) =>
    name === undefined ? 'в работе' : `делает ${name}`,
} as const;

/** Чем кончилась задача; прочих состояний в open-polis может прибавиться. */
export const TASK_ENDS: ReadonlyMap<string, string> = new Map([
  ['done', 'сделана'],
  ['cancelled', 'отменена'],
  ['declined', 'отказались'],
  ['became', 'стала целью'],
]);

export const TASK_CLOSED = 'закрыта';
