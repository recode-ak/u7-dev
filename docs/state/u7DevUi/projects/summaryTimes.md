<!-- dmg-core docs gen — не править -->

# Когда собирают итоги

Вид: Экран (`screen`) · id: `u7DevUi/projects/summaryTimes`

Во сколько собирают итог дня, в какой день и час — итог недели; организатор меняет их здесь.

Код: `platform/ui/src/projects/see-projects/summary-times.screen.ts`, `frontend/projects/logic/src/see-projects/summary-times.scode.ts`, `frontend/projects/chat/src/see-projects/summary-times.view.ts`

## Связи

- → Перехватывает ошибку: `dmg-core/SERVICE_UNAVAILABLE`, [Час уже такой](../../u7-dev/reports/errors.md#companyDay/COMPANY_DAY_TIME_SAME) (внешний модуль), [День и час уже такие](../../u7-dev/reports/errors.md#companyWeek/COMPANY_WEEK_TIME_SAME) (внешний модуль)
- → Читает UC: [Полис](../../u7-dev/polis/getPolis.md) (внешний модуль), [Час итога дня](../../u7-dev/reports/getSummaryTime.md) (внешний модуль), [Расписание недели](../../u7-dev/reports/getWeekTime.md) (внешний модуль)
- ← Включает: [Ведение проектов](runProjects.md), [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [Когда собирают](daySummaries.md#times), [Когда собирают итоги](projectOptions.md#times), [Час итога дня](summaryTimes.md#changeDay), [День и час недели](summaryTimes.md#changeWeek), [Когда собирают](weekReports.md#times)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 2 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="changeDay"></a>Час итога дня `u7DevUi/projects/summaryTimes/changeDay` | Новый час, пояс прежний. | input: { hour: string } | → Вызывает UC: [Назвать час итога дня](../../u7-dev/reports/setSummaryTime.md) (внешний модуль)<br>→ Ведёт на экран: [Когда собирают итоги](summaryTimes.md) |
| <a id="changeWeek"></a>День и час недели `u7DevUi/projects/summaryTimes/changeWeek` | Новые день недели и час одной строкой. | input: { time: string } | → Вызывает UC: [Назвать расписание недели](../../u7-dev/reports/setWeekTime.md) (внешний модуль)<br>→ Ведёт на экран: [Когда собирают итоги](summaryTimes.md) |

## Свойства

- `examples`: organizer, member, gathering, unknownRight, silent

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `name` | string | нет | Имя компании; нет — сейчас не прочитать |
| `day` | object (поля — в Def, отпечаток 39fd) | нет | Итог дня; нет — сейчас не прочитать |
| `week` | object (поля — в Def, отпечаток debf) | нет | Итог недели; нет — сейчас не прочитать |
| `canEdit` | boolean | нет | Организатор ли это; нет — не узнали |

### `notes`

```json
[{"name":"changed","label":"Готово. Ниже — когда соберут следующий.","description":"Новое расписание записано."},{"name":"same","label":"Так уже и стоит.","description":"Названо то, что действует сейчас."},{"name":"changeUnknown","label":"Не знаю, записалось ли. Если ниже прежнее время, подожди полминуты и открой страницу снова.","description":"open-polis не ответил: записано ли, неизвестно."}]
```
