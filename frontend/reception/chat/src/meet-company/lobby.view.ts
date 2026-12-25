import { LobbyScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';

const PARAGRAPHS = [
  'Заходи, располагайся) Здесь всё о нас: кто мы, как работаем и как с нами связаться.',
  'Есть задача — начни с «Хочу заказать».\nИщешь работу — начни с «Работать у нас».\nПросто любопытно — тыкай на все кнопки, ничего не сломается.',
  'Знакомство ничего не стоит и ни к чему не обязывает.',
];

/** «Приёмная» в беседе. */
export const LobbyView = ScreenPresenter.of(LobbyScreenDef, {
  render: (_view, kit) => {
    const text = new TextBuilder().bold(LobbyScreenDef.label);
    for (const paragraph of PARAGRAPHS) text.paragraph().text(paragraph);
    const { options } = ViewRows.of(kit.options)
      .join('start', ['task', 'work'])
      .join('company', ['about', 'howWeWork'])
      .join('more', ['leader', 'projects']);
    return kit.message(text.build(), options);
  },
});
