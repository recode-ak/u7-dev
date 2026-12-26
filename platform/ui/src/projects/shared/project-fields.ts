import { StartProjectUcDef } from '@u7-dev/domain/company/contract';
import { F } from 'dmg-core';
import { fieldShow, fieldSkip } from 'dmg-ui';

const { name, result, customer, due } = StartProjectUcDef.input.entries;

/**
 * Поля проекта в мастере: заводят и меняют его с одними подсказками. Схема —
 * от заведения: у правки поле могут не назвать, а здесь его и спрашивают.
 */
export const PROJECT_FIELDS = {
  name: {
    name: 'name',
    schema: name,
    meaning: {
      label: 'Имя',
      hint: 'Коротко, как будем звать проект между собой. Проект увидят все, кто откроет бота.',
    },
  },
  result: {
    name: 'result',
    schema: result,
    meaning: {
      label: 'Результат',
      hint: 'Что получится, когда всё будет готово? Например: заказы приходят с сайта, а не по телефону.',
    },
  },
  customer: {
    name: 'customer',
    schema: customer,
    meaning: {
      label: 'Заказчик',
      hint: 'Для кого делаем? Имя увидят все, и оно останется в истории. Заказчик не хочет, чтобы его называли, или сомневаешься — напиши без имени: «частная клиника».',
    },
    show: [fieldSkip('Делаем для себя')],
  },
  due: {
    name: 'due',
    schema: due,
    meaning: {
      label: 'Срок',
      hint: 'К какому дню обещаем?',
      example: '01.06.2027',
    },
    show: [fieldSkip('Без срока'), fieldShow({ example: true })],
  },
} as const;

/** День, когда срока сейчас нет: убирать нечего, поэтому и пропуска нет. */
export const DUE_DAY = {
  ...PROJECT_FIELDS.due,
  schema: F.day('Срок'),
  show: [fieldShow({ example: true })],
} as const;
