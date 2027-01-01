import { fact } from '@u7-dev/chat-kit';
import { DaySummariesScreenDef, ReportPartsScreenDef, SPANS } from '@u7-dev/ui';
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
const NONE = 'Внутри этого итога открывать нечего.';

/** «Итоги внутри» в беседе: строки — кнопками, в тексте только куда пришли. */
export const ReportPartsView = ScreenPresenter.of(ReportPartsScreenDef, {
  render: ({ data }, kit) => {
    const { label } = ReportPartsScreenDef;
    if (data === undefined) return kit.message(label);
    const { name, week, day, kind, parts, more } = data;
    const span = SPANS[week ? 'week' : 'day'];
    const comeIn = `Открой строку — увидишь её итог ${span.same}.`;
    const words = kind && KINDS[kind];
    const title = words?.title ?? label;
    const text = new TextBuilder()
      .bold(name === undefined ? title : `${name}. ${title}`)
      .line();
    fact(text, span.title, day);
    text
      .paragraph()
      .text(parts === undefined ? SILENT : words === undefined ? NONE : comeIn);
    if (words !== undefined && more !== undefined) {
      fact(text.paragraph(), words.more, more);
    }
    return kit.message(text.build());
  },
});
