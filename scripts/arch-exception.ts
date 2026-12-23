/** Запись долга, по которой исключение живёт и снимается. */
const DEBT = 'C-DEBT-1';

/** Допущенные нарушения — полным текстом; других не добавлять. */
const ALLOWED = ['renameUser', 'setTimeZone'].map(
  (uc) =>
    `UI-11: UC u7-dev/user/${uc} предназначен человеку (visible), но ни один экран его не вызывает`,
);

/**
 * Отчёт `arch:check` с исключением: каждая допущенная строка встречается ровно
 * один раз и печатается предупреждением. Лишняя строка — нарушение; допущенной
 * нет — тоже: исключение пережило причину.
 */
export const reportWithException = (
  found: readonly string[],
): { readonly failed: boolean; readonly lines: readonly string[] } => {
  const violations = [...found];
  const warnings: string[] = [];
  const outdated: string[] = [];
  for (const allowed of ALLOWED) {
    const at = violations.indexOf(allowed);
    if (at === -1) {
      outdated.push(`сними исключение, ${DEBT}: нет строки «${allowed}»`);
      continue;
    }
    violations.splice(at, 1);
    warnings.push(`предупреждение (${DEBT}): ${allowed}`);
  }
  const failures = [...violations, ...outdated];
  const total =
    failures.length === 0
      ? 'arch:check: нарушений нет'
      : `arch:check: нарушений — ${failures.length}`;
  return {
    failed: failures.length > 0,
    lines: [...warnings, ...failures, total],
  };
};
