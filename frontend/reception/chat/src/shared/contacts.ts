import type { ContactCard } from '@u7-dev/ui';
import { TextBuilder } from 'dmg-ui/chat-ui';
import { marked } from './marked';

const NOTHING =
  'Связаться сейчас не получается, загляни чуть позже: контакты будут здесь.';

/** Поле ввода — прямо под этими словами, и человек пишет в него. */
const NOT_HERE = 'здесь, в боте, сообщений никто не прочтёт.';

const how = ({ nick, phone }: ContactCard): string => {
  if (nick === undefined) return 'Звони';
  return phone === undefined ? 'Пиши в личку' : 'Пиши в личку или звони';
};

/** Ник ссылкой и телефон; номер нажимаемым делает сам Telegram. */
export const channels = (
  text: TextBuilder,
  { nick, phone }: Pick<ContactCard, 'nick' | 'phone'>,
): TextBuilder => {
  if (nick !== undefined) {
    text.text('Telegram: ').link(`@${nick}`, `https://t.me/${nick}`);
    if (phone !== undefined) text.line();
  }
  if (phone !== undefined) text.text(`Телефон: ${phone}`);
  return text;
};

/** Страница контактов: кому, куда и о чём рассказать. */
export const contacts = (
  title: string,
  card: ContactCard,
  about: { readonly topic: string; readonly tell: string },
) => {
  const text = new TextBuilder().bold(title).paragraph();
  const { name, nick, phone, replyTime } = card;
  if (nick === undefined && phone === undefined) {
    return text.text(NOTHING).build();
  }
  if (name !== undefined) text.text(`${about.topic} ответит ${name}. `);
  text.text(`${how(card)}: ${NOT_HERE}`).paragraph();
  channels(text, card);
  if (replyTime !== undefined) {
    // Слова человека, а не бота: он написал их о себе сам.
    text.paragraph().text(name === undefined ? '«' : `${name}: «`);
    marked(text, replyTime).text('»');
  }
  return text.paragraph().text(about.tell).build();
};
