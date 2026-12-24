import { HowWeWorkScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';
import { marked } from '../shared/marked';

/** «Как мы работаем» в беседе. */
export const HowWeWorkView = ScreenPresenter.of(HowWeWorkScreenDef, {
  render: ({ data }, kit) => {
    const text = new TextBuilder().bold(HowWeWorkScreenDef.label);
    if (data !== undefined) marked(text.paragraph(), data.text);
    return kit.message(text.build());
  },
});
