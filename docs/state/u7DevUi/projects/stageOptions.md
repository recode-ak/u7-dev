<!-- dmg-core docs gen — не править -->

# Опции

Вид: Экран (`screen`) · id: `u7DevUi/projects/stageOptions`

В каком порядке листать стадии и показывать ли принятые.

Код: `platform/ui/src/projects/shared/stage-options.screen.ts`, `frontend/projects/logic/src/shared/stage-options.scode.ts`, `frontend/projects/chat/src/shared/stage-options.view.ts`

## Связи

- ← Включает: [Ведение проектов](runProjects.md), [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [Опции](stageCard.md#options)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 5 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="due"></a>По сроку `u7DevUi/projects/stageOptions/due` | Ближайший срок первым, без срока — в конце. |  | → Ведёт на экран: [Стадия](stageCard.md) |
| <a id="hideAccepted"></a>Скрыть принятые `u7DevUi/projects/stageOptions/hideAccepted` | Листать только непринятые стадии. |  | → Ведёт на экран: [Стадия](stageCard.md) |
| <a id="plan"></a>По плану `u7DevUi/projects/stageOptions/plan` | В том порядке, в котором стадии делают. |  | → Ведёт на экран: [Стадия](stageCard.md) |
| <a id="priority"></a>По приоритету `u7DevUi/projects/stageOptions/priority` | Сначала те, что ждут приёмки, потом те, что идут. |  | → Ведёт на экран: [Стадия](stageCard.md) |
| <a id="showAccepted"></a>Показать принятые `u7DevUi/projects/stageOptions/showAccepted` | Листать и принятые стадии. |  | → Ведёт на экран: [Стадия](stageCard.md) |

## Свойства

- `examples`: usual, changed

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectId` | string (uuid) | да | Идентификатор проекта |
| `order` | "priority" \| "plan" \| "due" | нет | Порядок стадий; нет — по приоритету |
| `accepted` | boolean | нет | Листать ли и принятые стадии; нет — только непринятые |
| `stage` | integer | нет | Номер стадии; нет — первая по порядку |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `order` | "priority" \| "plan" \| "due" | да | По приоритету, по плану или по сроку |
| `accepted` | boolean | да | Видны ли принятые стадии |
