<!-- dmg-core docs gen — не править -->

# Проекты

Вид: Экран (`screen`) · id: `u7DevUi/projects/projectList`

Проекты компании: открытые сверху, законченные ниже.

Код: `platform/ui/src/projects/see-projects/project-list.screen.ts`, `frontend/projects/logic/src/see-projects/project-list.scode.ts`, `frontend/projects/chat/src/see-projects/project-list.view.ts`

## Связи

- → Читает UC: [Проекты компании](../../u7-dev/projects/listProjects.md) (внешний модуль)
- ← Включает: [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [Все проекты](projectCard.md#list)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 2 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="open"></a>Открыть проект `u7DevUi/projects/projectList/open` | Страница проекта из строки списка. | input: { projectId: string (uuid) } | → Ведёт на экран: [Проект](projectCard.md) |
| <a id="talkOrder"></a>Обсудить заказ `u7DevUi/projects/projectList/talkOrder` | Контакты того, кто отвечает за заказы. |  | → Ведёт на экран: [Обсудить заказ](../reception/orderContact.md) |

## Свойства

- `examples`: several, noProjects, projectsSilent

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `readable` | boolean | да | Ответил ли open-polis; нет — проекты сейчас не прочитать |
| `projects` | object[] (поля — в Def, отпечаток 9344) | да | Проекты компании; пусто — ещё не заводили |
