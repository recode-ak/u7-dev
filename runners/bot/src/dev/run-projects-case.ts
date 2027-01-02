import type { ChatCase } from 'dmg-ui/tg-bot/testing';

/**
 * Нурболат, координатор, заводит проект, правит его и смотрит историю; Нурлан
 * правит тот, который ведёт сам; Сауле только смотрит.
 */
export const runProjectsCase: ChatCase = {
  title: 'Завести и изменить проект',
  version: 6,
  steps: [
    {
      who: 'nurbolat',
      path: ['/start', 'Проекты'],
      expect: 'Сайт пекарни',
      expectBtn: ['Ещё о проекте', 'Все дела'],
      absentBtn: 'Завести проект',
    },
    {
      who: 'nurbolat',
      press: 'Все дела',
      expect: 'Вот чем мы заняты.',
      expectBtn: 'Завести проект',
      absentBtn: 'Хочу заказать',
    },
    {
      who: 'nurbolat',
      press: 'Завести проект',
      expect: ['Как назовём?', 'Проект увидят все'],
    },
    { who: 'nurbolat', say: 'Запись к врачу', expect: 'Шаг 2/4: Результат' },
    {
      who: 'nurbolat',
      say: 'К врачу записываются с телефона, без звонка.',
      expect: ['Шаг 3/4: Заказчик', 'частная клиника'],
      expectBtn: 'Делаем для себя',
    },
    { who: 'nurbolat', say: 'Частная клиника', expect: 'Шаг 4/4: Срок' },
    {
      who: 'nurbolat',
      say: '01.06.2027',
      expect: ['Итог', 'Заказчик: Частная клиника', 'Срок: 01.06.2027'],
      expectBtn: 'Отправить',
    },
    {
      who: 'nurbolat',
      press: 'Отправить',
      expect: ['Готово, проект уже видят все.', 'Ведёт: Нурболат'],
    },
    {
      who: 'nurbolat',
      press: 'Ещё о проекте',
      expectBtn: ['История', 'Изменить'],
    },
    {
      who: 'nurbolat',
      press: 'Изменить',
      expect: ['Что меняем?', 'Прежнее останется в истории.'],
      expectBtn: ['Имя', 'Результат', 'Заказчик', 'Срок'],
    },
    {
      who: 'nurbolat',
      press: 'Срок',
      expect: ['Шаг 1/2: Срок', 'Сейчас: 01.06.2027'],
    },
    { who: 'nurbolat', say: '01.07.2027', expect: 'Почему меняем срок?' },
    {
      who: 'nurbolat',
      say: 'Клиника позже даст расписание врачей.',
      expect: 'Срок: 01.07.2027',
    },
    {
      who: 'nurbolat',
      press: 'Отправить',
      expect: ['Готово, изменил.', 'Срок меняли, раз: 1'],
    },
    { who: 'nurbolat', press: 'Ещё о проекте', expect: 'Ещё о проекте' },
    { who: 'nurbolat', press: 'Изменить', expect: 'Что меняем?' },
    {
      who: 'nurbolat',
      press: 'Заказчик',
      expect: ['Сейчас: Частная клиника', 'Имя увидят все'],
    },
    { who: 'nurbolat', press: 'Очистить', expectBtn: 'Делаем для себя' },
    { who: 'nurbolat', press: 'Делаем для себя', expect: 'Почему меняем?' },
    {
      who: 'nurbolat',
      say: 'Клиника отказалась, доделываем для себя.',
      expect: 'Итог',
    },
    {
      who: 'nurbolat',
      press: 'Отправить',
      expect: ['Готово, изменил.', 'Заказчик: u7-dev'],
    },
    { who: 'nurbolat', press: 'Ещё о проекте', expect: 'Ещё о проекте' },
    { who: 'nurbolat', press: 'Изменить', expect: 'Что меняем?' },
    { who: 'nurbolat', press: 'Имя', expect: 'Сейчас: Запись к врачу' },
    {
      who: 'nurbolat',
      say: 'Запись в клинику',
      expect: 'Можно и без неё',
      expectBtn: 'Без причины',
    },
    { who: 'nurbolat', press: 'Без причины', expect: 'Итог' },
    {
      who: 'nurbolat',
      press: 'Отправить',
      expect: ['Готово, изменил.', 'Запись в клинику'],
    },
    { who: 'nurbolat', press: 'Ещё о проекте', expect: 'Ещё о проекте' },
    {
      who: 'nurbolat',
      press: 'История',
      expect: [
        'Запись в клинику. История изменений',
        'Было: Частная клиника',
        'Причина: Клиника позже даст расписание врачей.',
        'Проект заведён',
      ],
    },
    {
      who: 'nurlan',
      path: ['/start', 'Проекты'],
      expect: ['Сайт пекарни', 'Ведёт: Нурлан'],
      absentBtn: 'Завести проект',
    },
    {
      who: 'nurlan',
      press: 'Все дела',
      expect: 'Вот чем мы заняты.',
      expectBtn: 'Сайт пекарни',
      absentBtn: ['Завести проект', 'Хочу заказать'],
    },
    { who: 'nurlan', press: 'Сайт пекарни', expect: 'Ведёт: Нурлан' },
    { who: 'nurlan', press: 'Ещё о проекте', expect: 'Ещё о проекте' },
    { who: 'nurlan', press: 'Изменить', expect: 'Что меняем?' },
    { who: 'nurlan', press: 'Срок', expect: 'Шаг 1/2: Срок' },
    { who: 'nurlan', say: '15.06.2027', expect: 'Почему меняем срок?' },
    { who: 'nurlan', say: 'Пекарня просила к лету.', expect: 'Итог' },
    {
      who: 'nurlan',
      press: 'Отправить',
      expect: ['Готово, изменил.', 'Срок: 15 июня 2027'],
    },
    {
      who: 'nurlan',
      path: ['/start', 'Проекты', 'Все дела', 'Бот компании'],
      expect: 'Ведёт: Нурболат',
    },
    {
      who: 'nurlan',
      press: 'Ещё о проекте',
      expectBtn: 'История',
      absentBtn: 'Изменить',
    },
    {
      who: 'saule',
      path: ['/start', 'Проекты', 'Все дела', 'Запись в клинику'],
      expect: 'Ведёт: Нурболат',
    },
    {
      who: 'saule',
      press: 'Ещё о проекте',
      expectBtn: 'История',
      absentBtn: 'Изменить',
    },
  ],
};
