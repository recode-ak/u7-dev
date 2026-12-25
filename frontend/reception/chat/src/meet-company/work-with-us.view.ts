import { WorkWithUsScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';
import { marked } from '../shared/marked';

/** «Работать у нас» в беседе. */
export const WorkWithUsView = ScreenPresenter.of(WorkWithUsScreenDef, {
  render: ({ data }, kit) => {
    const text = new TextBuilder().bold(WorkWithUsScreenDef.label);
    if (data !== undefined) marked(text.paragraph(), data.text);
    return kit.message(text.build());
  },
});
