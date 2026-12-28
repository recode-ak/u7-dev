import { fact } from '@u7-dev/chat-kit';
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
    const closed = data.closed ? 'видны' : 'скрыты, пока есть открытые';
    fact(text.paragraph(), 'Порядок', `${ORDERS[data.order]}.`);
    fact(text.line(), 'Закрытые проекты', `${closed}.`);
    return kit.message(text.build(), options);
  },
});
