import type { ProjectListScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import type { TextBuilder } from 'dmg-ui/chat-ui';
import { pointLine } from './deed-line';

type Waiting = NonNullable<DataOf<typeof ProjectListScreenDef>['waiting']>;
/** Слов нет — их сказал заголовок группы. */
type Deed = Omit<Waiting['first'][number], 'words'> & {
  readonly words?: string | undefined;
};

const DEEPER = '   ';
export const PLACES_UNREAD = 'Где стоят эти дела, сейчас не открывается.';

/** Кого ждёт дело, ниже — где оно стоит: целиком, чтобы два «Договора» не спутать. */
export const waitingLines = (text: TextBuilder, deed: Deed) => {
  text.line().text(pointLine(deed, deed.kind === 'goal'));
  if (deed.place !== undefined) {
    text.line().text(`${DEEPER}${deed.place.join(' › ')}`);
  }
};
