import { whole } from '@u7-dev/chat-kit';
import { WorkContactScreenDef } from '@u7-dev/ui';
import { ScreenPresenter } from 'dmg-ui/chat-ui';
import { titled } from '../shared/contacts';

/** «Обсудить работу» в беседе. */
export const WorkContactView = ScreenPresenter.of(WorkContactScreenDef, {
  render: ({ data }, kit) =>
    whole(kit, titled(WorkContactScreenDef.label, data)),
});
