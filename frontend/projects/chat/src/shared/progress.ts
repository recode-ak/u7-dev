type Stages = {
  readonly state: 'open' | 'completed' | 'stopped';
  readonly accepted: number;
  readonly submitted: number;
  readonly total: number;
};

/**
 * Сделанное, но не принятое названо: иначе «0 из 6» читается как простой.
 * У закрытого проекта приёмки уже не ждут.
 */
export const progress = ({
  state,
  accepted,
  submitted,
  total,
}: Stages): string => {
  const waiting =
    state === 'open' && submitted > 0 ? `, ждут приёмки: ${submitted}` : '';
  return `Принято стадий: ${accepted} из ${total}${waiting}`;
};
