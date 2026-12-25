import {
  STARTING_INVITATION,
  STARTING_TEXTS,
} from '@u7-dev/domain/company/contract';
import * as v from 'valibot';

/**
 * Страница с контактами: «Обсудить заказ», «Обсудить работу», «Руководитель».
 * Контакты человек пишет прямо в тексте; пока своего текста нет, ник
 * руководителя бот ставит сам.
 */
export const ContactPage = v.object({
  text: v.pipe(
    v.optional(v.string()),
    v.description('Текст страницы; нет — руководитель о себе не написал'),
  ),
  contact: v.pipe(
    v.picklist(['inText', 'nick', 'none']),
    v.description(
      'Где контакты: inText — в самом тексте, nick — ник руководителя под ним, none — ника нет или сейчас не узнать',
    ),
  ),
  leader: v.pipe(
    v.optional(v.string()),
    v.description('Имя руководителя; нет — не нужно или неизвестно'),
  ),
  nick: v.pipe(
    v.optional(v.string()),
    v.description('Ник в Telegram без @; есть только при contact: nick'),
  ),
});

export type ContactPage = v.InferOutput<typeof ContactPage>;

// С цифры ник не начинается: в примерах — заведомо ничей. Номер — тоже.
const NICK = '0_nurbolat';

const examples = (starting: string) =>
  ({
    starting: {
      label: 'Начальный текст',
      description: 'Ник руководителя под текстом ставит бот.',
      params: {},
      data: {
        text: starting,
        contact: 'nick',
        leader: 'Нурболат',
        nick: NICK,
      },
    },
    written: {
      label: 'Текст написал человек',
      description: 'Контакты внутри текста, бот ничего не добавляет.',
      params: {},
      data: {
        text: 'Ответит *Нурлан*.\n\nTelegram: @0_nurlan\nТелефон: +70000000000',
        contact: 'inText',
      },
    },
    noContacts: {
      label: 'Ника нет',
      description: 'Ника нет или сервис молчит: просим заглянуть позже.',
      params: {},
      data: { text: starting, contact: 'none' },
    },
  }) as const;

/** Примеры страниц контактов. */
export const orderContactExamples = examples(STARTING_TEXTS.orderContact);
export const workContactExamples = examples(STARTING_TEXTS.workContact);
export const leaderExamples = {
  ...examples(STARTING_INVITATION),
  another: {
    label: 'Новый руководитель о себе не написал',
    description: 'Приглашения нет, есть имя и ник.',
    params: {},
    data: { contact: 'nick', leader: 'Алия', nick: '0_aliya' },
  },
  anotherUnnamed: {
    label: 'Не написал, и имени нет',
    description: 'Имени open-polis не знает, написать можно.',
    params: {},
    data: { contact: 'nick', nick: '0_aliya' },
  },
  anotherNoContacts: {
    label: 'Не написал, и ника нет',
    description: 'Есть только имя.',
    params: {},
    data: { contact: 'none', leader: 'Алия' },
  },
} as const;
