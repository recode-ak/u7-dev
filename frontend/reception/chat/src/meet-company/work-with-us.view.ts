import { WorkWithUsScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

const PARAGRAPHS = [
  'У нас работа, а не благотворительность: заказы настоящие, и заказчик ждёт результат. Поэтому нужны твои навыки и желание работать. Не только в IT: ещё нужны те, кто умеет организовать дело и держать порядок.',
  'Опыт не обязателен. Но без него сложнее показать, чем ты можешь быть полезен, а ценим мы людей только за это.',
  'Можно зарабатывать на заказах, а можно начать с бесплатного дела, как со стажировки, и показать себя. Об условиях договариваемся до начала работы.',
  'Напиши руководителю, что умеешь, чего хочешь и чем можешь быть полезен. Есть что показать — сразу присылай.',
];

/** «Работать у нас» в беседе. */
export const WorkWithUsView = ScreenPresenter.of(WorkWithUsScreenDef, {
  render: (_view, kit) => {
    const text = new TextBuilder().bold(WorkWithUsScreenDef.label);
    for (const paragraph of PARAGRAPHS) text.paragraph().text(paragraph);
    return kit.message(text.build());
  },
});
