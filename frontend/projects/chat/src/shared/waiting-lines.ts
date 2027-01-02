import type { ProjectListScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import type { TextBuilder } from 'dmg-ui/chat-ui';
import { briefLine } from './deed-line';
import { GOAL_SIGN } from './path-lines';

type Waiting = NonNullable<DataOf<typeof ProjectListScreenDef>['waiting']>;
type Deed = Waiting['first'][number];

const DEEPER = '   ';
export const PLACES_UNREAD = 'Где стоят эти дела, сейчас не открывается.';

/**
 * Кого ждёт дело, ниже — где оно стоит: целиком, чтобы два «Договора» не
 * спутать. `mark` — номер или точка.
 */
export const waitingLines = (text: TextBuilder, mark: string, deed: Deed) => {
  const sign = deed.kind === 'goal' ? `${GOAL_SIGN} ` : '';
  text.line().text(`${mark} ${sign}${briefLine(deed)}`);
  if (deed.place !== undefined) {
    text.line().text(`${DEEPER}${deed.place.join(' › ')}`);
  }
};
