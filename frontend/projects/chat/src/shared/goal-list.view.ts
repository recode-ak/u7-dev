import { GoalListScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

const SILENT = 'Цели сейчас не открываются, загляни чуть позже.';
const NONE = 'Целей внутри пока нет.';
const COME_IN = 'Открой цель — увидишь, что обещали и что готово.';

/** «Все цели» в беседе. */
export const GoalListView = ScreenPresenter.of(GoalListScreenDef, {
  render: ({ data }, kit) => {
    if (data?.goals === undefined) return kit.message(SILENT);
    const { within, goals } = data;
    const { label } = GoalListScreenDef;
    return kit.message(
      new TextBuilder()
        .bold(within === undefined ? label : `${within}. ${label}`)
        .paragraph()
        .text(goals.length === 0 ? NONE : COME_IN)
        .build(),
    );
  },
});
