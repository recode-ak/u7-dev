<!-- dmg-core docs gen — не править -->

# Все стадии

Вид: Экран (`screen`) · id: `u7DevUi/projects/stageList`

Стадии проекта и что с каждой.

Код: `platform/ui/src/projects/shared/stage-list.screen.ts`, `frontend/projects/logic/src/shared/stage-list.scode.ts`, `frontend/projects/chat/src/shared/stage-list.view.ts`

## Связи

- → Читает UC: [Проект](../../u7-dev/projects/getProject.md) (внешний модуль)
- ← Включает: [Ведение проектов](runProjects.md), [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [Все стадии](stageCard.md#list)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 1 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="open"></a>Открыть стадию `u7DevUi/projects/stageList/open` | Карточка стадии из строки списка. | input: { stage: integer } | → Ведёт на экран: [Стадия](stageCard.md) |

## Свойства

- `examples`: several, none, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectId` | string (uuid) | да | Идентификатор проекта |
| `order` | "priority" \| "plan" \| "due" | нет | Порядок стадий; нет — по приоритету |
| `accepted` | boolean | нет | Листать ли и принятые стадии; нет — только непринятые |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `project` | string | нет | Имя проекта; нет — сейчас не прочитать |
| `stages` | object[] (поля — в Def, отпечаток 4bcd) | да | Стадии по порядку; пусто — в плане их нет |
