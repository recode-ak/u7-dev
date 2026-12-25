import { TextListScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { ONLY_LEADER } from './only-leader.const';

const WHAT =
  'Какую страницу меняем? Всё, что напишешь, люди увидят как есть, вместе с контактами.';

/** «Править тексты» в беседе. */
export const TextListView = ScreenPresenter.of(TextListScreenDef, {
  render: ({ data }, kit) => {
    const text = new TextBuilder()
      .bold(TextListScreenDef.label)
      .paragraph()
      .text(data?.canEdit === false ? ONLY_LEADER : WHAT)
      .build();
    const { options } = ViewRows.of(kit.options)
      .join('orders', ['order', 'orderContact'])
      .join('jobs', ['work', 'workContact']);
    return kit.message(text, options);
  },
});
