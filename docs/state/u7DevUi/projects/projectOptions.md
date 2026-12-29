<!-- dmg-core docs gen — не править -->

# Опции

Вид: Экран (`screen`) · id: `u7DevUi/projects/projectOptions`

В каком порядке листать проекты и показывать ли закрытые.

Код: `platform/ui/src/projects/shared/project-options.screen.ts`, `frontend/projects/logic/src/shared/project-options.scode.ts`, `frontend/projects/chat/src/shared/project-options.view.ts`

## Связи

- ← Включает: [Ведение проектов](runProjects.md), [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [Опции](projectCard.md#options)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 6 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="due"></a>По сроку `u7DevUi/projects/projectOptions/due` | Ближайший срок первым, без срока — в конце. |  | → Ведёт на экран: [Проект](projectCard.md) |
| <a id="hideClosed"></a>Скрыть закрытые `u7DevUi/projects/projectOptions/hideClosed` | Листать только открытые проекты. |  | → Ведёт на экран: [Проект](projectCard.md) |
| <a id="priority"></a>По приоритету `u7DevUi/projects/projectOptions/priority` | Сначала те, где есть что принять. |  | → Ведёт на экран: [Проект](projectCard.md) |
| <a id="showClosed"></a>Показать закрытые `u7DevUi/projects/projectOptions/showClosed` | Листать и закрытые проекты. |  | → Ведёт на экран: [Проект](projectCard.md) |
| <a id="since"></a>Как заводили `u7DevUi/projects/projectOptions/since` | В том порядке, в котором проекты завели. |  | → Ведёт на экран: [Проект](projectCard.md) |
| <a id="times"></a>Когда собирают итоги `u7DevUi/projects/projectOptions/times` | Расписание итога дня и итога недели компании. |  | → Ведёт на экран: [Когда собирают итоги](summaryTimes.md) |

## Свойства

- `examples`: usual, changed

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `order` | "priority" \| "since" \| "due" | нет | Порядок проектов; нет — по приоритету |
| `closed` | boolean | нет | Листать ли и закрытые проекты; нет — только открытые |
| `projectId` | string (uuid) | нет | С какого проекта пришли |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `order` | "priority" \| "since" \| "due" | да | По приоритету, в порядке заведения или по сроку |
| `closed` | boolean | да | Видны ли закрытые проекты |
