import type { Timestamp } from 'dmg-core';
import type { DevGoal, DevTask } from './dev-goals.types';
import { DAY, isoDay, type Whose } from './dev-projects';

/** Задачи «Оплаты»: ничья, у исполнителя, у агента и сделанная. */
const paymentTasks = (
  { polisId, leader, member }: Whose,
  now: Timestamp,
): readonly DevTask[] => [
  {
    polisId,
    authorId: leader,
    text: 'Выбрать кассу для чеков',
    personIds: [leader],
  },
  {
    polisId,
    authorId: leader,
    text: 'Подключить оплату картой',
    due: isoDay(now + 7 * DAY),
    assigneeId: member,
  },
  { polisId, authorId: leader, text: 'Сравнить комиссии банков' },
  {
    polisId,
    authorId: leader,
    text: 'Нарисовать кнопку «Оплатить»',
    assigneeId: member,
    done: 'Кнопка на странице заказа.',
  },
];

/** Прямо в «Сайте пекарни»: предложена Нурлану и отменённая. */
export const bakeryTasks = ({
  polisId,
  leader,
  member,
}: Whose): readonly DevTask[] => [
  {
    polisId,
    authorId: leader,
    text: 'Сфотографировать хлеб для сайта',
    personIds: [member],
  },
  {
    polisId,
    authorId: leader,
    text: 'Напечатать листовки с адресом сайта для покупателей в магазине',
    assigneeId: member,
    cancelled: 'Хватит объявления на кассе.',
  },
];

/** «Оплата»: сданная цель внутри и возврат денег — до четвёртой ступени. */
const payment = (whose: Whose, now: Timestamp): DevGoal => {
  const { polisId, leader: authorId, member, leader } = whose;
  return {
    projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f02',
    name: 'Оплата',
    result: 'Заказ оплачивают сразу.',
    check: 'Оплатить заказ картой.',
    due: isoDay(now + 14 * DAY),
    step: 'started',
    tasks: paymentTasks(whose, now),
    goals: [
      {
        projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f21',
        name: 'Договор с банком',
        result: 'Банк принимает оплату.',
        step: 'submitted',
        // В сданной цели — только сделанная: открытая не дала бы её сдать.
        tasks: [
          {
            polisId,
            authorId,
            text: 'Отправить банку документы',
            assigneeId: member,
            done: 'Отправили, банк ответил.',
          },
        ],
      },
      {
        projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f22',
        name: 'Возврат денег',
        result: 'Деньги за отменённый заказ возвращаются.',
        step: 'started',
        tasks: [
          {
            polisId,
            authorId,
            text: 'Договориться с бухгалтером, кто и когда подтверждает возврат',
            assigneeId: leader,
          },
        ],
        goals: [
          {
            projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f23',
            name: 'Письмо покупателю о том, что деньги уже возвращаются',
            result: 'Покупатель знает, когда ждать деньги.',
            step: 'started',
            tasks: [
              {
                polisId,
                authorId,
                text: 'Написать текст письма',
                assigneeId: member,
              },
              {
                polisId,
                authorId,
                text: 'Проверить, что письмо не попадает в спам',
              },
              {
                polisId,
                authorId,
                text: 'Отправлять то же самое ещё и в СМС',
                assigneeId: member,
                cancelled: 'Дорого, письма достаточно.',
              },
            ],
          },
        ],
      },
    ],
  };
};

/** «Каталог»: длинные имена, внутри принятое, остановленное и своя глубина. */
const catalogue = ({
  polisId,
  leader: authorId,
  leader,
  member,
}: Whose): DevGoal => ({
  projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f06',
  name: 'Каталог хлеба и выпечки с фотографиями, составом и ценой',
  result: 'Покупатель выбирает хлеб, не звоня в пекарню.',
  check: 'Найти ржаной хлеб и прочитать его состав.',
  step: 'started',
  tasks: [
    {
      polisId,
      authorId,
      text: 'Собрать у пекарей состав всех булок и отметить, где есть орехи',
      assigneeId: member,
    },
    { polisId, authorId, text: 'Сверить цены с кассой' },
    {
      polisId,
      authorId,
      text: 'Составить список всего, что пекут',
      assigneeId: leader,
      done: 'В списке 24 вида хлеба и выпечки.',
    },
  ],
  goals: [
    {
      projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f61',
      name: 'Фотографии всей выпечки в одном стиле',
      result: 'У каждой булки есть снимок.',
      step: 'started',
      tasks: [
        {
          polisId,
          authorId,
          text: 'Выбрать фон для снимков',
          personIds: [leader, member],
        },
      ],
      goals: [
        {
          projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f62',
          name: 'Съёмка в пекарне',
          result: 'Сняли весь хлеб за одно утро.',
          step: 'started',
          tasks: [
            {
              polisId,
              authorId,
              text: 'Договориться с пекарями об утре, когда весь хлеб ещё на полках',
              assigneeId: member,
            },
            {
              polisId,
              authorId,
              text: 'Взять напрокат лампу',
              assigneeId: leader,
            },
            {
              polisId,
              authorId,
              text: 'Найти фотографа',
              assigneeId: member,
              done: 'Снимет Айгерим.',
            },
          ],
        },
      ],
    },
    {
      projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f63',
      name: 'Разделы каталога',
      result: 'Хлеб, булки и торты лежат отдельно.',
      step: 'accepted',
    },
    {
      projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f64',
      name: 'Калькулятор калорий для каждой булки',
      result: 'Покупатель видит калории.',
      step: 'stopped',
    },
  ],
});

/**
 * Цели «Сайта пекарни»: пять открытых — открытого внутри больше, чем строк на
 * экране, и дерево сворачивается, — и две закрытые.
 */
export const bakeryGoals = (
  whose: Whose,
  now: Timestamp,
): readonly DevGoal[] => [
  {
    projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f01',
    name: 'Форма заказа',
    result: 'Покупатель заказывает хлеб с телефона.',
    check: 'Заказать булку и увидеть заказ у продавца.',
    step: 'accepted',
  },
  payment(whose, now),
  {
    projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f03',
    name: 'Доставка',
    result: 'Курьер видит адрес.',
    check: 'Открыть заказ у курьера.',
    step: 'next',
  },
  {
    projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f04',
    name: 'Чек',
    result: 'Покупателю приходит чек.',
    check: 'Оплатить булку и найти чек в почте.',
    step: 'submitted',
  },
  {
    projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f05',
    name: 'Отзывы',
    result: 'Покупатель оставляет отзыв.',
    check: 'Оставить отзыв о булке.',
    step: 'submitted',
  },
  catalogue(whose),
  {
    projectId: '7d1e5a20-3b64-4f8c-9a17-2c0b6e4d8f07',
    name: 'Приложение для телефона',
    result: 'Хлеб заказывают из приложения.',
    step: 'stopped',
  },
];
