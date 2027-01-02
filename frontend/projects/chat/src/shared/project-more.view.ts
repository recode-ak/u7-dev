import { fact, NOTE_ROOM, whole } from '@u7-dev/chat-kit';
import { ProjectMoreScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { pathLines } from './path-lines';

type Data = DataOf<typeof ProjectMoreScreenDef>;

const SILENT = 'Проект сейчас не открывается, загляни чуть позже.';
const ABOUT_GOAL = 'Ещё о цели';
const TO_GOAL = 'К цели';
const HERE = 'Что сделали, что меняли и все цели, закрытые тоже.';
const NO_GOALS = 'Что сделали и что меняли.';

const about = (name: string, data: Data) => {
  const { current, customer, result, due, dueMoves, hasGoals } = data;
  const text = pathLines(new TextBuilder(), [
    { kind: current ? 'goal' : 'project', name },
  ])
    .bold(current ? ABOUT_GOAL : ProjectMoreScreenDef.label)
    .paragraph();
  if (customer !== undefined) fact(text, 'Заказчик', customer);
  if (due !== undefined) fact(text.line(), 'Срок', due);
  else if (dueMoves !== undefined) text.line().text('Срок сняли');
  if (due !== undefined && dueMoves !== undefined) {
    fact(text.line(), 'Срок меняли, раз', dueMoves);
  }
  if (result !== undefined) {
    text.paragraph().bold('Обещали').line().text(result);
  }
  return text
    .paragraph()
    .text(hasGoals ? HERE : NO_GOALS)
    .build();
};

/** «Ещё о проекте» в беседе. */
export const ProjectMoreView = ScreenPresenter.of(ProjectMoreScreenDef, {
  render: ({ data }, kit) => {
    const { options } = ViewRows.of(kit.options)
      .join('past', ['days', 'work', 'history'])
      .join('manage', ['goals', 'edit'])
      .join('up', ['toProject', 'all']);
    if (data?.name === undefined) return kit.message(SILENT, options);
    return whole(
      kit,
      about(data.name, data),
      // Открывается цель из «Текущих»: слова — о ней и на кнопке.
      options.map((option) =>
        data.current && option.kind === 'action' && option.name === 'toProject'
          ? { ...option, label: TO_GOAL }
          : option,
      ),
      NOTE_ROOM,
    );
  },
});
