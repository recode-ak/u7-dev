import { HaveTaskScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';
import { marked } from '../shared/marked';

/** «Хочу заказать» в беседе. */
export const HaveTaskView = ScreenPresenter.of(HaveTaskScreenDef, {
  render: ({ data }, kit) => {
    const text = new TextBuilder().bold(HaveTaskScreenDef.label);
    if (data !== undefined) marked(text.paragraph(), data.text);
    return kit.message(text.build());
  },
});
