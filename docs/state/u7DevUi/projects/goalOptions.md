<!-- dmg-core docs gen — не править -->

# Опции

Вид: Экран (`screen`) · id: `u7DevUi/projects/goalOptions`

В каком порядке листать цели и показывать ли закрытые.

Код: `platform/ui/src/projects/shared/goal-options.screen.ts`, `frontend/projects/logic/src/shared/goal-options.scode.ts`, `frontend/projects/chat/src/shared/goal-options.view.ts`

## Связи

- ← Включает: [Ведение проектов](runProjects.md), [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [Опции](goalCard.md#options)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 5 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="due"></a>По сроку `u7DevUi/projects/goalOptions/due` | Ближайший срок первым, без срока — в конце. |  | → Ведёт на экран: [Цель](goalCard.md) |
| <a id="hideClosed"></a>Скрыть закрытые `u7DevUi/projects/goalOptions/hideClosed` | Листать только открытые цели. |  | → Ведёт на экран: [Цель](goalCard.md) |
| <a id="plan"></a>По плану `u7DevUi/projects/goalOptions/plan` | В том порядке, в котором цели делают. |  | → Ведёт на экран: [Цель](goalCard.md) |
| <a id="priority"></a>По приоритету `u7DevUi/projects/goalOptions/priority` | Сначала те, что ждут приёмки, потом те, что идут. |  | → Ведёт на экран: [Цель](goalCard.md) |
| <a id="showClosed"></a>Показать закрытые `u7DevUi/projects/goalOptions/showClosed` | Листать и принятые, сделанные и остановленные. |  | → Ведёт на экран: [Цель](goalCard.md) |

## Свойства

- `examples`: usual, changed

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `goalId` | string (uuid) | да | Идентификатор проекта или цели, внутри которой смотрят |
| `order` | "priority" \| "plan" \| "due" | нет | Порядок целей; нет — по приоритету |
| `closed` | boolean | нет | Листать ли и закрытые цели; нет — только открытые, пока они есть |
| `projectId` | string (uuid) | нет | Какая цель; нет — первая по порядку |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `order` | "priority" \| "plan" \| "due" | да | По приоритету, по плану или по сроку |
| `closed` | boolean | да | Видны ли закрытые цели |
