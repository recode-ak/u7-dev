import { GoalListScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';

const SILENT = 'Цели сейчас не открываются, загляни чуть позже.';
const NONE = 'Целей внутри пока нет.';
const ALL_HIDDEN =
  'Открытых целей внутри нет. Закрытые скрыты: показать их можно в «Опциях».';
const COME_IN = 'Открой цель — увидишь, что обещали и что готово.';

/** «Все цели» в беседе. */
export const GoalListView = ScreenPresenter.of(GoalListScreenDef, {
  render: ({ data }, kit) => {
    const { options } = ViewRows.of(kit.options)
      .join('pages', ['first', 'more'])
      .join('up', ['toGoal', 'toProject', 'all']);
    if (data?.goals === undefined) return kit.message(SILENT, options);
    const { within, goals, hidden } = data;
    const empty = hidden === undefined ? NONE : ALL_HIDDEN;
    const { label } = GoalListScreenDef;
    return kit.message(
      new TextBuilder()
        .bold(within === undefined ? label : `${within}. ${label}`)
        .paragraph()
        .text(goals.length === 0 ? empty : COME_IN)
        .build(),
      options,
    );
  },
});
