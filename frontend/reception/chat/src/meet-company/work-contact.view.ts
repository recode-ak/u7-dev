import { whole } from '@u7-dev/chat-kit';
import { WorkContactScreenDef } from '@u7-dev/ui';
import { ScreenPresenter } from 'dmg-ui/chat-ui';
import { contacts } from '../shared/contacts';

const ABOUT = {
  topic: 'По работе у нас',
  tell: 'Расскажи, что умеешь, что пробуешь и чего хочешь. Есть что показать — присылай туда же, в личку.',
};

/** «Обсудить работу» в беседе. */
export const WorkContactView = ScreenPresenter.of(WorkContactScreenDef, {
  render: ({ data }, kit) =>
    whole(kit, contacts(WorkContactScreenDef.label, data ?? {}, ABOUT)),
});
