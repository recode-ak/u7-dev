import { LeaderScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

/** Личное приглашение Нурболата: чужим именем его не показываем. */
const INVITATION = [
  'Здравствуй! Я Нурболат, руководитель u7-dev.',
  'Раньше у меня был свой бизнес. В 2018 году я продал его и перешёл в IT, чтобы больше влиять на наш город, делал стартапы.',
  'Сейчас открыл и развиваю u7-dev. Уверен, в нашем городе есть и могут быть отличные IT-специалисты. Наша компания хочет объединять и воспитывать таких, чтобы они помогали развитию местного (в первую очередь) бизнеса.',
  'u7-dev сводит бизнес и специалистов: мы вместе делаем коммерческие проекты, и для нас это не столько способ заработать, сколько возможность внести свой вклад в развитие города.',
  'Есть задача — нажми «Хочу заказать» или напиши в личку, перейдя по ссылке ниже.',
  'Если ты ищешь работу — напиши, что умеешь и чего хочешь. Начать можно и без опыта, но нужно показать, что умеешь делать и чем можешь быть полезен.',
];

/** Срок обещает автор приглашения, поэтому только под ним. */
const SOON = 'Обычно отвечаю в тот же день.';
const WRITE = 'Напиши своими словами, что тебе нужно.';

const CLOSED = {
  noNick:
    'Написать отсюда пока не получится: у руководителя нет ника в Telegram.',
  later: 'Написать сейчас не получается, попробуй чуть позже.',
} as const;

/**
 * «Руководитель» в беседе. Ник — ссылка в личную переписку, номер нажимаемым
 * делает сам Telegram.
 */
export const LeaderView = ScreenPresenter.of(LeaderScreenDef, {
  render: ({ data }, kit) => {
    if (data === undefined) return kit.message(LeaderScreenDef.label);
    const { invitation, leader, contact, nick, phone } = data;
    const text = new TextBuilder();
    if (invitation) {
      for (const paragraph of INVITATION) text.text(paragraph).paragraph();
    } else {
      text.bold(LeaderScreenDef.label);
      if (leader !== undefined) text.text(`: ${leader}`);
      text.paragraph();
      if (nick !== undefined) text.text(WRITE).paragraph();
    }
    if (contact !== 'open') text.text(CLOSED[contact]);
    else if (nick !== undefined) {
      text.text('Telegram: ').link(`@${nick}`, `https://t.me/${nick}`);
    }
    if (phone !== undefined) text.line().text(`Телефон: ${phone}`);
    if (invitation && contact === 'open') text.paragraph().text(SOON);
    return kit.message(text.build());
  },
});
