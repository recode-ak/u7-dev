import type { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import type { OutputOf } from 'dmg-core';

/** Ответы на «Кто проверил?» при приёмке проекта на заказ. */
export const WHO_CHECKED = [
  { value: 'own', label: 'Проверили сами' },
  { value: 'customer', label: 'Проверил заказчик' },
];

/** Назван принимающий — решение его, и open-polis слов заказчика не примет. */
export const asksWhoChecked = ({
  customer,
  acceptor,
}: OutputOf<typeof GetProjectUcDef>): boolean =>
  customer !== undefined && acceptor === undefined;
