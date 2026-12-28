<!-- dmg-core docs gen — не править -->

# Все цели

Вид: Экран (`screen`) · id: `u7DevUi/projects/goalList`

Цели прямо внутри проекта или цели и что с каждой.

Код: `platform/ui/src/projects/shared/goal-list.screen.ts`, `frontend/projects/logic/src/shared/goal-list.scode.ts`, `frontend/projects/chat/src/shared/goal-list.view.ts`

## Связи

- → Читает UC: [Вложенные цели](../../u7-dev/projects/listNestedGoals.md) (внешний модуль)
- ← Включает: [Ведение проектов](runProjects.md), [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [Все цели](goalCard.md#list)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 1 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="open"></a>Открыть цель `u7DevUi/projects/goalList/open` | Карточка цели из строки списка. | input: { projectId: string (uuid) } | → Ведёт на экран: [Цель](goalCard.md) |

## Свойства

- `examples`: several, none, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `goalId` | string (uuid) | да | Идентификатор проекта или цели, внутри которой смотрят |
| `order` | "priority" \| "plan" \| "due" | нет | Порядок целей; нет — по приоритету |
| `closed` | boolean | нет | Листать ли и закрытые цели; нет — только открытые, пока они есть |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `within` | string | нет | Имя проекта или цели, внутри которой они; нет — их нет |
| `goals` | object[] (поля — в Def, отпечаток 07c8) | нет | Цели по порядку; пусто — их не заводили; нет — сейчас не прочитать |
