import { whole } from '@u7-dev/chat-kit';
import { OrderContactScreenDef } from '@u7-dev/ui';
import { ScreenPresenter } from 'dmg-ui/chat-ui';
import { titled } from './contacts';

/** «Обсудить заказ» в беседе. */
export const OrderContactView = ScreenPresenter.of(OrderContactScreenDef, {
  render: ({ data }, kit) =>
    whole(kit, titled(OrderContactScreenDef.label, data)),
});
