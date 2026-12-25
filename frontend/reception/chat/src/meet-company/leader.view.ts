import { whole } from '@u7-dev/chat-kit';
import { LeaderScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';
import { contacts, titled } from '../shared/contacts';

/** «Руководитель» в беседе: его слова и контакты; не написал — имя и ник. */
export const LeaderView = ScreenPresenter.of(LeaderScreenDef, {
  render: ({ data }, kit) =>
    whole(
      kit,
      data?.text === undefined
        ? titled(LeaderScreenDef.label, data)
        : contacts(new TextBuilder(), data).build(),
    ),
});
