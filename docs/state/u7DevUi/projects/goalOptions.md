<!-- dmg-core docs gen — не править -->

# Опции

Вид: Экран (`screen`) · id: `u7DevUi/projects/goalOptions`

В каком порядке показывать цели и видны ли закрытые.

Код: `platform/ui/src/projects/shared/goal-options.screen.ts`, `frontend/projects/logic/src/shared/goal-options.scode.ts`, `frontend/projects/chat/src/shared/goal-options.view.ts`

## Связи

- ← Включает: [Ведение проектов](runProjects.md), [Дела компании](seeProjects.md)
- ← Ведёт на экран: [Опции](goalList.md#options)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 5 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="due"></a>По сроку `u7DevUi/projects/goalOptions/due` | Ближайший срок первым, без срока — в конце. |  | → Ведёт на экран: [Все цели](goalList.md) |
| <a id="hideClosed"></a>Скрыть закрытые `u7DevUi/projects/goalOptions/hideClosed` | Видны только открытые цели. |  | → Ведёт на экран: [Все цели](goalList.md) |
| <a id="plan"></a>По плану `u7DevUi/projects/goalOptions/plan` | В том порядке, в котором цели делают. |  | → Ведёт на экран: [Все цели](goalList.md) |
| <a id="priority"></a>По приоритету `u7DevUi/projects/goalOptions/priority` | Сначала те, что ждут приёмки, потом те, что идут. |  | → Ведёт на экран: [Все цели](goalList.md) |
| <a id="showClosed"></a>Показать закрытые `u7DevUi/projects/goalOptions/showClosed` | Видны и принятые, сделанные и остановленные. |  | → Ведёт на экран: [Все цели](goalList.md) |

## Свойства

- `examples`: usual, changed

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectsOrder` | "priority" \| "since" \| "due" | нет | Порядок проектов в «Делах»; нет — по приоритету |
| `projectsClosed` | boolean | нет | Видны ли в «Делах» закрытые проекты; нет — только открытые |
| `goalId` | string (uuid) | да | Идентификатор проекта или цели, внутри которой смотрят |
| `order` | "priority" \| "plan" \| "due" | нет | Порядок целей; нет — по приоритету |
| `closed` | boolean | нет | Показывать ли закрытые цели; нет — список показывает, а карточка без цели в адресе открывает открытую |
| `projectId` | string (uuid) | нет | Из прежних сообщений, где «Опции» открывали с карточки цели; на список не едет |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `order` | "priority" \| "plan" \| "due" | да | По приоритету, по плану или по сроку |
| `closed` | boolean | да | Видны ли закрытые цели |
