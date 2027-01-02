<!-- dmg-core docs gen — не править -->

# Цель

Вид: Экран (`screen`) · id: `u7DevUi/projects/goalCard`

Что обещали, что готово и дерево открытых целей и задач внутри; принимающий принимает или возвращает.

Код: `platform/ui/src/projects/shared/goal-card.screen.ts`, `frontend/projects/logic/src/shared/goal-card.scode.ts`, `frontend/projects/chat/src/shared/goal-card.view.ts`

## Связи

- → Перехватывает ошибку: `dmg-core/ACCESS_DENIED`, `dmg-core/SERVICE_UNAVAILABLE`, [Принимающий говорит сам](../../u7-dev/projects/errors.md#project/PROJECT_ACCEPTOR_DECIDES) (внешний модуль), [Проект закрыт](../../u7-dev/projects/errors.md#project/PROJECT_CLOSED) (внешний модуль), [У проекта нет заказчика](../../u7-dev/projects/errors.md#project/PROJECT_CUSTOMER_ABSENT) (внешний модуль), [Вложенная цель не в том состоянии](../../u7-dev/projects/errors.md#project/PROJECT_GOAL_WRONG_STATE) (внешний модуль), [Внутри дела ещё открыто](../../u7-dev/projects/errors.md#project/PROJECT_INSIDE_OPEN) (внешний модуль), [Проекта нет](../../u7-dev/projects/errors.md#project/PROJECT_NOT_FOUND) (внешний модуль), [Цель верхняя](../../u7-dev/projects/errors.md#project/PROJECT_NOT_NESTED) (внешний модуль)
- → Читает UC: [Права на проекты](../../u7-dev/company/getProjectRights.md), [Проект](../../u7-dev/projects/getProject.md) (внешний модуль), [Вложенные цели](../../u7-dev/projects/listNestedGoals.md) (внешний модуль), [Задачи полиса](../../u7-dev/projects/listTasks.md) (внешний модуль)
- ← Включает: [Ведение проектов](runProjects.md), [Дела компании](seeProjects.md)
- ← Ведёт на экран: [Открыть дело](closedDeeds.md#open), [К цели](closedDeeds.md#toGoal), [Открыть дело](currentDeeds.md#open), [Принять](goalCard.md#accept), [Принять](goalCard.md#acceptOrdered), [К началу списка](goalCard.md#first), [Вернуть](goalCard.md#giveBack), [Ещё дела](goalCard.md#more), [Открыть дело](goalCard.md#open), [К цели](goalCard.md#toGoal), [Открыть цель](goalList.md#open), [К цели](goalList.md#toGoal), [Открыть дело](projectCard.md#open), [Открыть дело](projectList.md#open), [К цели](taskCard.md#toGoal), [Открыть дело](waitingDeeds.md#open)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 11 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="accept"></a>Принять `u7DevUi/projects/goalCard/accept` | Кто проверил, не спрашиваем: заказчика нет или назван принимающий. | input: { words: string }; confirm: Принять цель?; confirmDescription: Отменить приёмку нельзя: доделка будет новой целью. | → Вызывает UC: [Принять цель](../../u7-dev/company/acceptGoal.md)<br>→ Ведёт на экран: [Цель](goalCard.md), [Дела](projectList.md) |
| <a id="acceptOrdered"></a>Принять `u7DevUi/projects/goalCard/acceptOrdered` | Проект на заказ: ещё и кто проверил. | input: { basis: "customer" \| "own", words: string }; confirm: Принять цель?; confirmDescription: Отменить приёмку нельзя: доделка будет новой целью. | → Вызывает UC: [Принять цель](../../u7-dev/company/acceptGoal.md)<br>→ Ведёт на экран: [Цель](goalCard.md), [Дела](projectList.md) |
| <a id="all"></a>Все дела `u7DevUi/projects/goalCard/all` | К списку того, чем занята компания. |  | → Ведёт на экран: [Дела](projectList.md) |
| <a id="closed"></a>Закрытые `u7DevUi/projects/goalCard/closed` | Закрытые цели и задачи внутри, на любой глубине. |  | → Ведёт на экран: [Закрытые](closedDeeds.md) |
| <a id="first"></a>К началу списка `u7DevUi/projects/goalCard/first` | Первая страница дел внутри цели. |  | → Ведёт на экран: [Цель](goalCard.md) |
| <a id="giveBack"></a>Вернуть `u7DevUi/projects/goalCard/giveBack` | Не готово: цель снова в работе. | input: { words: string } | → Вызывает UC: [Вернуть цель](../../u7-dev/company/returnGoal.md)<br>→ Ведёт на экран: [Цель](goalCard.md), [Дела](projectList.md) |
| <a id="history"></a>История `u7DevUi/projects/goalCard/history` | Что меняли в цели, когда сдавали и возвращали. |  | → Ведёт на экран: [История изменений](projectHistory.md) |
| <a id="more"></a>Ещё дела `u7DevUi/projects/goalCard/more` | Следующая страница дел внутри цели. |  | → Ведёт на экран: [Цель](goalCard.md) |
| <a id="open"></a>Открыть дело `u7DevUi/projects/goalCard/open` | Карточка цели или задачи из строки дерева. | input: { id: string (uuid) } | → Ведёт на экран: [Цель](goalCard.md), [Задача](taskCard.md) |
| <a id="toGoal"></a>К цели `u7DevUi/projects/goalCard/toGoal` | Карточка цели, внутри которой стоит эта; цель из «Текущих» открывает карточка проекта. |  | → Ведёт на экран: [Цель](goalCard.md), [Проект](projectCard.md) |
| <a id="toProject"></a>К проекту `u7DevUi/projects/goalCard/toProject` | Карточка проекта, в котором стоит цель. |  | → Ведёт на экран: [Проект](projectCard.md) |

## Свойства

- `examples`: toDecide, own, seen, byAgent, byAgentUnknown, returned, withGoals, decideFolded, lastPage, unread, inside, inCurrent, accepted, done, unfinished, none, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectsOrder` | "priority" \| "since" \| "due" | нет | Порядок проектов в «Делах»; нет — по приоритету |
| `projectsClosed` | boolean | нет | Видны ли в «Делах» закрытые проекты; нет — только открытые |
| `goalId` | string (uuid) | да | Идентификатор проекта или цели, внутри которой смотрят |
| `order` | "priority" \| "plan" \| "due" | нет | Порядок целей; нет — по приоритету |
| `closed` | boolean | нет | Показывать ли закрытые цели; нет — список показывает, а карточка без цели в адресе открывает открытую |
| `projectId` | string (uuid) | нет | Какая цель; нет — первая по порядку |
| `page` | integer | нет | Страница дел внутри цели, с единицы; нет — первая |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `canAccept` | boolean | да | Может ли человек решать об этой цели |
| `ordered` | boolean | да | Спрашивать ли, кто проверил: есть заказчик и не назван принимающий |
| `total` | number | нет | Сколько целей рядом с этой; нет — не прочитать |
| `goal` | object (поля — в Def, отпечаток 4942) | нет | Цель; нет — показывать нечего |
| `path` | object[] (поля — в Def, отпечаток ba26) | нет | Где стоит; нет — показывать нечего |
| `above` | object (поля — в Def, отпечаток 2f61) | нет | Куда вверх; нет — показывать нечего |
| `deeds` | object[] (поля — в Def, отпечаток de56) | нет | Открытое сверху вниз, цели раньше задач; пусто — его нет; нет поля — не прочитать |
| `page` | number | нет | Какая это страница, с единицы; нет — она одна |
| `more` | true | нет | Есть и следующая страница |
| `unread` | "goals" \| "tasks"[] | нет | Что внутри сейчас не прочитать; нет — прочитано всё |
| `hasClosed` | true | нет | Внутри есть закрытое; нет — его нет или не прочитать |
| `closedCount` | number | нет | Сколько закрытого внутри; нет — ничего или прочиталось не всё |
| `waiting` | string (uuid) | нет | Другая цель рядом, которая ждёт приёмки; нет — таких нет |

### `notes`

```json
[{"name":"accepted","label":"Готово, цель «{name}» принята.","description":"Приёмка записана.","data":{"type":"object","properties":{"name":{"type":"string","description":"Имя цели"}},"required":["name"],"$schema":"http://json-schema.org/draft-07/schema#"}},{"name":"returned","label":"Готово, цель «{name}» снова в работе.","description":"Возврат записан.","data":{"type":"object","properties":{"name":{"type":"string","description":"Имя цели"}},"required":["name"],"$schema":"http://json-schema.org/draft-07/schema#"}},{"name":"goalClosed","label":"Цель уже закрыта, решать поздно.","description":"Цель приняли или остановили, пока человек писал."},{"name":"projectGone","label":"Проект теперь не у нашей компании, ничего не записано.","description":"Проект передали, пока человек писал."},{"name":"decided","label":"Цель уже не ждёт приёмки.","description":"Цель вернули, пока человек писал."},{"name":"insideOpen","label":"Внутри цели ещё не всё закончено, принять пока нельзя.","description":"У сданной цели осталась открытая задача."},{"name":"noCustomer","label":"Заказчика у проекта больше нет. Прими цель от себя.","description":"Заказчика сняли, пока человек писал."},{"name":"acceptorNamed","label":"У цели назвали принимающего, решать теперь ему.","description":"Принимающего назвали, пока человек писал."},{"name":"notYours","label":"О цели решает теперь другой, ничего не записано.","description":"Сменился тот, кто принимает, пока человек писал."},{"name":"decisionUnknown","label":"Не знаю, записалось ли. Подожди полминуты и открой цель снова.","description":"open-polis не ответил: записано ли решение, неизвестно."}]
```
