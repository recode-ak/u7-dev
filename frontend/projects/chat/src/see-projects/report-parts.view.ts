import { fact } from '@u7-dev/chat-kit';
import { DaySummariesScreenDef, ReportPartsScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

const { projects, goals } = DaySummariesScreenDef.actions;
const KINDS = {
  projects: {
    title: projects.label,
    more: 'Ещё проектов',
  },
  goals: {
    title: goals.label,
    more: 'И ещё целей',
  },
} as const;
const SILENT = 'Итоги сейчас не открываются, загляни чуть позже.';
const COME_IN = 'Открой строку — увидишь её итог за этот день.';
const NONE = 'Внутри этого итога открывать нечего.';

/** «Итоги внутри» в беседе: строки — кнопками, в тексте только куда пришли. */
export const ReportPartsView = ScreenPresenter.of(ReportPartsScreenDef, {
  render: ({ data }, kit) => {
    const { label } = ReportPartsScreenDef;
    if (data === undefined) return kit.message(label);
    const { name, day, kind, parts, more } = data;
    const words = kind && KINDS[kind];
    const title = words?.title ?? label;
    const text = new TextBuilder()
      .bold(name === undefined ? title : `${name}. ${title}`)
      .line();
    fact(text, 'Итог дня', day);
    text
      .paragraph()
      .text(
        parts === undefined ? SILENT : words === undefined ? NONE : COME_IN,
      );
    if (words !== undefined && more !== undefined) {
      fact(text.paragraph(), words.more, more);
    }
    return kit.message(text.build());
  },
});
