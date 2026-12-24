import { WorkWithUsScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

const WELCOME =
  'Опыта нет — это не помеха. Заказы здесь настоящие. Компания только начинает свой путь: можно встать у истоков и работать напрямую с руководителем. Нужны не только айтишники, но и те, кто организует работу и держит порядок.';
const WAYS =
  'Работать можно по-разному: зарабатывать на заказах, сделать что-то бесплатно, как стажировку, или совмещать. Выбираешь ты, об условиях и оплате договоримся до начала работы.';
const WRITE =
  'Напиши, что умеешь и чего хочешь. Заказов ещё не было — так и скажи.';

/** «Работать у нас» в беседе. */
export const WorkWithUsView = ScreenPresenter.of(WorkWithUsScreenDef, {
  render: (_view, kit) =>
    kit.message(
      new TextBuilder()
        .bold(WorkWithUsScreenDef.label)
        .paragraph()
        .text(WELCOME)
        .paragraph()
        .text(WAYS)
        .paragraph()
        .text(WRITE)
        .build(),
    ),
});
