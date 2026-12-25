import { StageListScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

const SILENT = 'Стадии сейчас не открываются, загляни чуть позже.';
const NONE = 'Стадий в плане сейчас нет.';
const COME_IN = 'Открой стадию — увидишь, что обещали и что готово.';

/** «Все стадии» в беседе. */
export const StageListView = ScreenPresenter.of(StageListScreenDef, {
  render: ({ data }, kit) => {
    if (data?.project === undefined) return kit.message(SILENT);
    return kit.message(
      new TextBuilder()
        .bold(`${data.project}. ${StageListScreenDef.label}`)
        .paragraph()
        .text(data.stages.length === 0 ? NONE : COME_IN)
        .build(),
    );
  },
});
