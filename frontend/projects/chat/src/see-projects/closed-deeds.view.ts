import { NOTE_ROOM, whole } from '@u7-dev/chat-kit';
import { ClosedDeedsScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { ScreenPresenter, TextBuilder, ViewRows } from 'dmg-ui/chat-ui';
import { deedKeys, deedLines } from '../shared/deed-tree';
import { pathLines } from '../shared/path-lines';

type Data = DataOf<typeof ClosedDeedsScreenDef>;

const NONE = 'Закрытых целей и задач здесь нет.';
const SILENT = 'Закрытые сейчас не открываются, загляни чуть позже.';

const about = (data: Data | undefined) => {
  const { name, kind } = data?.place ?? {};
  const text = pathLines(
    new TextBuilder(),
    name === undefined || kind === undefined ? [] : [{ kind, name }],
  ).bold(ClosedDeedsScreenDef.label);
  const { deeds = [], unread = [] } = data ?? {};
  if (data === undefined || unread.length === 2) {
    return text.paragraph().text(SILENT).build();
  }
  if (deeds.length + unread.length === 0) {
    return text.paragraph().text(NONE).build();
  }
  deedLines(text, { deeds, unread });
  return text.build();
};

/** «Закрытые» в беседе. */
export const ClosedDeedsView = ScreenPresenter.of(ClosedDeedsScreenDef, {
  render: ({ data }, kit) => {
    const { options } = ViewRows.of(kit.options)
      .join('pages', ['first', 'more'])
      .join('up', ['toGoal', 'toProject', 'all']);
    return whole(kit, about(data), deedKeys(options, data?.deeds), NOTE_ROOM);
  },
});
