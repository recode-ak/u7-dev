import { HelpScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

const PARAGRAPHS = [
  'Я бот компании u7-dev: рассказываю о нас и даю контакты.',
  'Жми кнопки под сообщением. «Назад» вернёт на прошлую страницу, /start — в самое начало. Сообщения я не читаю и не передаю, так что живой разговор — через «Обсудить заказ» или «Обсудить работу».',
  'О тебе я храню имя, ник и Telegram ID, чтобы узнавать при встрече.',
];

/** Своим: какие бывают задачи и как поручить. */
const TASKS = [
  'Что ждёт тебя — в «Моих задачах», они на «Старте» и по команде /tasks. О новой задаче я напишу сам, о сроках не напоминаю.',
  '«Прими стадию» — работу по проекту сдали. «Принять» — насовсем, «Вернуть» — со словами, что доделать.',
  '«Доделай стадию» — её вернули. Сдадут снова — задача уйдёт.',
  'Поручить дело: «Мои задачи» → «Я поручил» → «Поставить задачу». Отметишь одного — делает он, нескольких — тот, кто первым нажмёт «Беру». Можно поручить и себе.',
  'Поручение выполнят или откажутся — я напишу. Поручения видны всем, личного в них не пиши.',
];

/** «Помощь» в беседе. */
export const HelpView = ScreenPresenter.of(HelpScreenDef, {
  render: ({ data }, kit) => {
    const text = new TextBuilder().bold(HelpScreenDef.label);
    for (const paragraph of PARAGRAPHS) text.paragraph().text(paragraph);
    if (data?.ours === true) {
      text.paragraph().bold('Задачи');
      for (const paragraph of TASKS) text.paragraph().text(paragraph);
    }
    return kit.message(text.build());
  },
});
