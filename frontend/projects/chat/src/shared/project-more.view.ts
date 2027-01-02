import { ProjectMoreScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { pathLines } from './path-lines';

const SILENT = 'Проект сейчас не открывается, загляни чуть позже.';
const HERE = 'Что сделали, что меняли и все цели, закрытые тоже.';
const NO_GOALS = 'Что сделали и что меняли.';

/** «Ещё о проекте» в беседе. */
export const ProjectMoreView = ScreenPresenter.of(ProjectMoreScreenDef, {
  render: ({ data }, kit) => {
    const { options } = ViewRows.of(kit.options)
      .join('past', ['work', 'history'])
      .join('manage', ['goals', 'edit'])
      .join('up', ['toProject', 'all']);
    if (data?.name === undefined) return kit.message(SILENT, options);
    const text = pathLines(new TextBuilder(), [
      { kind: data.current ? 'goal' : 'project', name: data.name },
    ])
      .bold(ProjectMoreScreenDef.label)
      .paragraph()
      .text(data.hasGoals ? HERE : NO_GOALS);
    return kit.message(text.build(), options);
  },
});
