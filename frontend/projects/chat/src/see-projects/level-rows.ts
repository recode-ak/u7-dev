import { type ViewOption, ViewRows } from 'dmg-ui/chat-ui';

const DOWN: readonly string[] = ['projects', 'goals', 'current'];
const UP: readonly string[] = ['company', 'department', 'project', 'upper'];

/**
 * Ряды кнопок итога: листание, вниз и вверх, «По неделям» или «По дням» —
 * `beside`. В ряду не больше двух, а рядов вместе с «Назад» — не больше четырёх:
 * «Когда собирают» есть только у компании, а ей вверх идти некуда.
 */
export const levelRows = (
  options: readonly ViewOption[],
  beside: 'days' | 'weeks',
): readonly ViewOption[] => {
  const there = (names: readonly string[]) =>
    options.filter(
      (option) => option.kind === 'action' && names.includes(option.name),
    ).length;
  const rows = ViewRows.of(options).join('turn', ['earlier', 'later']);
  if (there(DOWN) > 1) {
    return rows.join('down', DOWN).join('up', [...UP, beside, 'times']).options;
  }
  const levels = [...DOWN, ...UP];
  return rows.join('level', there(levels) > 1 ? levels : [...levels, beside])
    .options;
};
