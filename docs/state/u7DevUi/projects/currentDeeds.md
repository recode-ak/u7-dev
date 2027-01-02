<!-- dmg-core docs gen — не править -->

# Текущие

Вид: Экран (`screen`) · id: `u7DevUi/projects/currentDeeds`

Открытые цели и задачи компании вне проектов, давние первыми.

Код: `platform/ui/src/projects/see-projects/current-deeds.screen.ts`, `frontend/projects/logic/src/see-projects/current-deeds.scode.ts`, `frontend/projects/chat/src/see-projects/current-deeds.view.ts`

## Связи

- → Читает UC: [«Текущие» полиса](../../u7-dev/projects/getCurrent.md) (внешний модуль)
- ← Включает: [Дела компании](seeProjects.md)
- ← Ведёт на экран: [К началу списка](currentDeeds.md#first), [Ещё дела](currentDeeds.md#more), [Текущие](daySummaries.md#current), [К «Текущим»](projectCard.md#current), [Текущие](projectList.md#current), [К «Текущим»](taskCard.md#current), [Текущие](weekReports.md#current)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 4 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="all"></a>Все дела `u7DevUi/projects/currentDeeds/all` | К списку того, чем занята компания. |  | → Ведёт на экран: [Дела](projectList.md) |
| <a id="first"></a>К началу списка `u7DevUi/projects/currentDeeds/first` | Первая страница дел. |  | → Ведёт на экран: [Текущие](currentDeeds.md) |
| <a id="more"></a>Ещё дела `u7DevUi/projects/currentDeeds/more` | Следующая страница дел. |  | → Ведёт на экран: [Текущие](currentDeeds.md) |
| <a id="open"></a>Открыть дело `u7DevUi/projects/currentDeeds/open` | Карточка цели или задачи из строки списка. | input: { id: string (uuid) } | → Ведёт на экран: [Проект](projectCard.md), [Задача](taskCard.md) |

## Свойства

- `examples`: several, nextPage, none, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `order` | "priority" \| "since" \| "due" | нет | Порядок проектов; нет — по приоритету |
| `closed` | boolean | нет | Показывать ли и закрытые проекты; нет — только открытые |
| `page` | integer | нет | Страница «Текущих», с единицы; нет — первая |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `deeds` | object[] (поля — в Def, отпечаток 36f8) | нет | Страница дел: цели, за ними задачи; пусто — их нет; нет поля — не прочитать |
| `page` | number | нет | Какая это страница, с единицы; нет — она одна |
| `more` | true | нет | Есть и следующая страница |
