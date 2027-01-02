<!-- dmg-core docs gen — не править -->

# Опции

Вид: Экран (`screen`) · id: `u7DevUi/projects/projectOptions`

В каком порядке показывать проекты и видны ли закрытые.

Код: `platform/ui/src/projects/shared/project-options.screen.ts`, `frontend/projects/logic/src/shared/project-options.scode.ts`, `frontend/projects/chat/src/shared/project-options.view.ts`

## Связи

- ← Включает: [Ведение проектов](runProjects.md), [Дела компании](seeProjects.md)
- ← Ведёт на экран: [Опции](projectList.md#options)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 6 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="due"></a>По сроку `u7DevUi/projects/projectOptions/due` | Ближайший срок первым, без срока — в конце. |  | → Ведёт на экран: [Дела](projectList.md) |
| <a id="hideClosed"></a>Скрыть закрытые `u7DevUi/projects/projectOptions/hideClosed` | Видны только открытые проекты. |  | → Ведёт на экран: [Дела](projectList.md) |
| <a id="priority"></a>По приоритету `u7DevUi/projects/projectOptions/priority` | Сначала те, где есть что принять. |  | → Ведёт на экран: [Дела](projectList.md) |
| <a id="showClosed"></a>Показать закрытые `u7DevUi/projects/projectOptions/showClosed` | Видны и выполненные, и остановленные. |  | → Ведёт на экран: [Дела](projectList.md) |
| <a id="since"></a>Как заводили `u7DevUi/projects/projectOptions/since` | В том порядке, в котором проекты завели. |  | → Ведёт на экран: [Дела](projectList.md) |
| <a id="times"></a>Когда собирают итоги `u7DevUi/projects/projectOptions/times` | Расписание итога дня и итога недели компании. |  | → Ведёт на экран: [Когда собирают итоги](summaryTimes.md) |

## Свойства

- `examples`: usual, changed

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `order` | "priority" \| "since" \| "due" | нет | Порядок проектов; нет — по приоритету |
| `closed` | boolean | нет | Показывать ли и закрытые проекты; нет — только открытые |
| `projectId` | string (uuid) | нет | Из прежних сообщений, где «Опции» открывали с проекта; на список не едет |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `order` | "priority" \| "since" \| "due" | да | По приоритету, в порядке заведения или по сроку |
| `closed` | boolean | да | Видны ли закрытые проекты |
