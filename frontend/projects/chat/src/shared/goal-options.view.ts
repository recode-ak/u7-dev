import { fact } from '@u7-dev/chat-kit';
import { GoalOptionsScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';

const ORDERS = {
  priority: 'по приоритету — сначала ждут приёмки, потом те, что в работе',
  plan: 'по плану',
  due: 'по сроку, ближайший первым',
} as const;

/** «Опции» в беседе: что выбрано — в тексте, на что сменить — на кнопках. */
export const GoalOptionsView = ScreenPresenter.of(GoalOptionsScreenDef, {
  render: ({ data }, kit) => {
    const text = new TextBuilder().bold(GoalOptionsScreenDef.label);
    if (data === undefined) return kit.message(text.build());
    const { options } = ViewRows.of(kit.options).join('order', [
      'priority',
      'plan',
      'due',
    ]);
    const closed = data.closed ? 'видны' : 'скрыты';
    fact(text.paragraph(), 'Порядок', `${ORDERS[data.order]}.`);
    fact(text.line(), 'Закрытые цели', `${closed}.`);
    return kit.message(text.build(), options);
  },
});
