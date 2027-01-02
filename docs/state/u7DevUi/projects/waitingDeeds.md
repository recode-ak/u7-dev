<!-- dmg-core docs gen — не править -->

# Кого ждут дела

Вид: Экран (`screen`) · id: `u7DevUi/projects/waitingDeeds`

Сданные цели и ничьи задачи всей компании: что ждёт читателя, что никто не взял, что примут другие.

Код: `platform/ui/src/projects/see-projects/waiting-deeds.screen.ts`, `frontend/projects/logic/src/see-projects/waiting-deeds.scode.ts`, `frontend/projects/chat/src/see-projects/waiting-deeds.view.ts`

## Связи

- → Читает UC: [Вложенные цели, что ждут людей](../../u7-dev/projects/listAwaitingGoals.md) (внешний модуль), [Вложенные цели](../../u7-dev/projects/listNestedGoals.md) (внешний модуль), [Задачи полиса](../../u7-dev/projects/listTasks.md) (внешний модуль)
- ← Включает: [Дела компании](seeProjects.md)
- ← Ведёт на экран: [Кого ждут дела](projectList.md#waiting), [К началу списка](waitingDeeds.md#first), [Ещё дела](waitingDeeds.md#more)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 4 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="all"></a>Все дела `u7DevUi/projects/waitingDeeds/all` | К списку того, чем занята компания. |  | → Ведёт на экран: [Дела](projectList.md) |
| <a id="first"></a>К началу списка `u7DevUi/projects/waitingDeeds/first` | Первая страница дел. |  | → Ведёт на экран: [Кого ждут дела](waitingDeeds.md) |
| <a id="more"></a>Ещё дела `u7DevUi/projects/waitingDeeds/more` | Следующая страница дел. |  | → Ведёт на экран: [Кого ждут дела](waitingDeeds.md) |
| <a id="open"></a>Открыть дело `u7DevUi/projects/waitingDeeds/open` | Карточка цели или задачи из строки списка. | input: { id: string (uuid) } | → Ведёт на экран: [Цель](goalCard.md), [Задача](taskCard.md) |

## Свойства

- `examples`: several, nextPage, none, goalsSilent, tasksSilent, placesSilent, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `order` | "priority" \| "since" \| "due" | нет | Порядок проектов; нет — по приоритету |
| `closed` | boolean | нет | Показывать ли и закрытые проекты; нет — только открытые |
| `page` | integer | нет | Страница ждущих дел, с единицы; нет — первая |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `deeds` | object[] (поля — в Def, отпечаток cc7f) | да | Страница дел: сперва группы по порядку, внутри — кто ждёт дольше |
| `page` | number | нет | Какая это страница, с единицы; нет — она одна |
| `more` | true | нет | Есть и следующая страница |
| `unread` | "goals" \| "tasks" \| "places"[] | нет | Чего сейчас не прочитать: сданных целей, задач, мест; нет — прочитано всё |
