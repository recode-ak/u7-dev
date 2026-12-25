import type { ChatCase } from 'dmg-ui/tg-bot/testing';

/** Кейс «Стадий»: Сауле смотрит, Нурболат, координатор, принимает и возвращает. */
export const stagesCase: ChatCase = {
  title: 'Стадии',
  version: 1,
  steps: [
    {
      who: 'saule',
      path: ['/start', 'Проекты', 'Стадии'],
      expect: ['4. Чек', 'Сделана, ждёт приёмки', 'Как проверить'],
      expectBtn: ['След. »', 'Все стадии', 'Опции', 'Назад'],
      absentBtn: ['Принять', 'Вернуть', '« Пред.'],
    },
    {
      who: 'saule',
      press: 'Все стадии',
      expect: 'Сайт пекарни. Все стадии',
      expectBtn: ['4. Чек — ждёт приёмки', '1. Форма заказа — принята'],
    },
    {
      who: 'saule',
      press: '1. Форма заказа — принята',
      expect: ['1. Форма заказа', 'Принята', 'Слова приёмки'],
    },
    {
      who: 'saule',
      press: 'Опции',
      expect: ['Порядок: по приоритету', 'Принятые стадии: скрыты.'],
    },
    {
      who: 'saule',
      press: 'По плану',
      expect: '2. Оплата',
      expectBtn: 'След. »',
      absentBtn: '« Пред.',
    },
    { who: 'saule', press: 'Опции', expect: 'Порядок: по плану.' },
    {
      who: 'saule',
      press: 'Показать принятые',
      expect: '2. Оплата',
      expectBtn: '« Пред.',
    },
    { who: 'saule', press: '« Пред.', expect: '1. Форма заказа' },
    { who: 'saule', press: 'Назад', expect: 'Ведёт: Нурлан' },
    {
      who: 'nurbolat',
      path: ['/start', 'Проекты', 'Стадии'],
      expect: '4. Чек',
      expectBtn: ['Принять', 'Вернуть'],
    },
    { who: 'nurbolat', press: 'Вернуть', expect: 'Чего не хватает?' },
    {
      who: 'nurbolat',
      say: 'Чек приходит пустым.',
      expect: ['Готово, стадия «Чек» снова в работе.', '5. Отзывы'],
    },
    {
      who: 'nurbolat',
      press: 'Принять',
      expect: 'Кто проверил?',
      expectBtn: ['Проверили сами', 'Проверил заказчик'],
    },
    {
      who: 'nurbolat',
      press: 'Проверил заказчик',
      expect: 'Проверено, всё работает.',
    },
    { who: 'nurbolat', say: 'Отзыв виден на сайте.', expect: 'Итог' },
    {
      who: 'nurbolat',
      press: 'Отправить',
      expect: ['Принять стадию?', 'Отменить приёмку нельзя'],
    },
    {
      who: 'nurbolat',
      press: 'Да',
      expect: [
        'Готово, стадия «Отзывы» принята.',
        'Отзыв виден на сайте.',
        'Приняли со слов: Пекарня',
      ],
      absentBtn: ['Принять', 'Вернуть'],
    },
    { who: 'nurbolat', press: 'Все стадии', expect: 'Все стадии' },
    {
      who: 'nurbolat',
      press: '4. Чек — в работе',
      expect: ['Что доделать', 'Чек приходит пустым.'],
    },
  ],
};
