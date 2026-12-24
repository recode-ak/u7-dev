import { HelpScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

const PARAGRAPHS = [
  'Я бот компании u7-dev: рассказываю о нас и помогаю связаться с руководителем.',
  'Жми кнопки под сообщением. «Назад» вернёт на прошлую страницу, /start — в самое начало. Текст я не разбираю, так что пиши сразу руководителю.',
  'О тебе я храню имя, ник и Telegram ID, чтобы узнавать при встрече. Этот список людей общий с нашими соседними проектами.',
  'Остался вопрос — спроси руководителя, он ответит сам.',
];

/** «Помощь» в беседе. */
export const HelpView = ScreenPresenter.of(HelpScreenDef, {
  render: (_view, kit) => {
    const text = new TextBuilder().bold(HelpScreenDef.label);
    for (const paragraph of PARAGRAPHS) text.paragraph().text(paragraph);
    return kit.message(text.build());
  },
});
