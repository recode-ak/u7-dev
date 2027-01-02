import type { ProjectListScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import type { TextBuilder } from 'dmg-ui/chat-ui';
import { cut } from './cut';
import { PROJECT_SIGN } from './path-lines';

type Project = DataOf<typeof ProjectListScreenDef>['projects'][number];

/** Длиннее — на своей карточке: там имя целиком. */
const NAME = 120;
const DEEPER = '   ';

/** Под тем же номером, что на кнопке; ниже — чего ждут цели. */
export const projectLines = (
  text: TextBuilder,
  { number, name, words }: Project,
) => {
  text.line().text(`${number}. ${PROJECT_SIGN} ${cut(name, NAME)}`);
  if (words !== undefined) text.line().text(`${DEEPER}${words}`);
};
