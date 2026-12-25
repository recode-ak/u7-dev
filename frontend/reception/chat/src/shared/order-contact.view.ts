import { whole } from '@u7-dev/chat-kit';
import { OrderContactScreenDef } from '@u7-dev/ui';
import { ScreenPresenter } from 'dmg-ui/chat-ui';
import { contacts } from './contacts';

const ABOUT = {
  topic: 'По заказам',
  tell: 'Расскажи своими словами, что мешает и что хочется получить. В личке можно и голосовым, и с фото, и с документами. Разговор ни к чему не обязывает.',
};

/** «Обсудить заказ» в беседе. */
export const OrderContactView = ScreenPresenter.of(OrderContactScreenDef, {
  render: ({ data }, kit) =>
    whole(kit, contacts(OrderContactScreenDef.label, data ?? {}, ABOUT)),
});
