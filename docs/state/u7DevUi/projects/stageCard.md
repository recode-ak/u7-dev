<!-- dmg-core docs gen — не править -->

# Стадия

Вид: Экран (`screen`) · id: `u7DevUi/projects/stageCard`

Что обещали, что готово и где посмотреть; координатор принимает или возвращает.

Код: `platform/ui/src/projects/shared/stage-card.screen.ts`, `frontend/projects/logic/src/shared/stage-card.scode.ts`, `frontend/projects/chat/src/shared/stage-card.view.ts`

## Связи

- → Перехватывает ошибку: `dmg-core/SERVICE_UNAVAILABLE`, [Принимающий говорит сам](../../u7-dev/projects/errors.md#project/PROJECT_ACCEPTOR_DECIDES) (внешний модуль), [Проект закрыт](../../u7-dev/projects/errors.md#project/PROJECT_CLOSED) (внешний модуль), [У проекта нет заказчика](../../u7-dev/projects/errors.md#project/PROJECT_CUSTOMER_ABSENT) (внешний модуль), [Проекта нет](../../u7-dev/projects/errors.md#project/PROJECT_NOT_FOUND) (внешний модуль), [Стадии нет](../../u7-dev/projects/errors.md#project/PROJECT_STAGE_NOT_FOUND) (внешний модуль), [Стадия не в том состоянии](../../u7-dev/projects/errors.md#project/PROJECT_STAGE_WRONG_STATE) (внешний модуль)
- → Читает UC: [Права на проекты](../../u7-dev/company/getProjectRights.md), [Проект](../../u7-dev/projects/getProject.md) (внешний модуль)
- ← Включает: [Ведение проектов](runProjects.md), [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [Стадии](projectCard.md#stages), [Принять](stageCard.md#accept), [Принять](stageCard.md#acceptOrdered), [Вернуть](stageCard.md#giveBack), [След. »](stageCard.md#next), [« Пред.](stageCard.md#previous), [Открыть стадию](stageList.md#open), [По сроку](stageOptions.md#due), [Скрыть принятые](stageOptions.md#hideAccepted), [По плану](stageOptions.md#plan), [По приоритету](stageOptions.md#priority), [Показать принятые](stageOptions.md#showAccepted)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 7 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="accept"></a>Принять `u7DevUi/projects/stageCard/accept` | Кто проверил, не спрашиваем: заказчика нет или назван принимающий. | input: { words: string }; confirm: Принять стадию?; confirmDescription: Отменить приёмку нельзя: доделка будет новой стадией. | → Вызывает UC: [Принять стадию](../../u7-dev/company/acceptStage.md)<br>→ Ведёт на экран: [Проекты](projectList.md), [Стадия](stageCard.md) |
| <a id="acceptOrdered"></a>Принять `u7DevUi/projects/stageCard/acceptOrdered` | Проект на заказ: ещё и кто проверил. | input: { basis: "customer" \| "own", words: string }; confirm: Принять стадию?; confirmDescription: Отменить приёмку нельзя: доделка будет новой стадией. | → Вызывает UC: [Принять стадию](../../u7-dev/company/acceptStage.md)<br>→ Ведёт на экран: [Проекты](projectList.md), [Стадия](stageCard.md) |
| <a id="giveBack"></a>Вернуть `u7DevUi/projects/stageCard/giveBack` | Не готово: стадия снова в работе. | input: { words: string } | → Вызывает UC: [Вернуть стадию](../../u7-dev/company/returnStage.md)<br>→ Ведёт на экран: [Проекты](projectList.md), [Стадия](stageCard.md) |
| <a id="list"></a>Все стадии `u7DevUi/projects/stageCard/list` | Список, и принятые тоже. |  | → Ведёт на экран: [Все стадии](stageList.md) |
| <a id="next"></a>След. » `u7DevUi/projects/stageCard/next` | Следующая стадия. |  | → Ведёт на экран: [Стадия](stageCard.md) |
| <a id="options"></a>Опции `u7DevUi/projects/stageCard/options` | Порядок и показ принятых. |  | → Ведёт на экран: [Опции](stageOptions.md) |
| <a id="previous"></a>« Пред. `u7DevUi/projects/stageCard/previous` | Предыдущая стадия. |  | → Ведёт на экран: [Стадия](stageCard.md) |

## Свойства

- `examples`: toDecide, own, seen, returned, accepted, unfinished, allAccepted, none, silent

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
| `open` | boolean | да | Идёт ли проект |
| `canAccept` | boolean | да | Может ли человек решать о стадиях этого проекта |
| `ordered` | boolean | да | Спрашивать ли, кто проверил: есть заказчик и не назван принимающий |
| `total` | number | нет | Сколько стадий в плане; нет — проект не прочитать |
| `stage` | object (поля — в Def, отпечаток 7b20) | нет | Стадия; нет — показывать нечего |
| `previous` | integer | нет | Стадия перед этой; нет — эта первая |
| `next` | integer | нет | Стадия после этой; нет — эта последняя |
| `waiting` | integer | нет | Другая стадия, которая ждёт приёмки; нет — таких нет |

### `notes`

```json
[{"name":"accepted","label":"Готово, стадия «{name}» принята.","description":"Приёмка записана.","data":{"type":"object","properties":{"name":{"type":"string","description":"Имя стадии"}},"required":["name"],"$schema":"http://json-schema.org/draft-07/schema#"}},{"name":"returned","label":"Готово, стадия «{name}» снова в работе.","description":"Возврат записан.","data":{"type":"object","properties":{"name":{"type":"string","description":"Имя стадии"}},"required":["name"],"$schema":"http://json-schema.org/draft-07/schema#"}},{"name":"projectClosed","label":"Проект уже закрыт, решать о стадии поздно.","description":"Проект закрыли, пока человек писал."},{"name":"projectGone","label":"Проект теперь не у нашей компании, ничего не записано.","description":"Проект передали, пока человек писал."},{"name":"decided","label":"Стадия уже не ждёт приёмки.","description":"О стадии решили, или её убрали, пока человек писал."},{"name":"noCustomer","label":"Заказчика у проекта больше нет. Прими стадию от себя.","description":"Заказчика сняли, пока человек писал."},{"name":"acceptorNamed","label":"У проекта назвали принимающего, решать теперь ему.","description":"Принимающего назвали, пока человек писал."},{"name":"decisionUnknown","label":"Не знаю, записалось ли. Подожди полминуты и открой стадию снова.","description":"open-polis не ответил: записано ли решение, неизвестно."}]
```
