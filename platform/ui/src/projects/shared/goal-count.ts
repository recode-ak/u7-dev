import * as v from 'valibot';

const count = (what: string) => v.pipe(v.number(), v.description(what));

/** Счёт целей прямо внутри проекта или цели; глубже — на их карточках. */
export const GoalCount = v.object({
  accepted: count('Сколько принято'),
  done: count('Сколько закрыло приложение, без приёмки'),
  submitted: count('Сколько сделано и ждёт приёмки'),
  started: count('Сколько идёт сейчас'),
  total: count('Сколько всего, без остановленных'),
});
