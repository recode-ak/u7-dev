import { fact } from '@u7-dev/chat-kit';
import type { ProjectCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import type { TextBuilder } from 'dmg-ui/chat-ui';

type Project = NonNullable<DataOf<typeof ProjectCardScreenDef>['project']>;
type Count = Pick<NonNullable<Project['goals']>, 'accepted' | 'done' | 'total'>;

/** Рядом с принятым за день или неделю: чтобы не читалось как оно. */
export const EVER = 'Принято целей всего';

/** Счёт целей: подпись и число; закрытые приложением никто не принимал — отдельно. */
export const goalFacts = (
  { accepted, done, total }: Count,
  label = 'Принято целей',
): readonly (readonly [string, string | number])[] => [
  // Остановленные не в счёте: остались только они — считать нечего.
  ...(total === 0 ? [] : ([[label, `${accepted} из ${total}`]] as const)),
  ...(total === 0 || done === 0
    ? []
    : ([['Сделано без приёмки', done]] as const)),
];

/** Подписи со значениями своим абзацем, по строке на каждую. */
export const facts = (
  text: TextBuilder,
  list: readonly (readonly [string, string | number])[],
) => {
  for (const [index, [label, value]] of list.entries()) {
    fact(index === 0 ? text.paragraph() : text.line(), label, value);
  }
};

/** Счёт целей внутри — своим абзацем. */
export const countGoals = (text: TextBuilder, count: Count) =>
  facts(text, goalFacts(count));
