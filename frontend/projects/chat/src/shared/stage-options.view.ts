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
    text
      .paragraph()
      .text(`Порядок: ${ORDERS[data.order]}.`)
      .line()
      .text(`Принятые стадии: ${data.accepted ? 'видны' : 'скрыты'}.`);
    return kit.message(text.build(), options);
  },
});
