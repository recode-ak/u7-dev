import { LeaderScreenDef } from '@u7-dev/ui';
import { ScreenPresenter, TextBuilder } from 'dmg-ui/chat-ui';

/** Личное приглашение Нурболата: чужим именем его не показываем. */
const INVITATION = [
  'Здравствуй! Я Нурболат, руководитель u7-dev.',
  'Раньше у меня был бизнес. В 2018 году я продал его и перешёл в IT, делал стартапы. Сейчас занимаюсь u7-dev. В Уральске есть свои специалисты, и задачи местных компаний можно решать здесь.',
  'u7-dev сводит бизнес и специалистов: мы вместе делаем настоящие коммерческие проекты.',
  'Есть задача — расскажи о ней своими словами. Начнём с небольшой части. Понравится, что получилось, — продолжим вместе. А понадобятся свои специалисты — сможешь позвать их к себе.',
  'Ищешь работу — напиши, что умеешь и чего хочешь. Начать можно и без опыта.',
];

/** Срок обещает автор приглашения, поэтому только под ним. */
const SOON = 'Обычно отвечаю в тот же день.';
const WRITE = 'Напиши своими словами, что нужно.';

const CLOSED = {
  noNick: 'Написать отсюда пока нельзя: у руководителя нет ника в Telegram.',
  later: 'Написать сейчас не получается, попробуй позже.',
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
