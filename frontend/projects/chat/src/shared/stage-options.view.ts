import { fact } from '@u7-dev/chat-kit';
import { StageOptionsScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';

const ORDERS = {
  priority: 'по приоритету — сначала ждут приёмки, потом те, что в работе',
  plan: 'по плану',
  due: 'по сроку, ближайший первым',
} as const;

/** «Опции» в беседе: что выбрано — в тексте, на что сменить — на кнопках. */
export const StageOptionsView = ScreenPresenter.of(StageOptionsScreenDef, {
  render: ({ data }, kit) => {
    const text = new TextBuilder().bold(StageOptionsScreenDef.label);
    if (data === undefined) return kit.message(text.build());
    const { options } = ViewRows.of(kit.options).join('order', [
      'priority',
      'plan',
      'due',
    ]);
    const accepted = data.accepted ? 'видны' : 'скрыты';
    fact(text.paragraph(), 'Порядок', `${ORDERS[data.order]}.`);
    fact(text.line(), 'Принятые стадии', `${accepted}.`);
    return kit.message(text.build(), options);
  },
});
