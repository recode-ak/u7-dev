# Мутации

**Назначение:** отчёт `dmg-core mutate` по этой работе.

Строки дописывает `dmg-core mutate --report` — после последней строки таблицы; «Пробелы» — пропущенные командой файлы, таймауты, неразобранные и пробелы исполнителя, «Ложных» — исполнитель при сдаче фазы. Работа с этим файлом при закрытии подаёт платформе заявку «к сведению» (D-143).

| Дата | Коммит | База | Мутантов | Убито | Выжило | Отсеяно типами | Ложных | Пробелы | Время, с | dmg-core |
|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-26 | 3bf6408 | bac8c19 | 64 | 44 | 11 | 9 |  | пропущено: frontend/projects/logic/src/run-projects/edit-project.scode.ts — нет тестов; пропущено: frontend/reception/logic/src/edit-texts/company-record.scode.ts — нет тестов; пропущено: frontend/reception/logic/src/edit-texts/text-list.scode.ts — нет тестов; пропущено: platform/domain/src/company/company/text-limits.ts — нет тестов; пропущено: platform/ui/src/projects/shared/project-fields.ts — нет тестов | 84.8 | 0.30.3 |
| 2026-12-26 | 3bf6408 | bac8c19 | 38 | 27 | 7 | 3 |  | не разобрано: 1 | 68.0 | 0.30.3 |
