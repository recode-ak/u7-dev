import * as v from 'valibot';

/** С кем говорить и как связаться. Одна форма для заказа и для работы. */
export const ContactCard = v.object({
  name: v.pipe(
    v.optional(v.string()),
    v.description('Кто ответит; нет — имя сейчас не узнать'),
  ),
  nick: v.pipe(
    v.optional(v.string()),
    v.description('Ник в Telegram без @; нет — написать нельзя'),
  ),
  phone: v.pipe(
    v.optional(v.string()),
    v.description('Телефон; нет — не показываем'),
  ),
  replyTime: v.pipe(
    v.optional(v.string()),
    v.description('Как скоро отвечает; нет — не обещаем'),
  ),
});

export type ContactCard = v.InferOutput<typeof ContactCard>;

// С цифры ник не начинается: в примерах — заведомо ничей. Номер — тоже.
const NICK = '0_nurbolat';
const PHONE = '+70000000000';

/** Примеры обоих экранов контактов. */
export const contactExamples = {
  contacts: {
    label: 'Можно написать и позвонить',
    description: 'Ник, телефон и срок ответа.',
    params: {},
    data: {
      name: 'Нурболат',
      nick: NICK,
      phone: PHONE,
      replyTime: 'Обычно отвечаю в тот же день.',
    },
  },
  onlyNick: {
    label: 'Телефона нет',
    description: 'Остаётся личка.',
    params: {},
    data: { name: 'Нурболат', nick: NICK },
  },
  onlyPhone: {
    label: 'Ника нет',
    description: 'Ника нет или сервис молчит: остаётся телефон.',
    params: {},
    data: { phone: PHONE },
  },
  noContacts: {
    label: 'Ни ника, ни телефона',
    description: 'Просим заглянуть позже.',
    params: {},
    data: {},
  },
} as const;
