import type { ContactPage } from '@u7-dev/ui';
import { TextBuilder } from 'dmg-ui/chat-ui';
import { marked } from './marked';

const NOTHING = 'Контакты сейчас не открываются, загляни чуть позже.';

/** Текст страницы и, пока контактов в нём нет, ник руководителя ссылкой. */
export const contacts = (
  text: TextBuilder,
  { text: written, contact, leader, nick }: ContactPage,
): TextBuilder => {
  if (written !== undefined) marked(text, written);
  if (contact === 'inText') return text;
  if (written !== undefined) text.paragraph();
  if (nick === undefined) return text.text(NOTHING);
  return text
    .text(leader === undefined ? 'Telegram: ' : `${leader}, Telegram: `)
    .link(`@${nick}`, `https://t.me/${nick}`);
};

/** Страница контактов с заголовком. */
export const titled = (title: string, page: ContactPage | undefined) => {
  const text = new TextBuilder().bold(title);
  return page === undefined
    ? text.build()
    : contacts(text.paragraph(), page).build();
};
