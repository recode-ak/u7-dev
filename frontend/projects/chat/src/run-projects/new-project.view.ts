import { NewProjectScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';
import { NAME_TAKEN } from '../shared/name-taken.const';

const ASK =
  'Как назовём? Пришли имя, коротко, как будем звать проект между собой. Дальше спрошу про результат, заказчика и срок.';
const SEEN = 'Проект увидят все, кто откроет бота.';
const NOT_YOURS = 'Заводить проекты может только координатор.';
const SILENT = 'Сейчас не открывается, загляни чуть позже.';

/** «Новый проект» в беседе: имя можно прислать сразу. */
export const NewProjectView = ScreenPresenter.of(NewProjectScreenDef, {
  caught: NAME_TAKEN,
  render: ({ data }, kit) => {
    const text = new TextBuilder().bold(NewProjectScreenDef.label).paragraph();
    if (data?.canStart === undefined) {
      return kit.message(text.text(SILENT).build());
    }
    if (!data.canStart) {
      return kit.message(text.text(NOT_YOURS).build());
    }
    return kit.message(text.text(ASK).paragraph().text(SEEN).build());
  },
});
