import { whole } from '@u7-dev/chat-kit';
import { LeaderScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';
import { marked } from '../shared/marked';

const WRITE = 'Напиши своими словами, что тебе нужно.';

const CLOSED = {
  noNick:
    'Написать отсюда пока не получится: у руководителя нет ника в Telegram.',
  later: 'Написать сейчас не получается, попробуй чуть позже.',
} as const;
/** Ник не прочитать, но номер под строкой есть. */
const CALL = 'Ник сейчас не открывается. Позвони или загляни чуть позже.';

/**
 * «Руководитель» в беседе. Ник — ссылка в личную переписку, номер нажимаемым
 * делает сам Telegram.
 */
export const LeaderView = ScreenPresenter.of(LeaderScreenDef, {
  render: ({ data }, kit) => {
    if (data === undefined) return kit.message(LeaderScreenDef.label);
    const { invitation, leader, contact, nick, phone, replyTime } = data;
    const text = new TextBuilder();
    if (invitation !== undefined) marked(text, invitation).paragraph();
    else {
      text.bold(LeaderScreenDef.label);
      if (leader !== undefined) text.text(`: ${leader}`);
      text.paragraph();
      if (nick !== undefined) text.text(WRITE).paragraph();
    }
    if (contact === 'later' && phone !== undefined) text.text(CALL);
    else if (contact !== 'open') text.text(CLOSED[contact]);
    else if (nick !== undefined) {
      text.text('Telegram: ').link(`@${nick}`, `https://t.me/${nick}`);
    }
    if (phone !== undefined) text.line().text(`Телефон: ${phone}`);
    if (replyTime !== undefined && contact === 'open') {
      marked(text.paragraph(), replyTime);
    }
    return whole(kit, text.build());
  },
});
