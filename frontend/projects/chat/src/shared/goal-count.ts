import { fact } from '@u7-dev/chat-kit';
import type { ProjectCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import type { TextBuilder } from 'dmg-ui/chat-ui';

type Project = NonNullable<DataOf<typeof ProjectCardScreenDef>['project']>;
type Count = NonNullable<Project['goals']>;

/** Счёт целей внутри; закрытые приложением никто не принимал — отдельно. */
export const countGoals = (
  text: TextBuilder,
  { accepted, done, total }: Count,
) => {
  // Остановленные не в счёте: остались только они — считать нечего.
  if (total === 0) return;
  fact(text.paragraph(), 'Принято целей', `${accepted} из ${total}`);
  if (done > 0) fact(text.line(), 'Сделано без приёмки', done);
};
