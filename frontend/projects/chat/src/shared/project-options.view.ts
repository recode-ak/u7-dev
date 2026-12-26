import { ProjectOptionsScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';

const ORDERS = {
  priority: 'по приоритету — сначала те, где есть что принять',
  since: 'как заводили',
  due: 'по сроку, ближайший первым',
} as const;

/** «Опции» проектов: что выбрано — в тексте, на что сменить — на кнопках. */
export const ProjectOptionsView = ScreenPresenter.of(ProjectOptionsScreenDef, {
  render: ({ data }, kit) => {
    const text = new TextBuilder().bold(ProjectOptionsScreenDef.label);
    if (data === undefined) return kit.message(text.build());
    const { options } = ViewRows.of(kit.options).join('order', [
      'priority',
      'since',
      'due',
    ]);
    text
      .paragraph()
      .text(`Порядок: ${ORDERS[data.order]}.`)
      .line()
      .text(
        `Закрытые проекты: ${data.closed ? 'видны' : 'скрыты, пока есть открытые'}.`,
      );
    return kit.message(text.build(), options);
  },
});
