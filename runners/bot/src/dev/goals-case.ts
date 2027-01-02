import type { ChatCase } from 'dmg-ui/tg-bot/testing';

/** Кейс «Целей»: Сауле смотрит, Нурлан ведёт проект, он и принимает. */
export const goalsCase: ChatCase = {
  title: 'Цели',
  version: 5,
  steps: [
    {
      who: 'saule',
      path: ['/start', 'Дела', '2', '1'],
      expect: ['🎯 Чек', 'Сдана, ждёт приёмки', 'Как проверить'],
      expectBtn: ['История', 'К проекту', 'Все дела', 'Назад'],
      absentBtn: ['Принять', 'Вернуть'],
    },
    { who: 'saule', press: 'К проекту', expect: 'Ведёт Нурлан' },
    {
      who: 'saule',
      press: 'Закрытые · 10',
      expect: '1. 🎯 Форма заказа · принята',
    },
    {
      who: 'saule',
      press: '1',
      expect: ['🎯 Форма заказа', 'Принята', 'Слова приёмки'],
      expectBtn: ['К проекту', 'Все дела'],
    },
    { who: 'saule', press: 'К проекту', expect: 'Ведёт Нурлан' },
    { who: 'saule', press: 'Ещё о проекте', expectBtn: 'Все цели' },
    {
      who: 'saule',
      press: 'Все цели',
      expect: 'Сайт пекарни. Все цели',
      expectBtn: ['4. Чек — ждёт приёмки', '1. Форма заказа — принята'],
    },
    {
      who: 'saule',
      press: '1. Форма заказа — принята',
      expect: ['🎯 Форма заказа', 'Принята', 'Слова приёмки'],
    },
    { who: 'saule', press: 'Назад', expect: 'Все цели' },
    {
      who: 'saule',
      press: 'Опции',
      expect: ['Порядок: по приоритету', 'Закрытые цели: видны.'],
    },
    {
      who: 'saule',
      press: 'Скрыть закрытые',
      expect: 'Все цели',
      expectBtn: '2. Оплата — в работе',
      absentBtn: '1. Форма заказа — принята',
    },
    { who: 'saule', press: 'Опции', expect: 'Закрытые цели: скрыты.' },
    {
      who: 'saule',
      press: 'По плану',
      expect: 'Все цели',
      absentBtn: '1. Форма заказа — принята',
    },
    { who: 'saule', press: 'К проекту', expect: 'Ведёт Нурлан' },
    {
      who: 'nurlan',
      path: ['/start', 'Дела', '2', '1'],
      expect: '🎯 Чек',
      expectBtn: ['Принять', 'Вернуть'],
    },
    { who: 'nurlan', press: 'Вернуть', expect: 'Чего не хватает?' },
    {
      who: 'nurlan',
      say: 'Чек приходит пустым.',
      expect: ['Готово, цель «Чек» снова в работе.', '🎯 Отзывы'],
    },
    {
      who: 'nurlan',
      press: 'Принять',
      expect: 'Кто проверил?',
      expectBtn: ['Проверили сами', 'Проверил заказчик'],
    },
    {
      who: 'nurlan',
      press: 'Проверил заказчик',
      expect: 'Проверено, всё работает.',
    },
    { who: 'nurlan', say: 'Отзыв виден на сайте.', expect: 'Итог' },
    {
      who: 'nurlan',
      press: 'Отправить',
      expect: ['Принять цель?', 'Отменить приёмку нельзя'],
    },
    {
      who: 'nurlan',
      press: 'Да',
      expect: [
        'Готово, цель «Отзывы» принята.',
        'Отзыв виден на сайте.',
        'Приняли со слов: Пекарня',
      ],
      absentBtn: ['Принять', 'Вернуть'],
    },
    { who: 'nurlan', press: 'К проекту', expect: 'Ведёт Нурлан' },
    { who: 'nurlan', press: 'Ещё о проекте', expectBtn: 'Все цели' },
    { who: 'nurlan', press: 'Все цели', expect: 'Все цели' },
    {
      who: 'nurlan',
      press: '4. Чек — в работе',
      expect: ['Что доделать', 'Чек приходит пустым.'],
    },
    { who: 'nurlan', press: 'К проекту', expect: 'Ведёт Нурлан' },
    {
      who: 'nurlan',
      press: '1',
      expect: ['🎯 Оплата', '1. 🎯 Договор с банком · ждёт твоей приёмки'],
    },
    {
      who: 'nurlan',
      press: '1',
      expect: ['🎯 Оплата ›', '🎯 Договор с банком'],
      expectBtn: ['Принять', 'Вернуть', 'К цели'],
    },
    {
      who: 'nurlan',
      press: 'К цели',
      expect: 'Заказ оплачивают сразу.',
      absentBtn: ['Принять', 'К цели'],
    },
  ],
};
