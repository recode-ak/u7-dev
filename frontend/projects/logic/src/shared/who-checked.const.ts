import type { NestedGoal } from './goal.types';

/** Ответы на «Кто проверил?» при приёмке проекта на заказ. */
export const WHO_CHECKED = [
  { value: 'own', label: 'Проверили сами' },
  { value: 'customer', label: 'Проверил заказчик' },
];

/** Назван принимающий — решение его, и open-polis слов заказчика не примет. */
export const asksWhoChecked = ({
  customer,
  acceptor,
}: Pick<NestedGoal, 'customer' | 'acceptor'>): boolean =>
  customer !== undefined && acceptor === undefined;
