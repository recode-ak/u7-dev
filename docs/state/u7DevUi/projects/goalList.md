<!-- dmg-core docs gen — не править -->

# Все цели

Вид: Экран (`screen`) · id: `u7DevUi/projects/goalList`

Цели прямо внутри проекта или цели и что с каждой.

Код: `platform/ui/src/projects/shared/goal-list.screen.ts`, `frontend/projects/logic/src/shared/goal-list.scode.ts`, `frontend/projects/chat/src/shared/goal-list.view.ts`

## Связи

- → Читает UC: [Вложенные цели](../../u7-dev/projects/listNestedGoals.md) (внешний модуль)
- ← Включает: [Ведение проектов](runProjects.md), [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [Все цели](goalCard.md#list), [К началу списка](goalList.md#first), [Ещё целей](goalList.md#more), [По сроку](goalOptions.md#due), [Скрыть закрытые](goalOptions.md#hideClosed), [По плану](goalOptions.md#plan), [По приоритету](goalOptions.md#priority), [Показать закрытые](goalOptions.md#showClosed)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 4 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="first"></a>К началу списка `u7DevUi/projects/goalList/first` | Первая страница целей. |  | → Ведёт на экран: [Все цели](goalList.md) |
| <a id="more"></a>Ещё целей `u7DevUi/projects/goalList/more` | Следующая страница целей. |  | → Ведёт на экран: [Все цели](goalList.md) |
| <a id="open"></a>Открыть цель `u7DevUi/projects/goalList/open` | Карточка цели из строки списка. | input: { projectId: string (uuid) } | → Ведёт на экран: [Цель](goalCard.md) |
| <a id="options"></a>Опции `u7DevUi/projects/goalList/options` | Порядок и показ закрытых. |  | → Ведёт на экран: [Опции](goalOptions.md) |

## Свойства

- `examples`: several, nextPage, hidden, none, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `goalId` | string (uuid) | да | Идентификатор проекта или цели, внутри которой смотрят |
| `order` | "priority" \| "plan" \| "due" | нет | Порядок целей; нет — по приоритету |
| `closed` | boolean | нет | Показывать ли закрытые цели; нет — список показывает, а карточка без цели в адресе открывает открытую |
| `page` | integer | нет | Страница целей, с единицы; нет — первая |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `within` | string | нет | Имя проекта или цели, внутри которой они; нет — их нет |
| `goals` | object[] (поля — в Def, отпечаток 07c8) | нет | Страница целей по порядку; пусто — их не заводили или все скрыты; нет — сейчас не прочитать |
| `hidden` | number | нет | Сколько закрытых целей скрыто; нет — ни одной |
| `page` | number | нет | Какая это страница, с единицы; нет — она одна |
| `more` | true | нет | Есть и следующая страница |
