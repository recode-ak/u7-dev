import { TextListScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { ONLY_LEADER } from './only-leader.const';

const WHAT =
  'Что меняем? О тебе — приглашение, телефон и срок ответа, остальное — тексты страниц.';

/** «Править тексты» в беседе. */
export const TextListView = ScreenPresenter.of(TextListScreenDef, {
  render: ({ data }, kit) => {
    const text = new TextBuilder()
      .bold(TextListScreenDef.label)
      .paragraph()
      .text(data?.canEdit === false ? ONLY_LEADER : WHAT)
      .build();
    const { options } = ViewRows.of(kit.options)
      .join('personal', ['invitation', 'phone', 'replyTime'])
      .join('pages', ['order', 'work']);
    return kit.message(text, options);
  },
});
