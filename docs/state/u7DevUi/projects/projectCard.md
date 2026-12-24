<!-- dmg-core docs gen — не править -->

# Проект

Вид: Экран (`screen`) · id: `u7DevUi/projects/projectCard`

Результат, заказчик, кто ведёт, срок и части проекта.

Код: `platform/ui/src/projects/see-projects/project-card.screen.ts`, `frontend/projects/logic/src/see-projects/project-card.scode.ts`, `frontend/projects/chat/src/see-projects/project-card.view.ts`

## Связи

- → Читает UC: [Проект](../../u7-dev/projects/getProject.md) (внешний модуль)
- ← Включает: [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [Открыть проект](projectList.md#open)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 1 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="work"></a>Что сделано `u7DevUi/projects/projectCard/work` | Работа по проекту за неделю. |  | → Ведёт на экран: [Что сделано](projectWork.md) |

## Свойства

- `examples`: going, moved, fresh, completed, stopped, dueDropped, projectSilent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectId` | string (uuid) | да | Идентификатор проекта |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `project` | object (поля — в Def, отпечаток 6e32) | нет | Проект; нет — сейчас не прочитать |
