<!-- dmg-core docs gen — не править -->

# Что меняем?

Вид: Экран (`screen`) · id: `u7DevUi/projects/editProject`

Координатор или тот, кто ведёт проект, меняет в нём одно поле.

Код: `platform/ui/src/projects/run-projects/edit-project.screen.ts`, `frontend/projects/logic/src/run-projects/edit-project.scode.ts`, `frontend/projects/chat/src/run-projects/edit-project.view.ts`

## Связи

- → Перехватывает ошибку: `dmg-core/SERVICE_UNAVAILABLE`, [Проект закрыт](../../u7-dev/projects/errors.md#project/PROJECT_CLOSED) (внешний модуль), [Имя занято](../../u7-dev/projects/errors.md#project/PROJECT_NAME_TAKEN) (внешний модуль) (field: name), [Ничего не меняется](../../u7-dev/projects/errors.md#project/PROJECT_NOTHING_CHANGED) (внешний модуль), [Проекта нет](../../u7-dev/projects/errors.md#project/PROJECT_NOT_FOUND) (внешний модуль), [Нужна причина](../../u7-dev/projects/errors.md#project/PROJECT_REASON_REQUIRED) (внешний модуль) (field: reason)
- → Читает UC: [Права на проекты](../../u7-dev/company/getProjectRights.md), [Проект](../../u7-dev/projects/getProject.md) (внешний модуль)
- ← Включает: [Ведение проектов](runProjects.md)
- ← Ведёт на экран: [Изменить](projectMore.md#edit)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 7 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="customer"></a>Заказчик `u7DevUi/projects/editProject/customer` | Другой заказчик или проект для себя. | input: { customer: string, reason: string } | → Вызывает UC: [Изменить проект](../../u7-dev/company/editProject.md)<br>→ Ведёт на экран: [Проект](projectCard.md), [Дела](projectList.md), [Ещё о проекте](projectMore.md) |
| <a id="due"></a>Срок `u7DevUi/projects/editProject/due` | Перенести или снять. | input: { due: string (date), reason: string } | → Вызывает UC: [Изменить проект](../../u7-dev/company/editProject.md)<br>→ Ведёт на экран: [Проект](projectCard.md), [Дела](projectList.md), [Ещё о проекте](projectMore.md) |
| <a id="dueAgain"></a>Срок `u7DevUi/projects/editProject/dueAgain` | Назвать срок снова, когда его сняли. | input: { due: string (date), reason: string } | → Вызывает UC: [Изменить проект](../../u7-dev/company/editProject.md)<br>→ Ведёт на экран: [Проект](projectCard.md), [Дела](projectList.md), [Ещё о проекте](projectMore.md) |
| <a id="firstDue"></a>Срок `u7DevUi/projects/editProject/firstDue` | Назвать срок впервые. | input: { due: string (date) } | → Вызывает UC: [Изменить проект](../../u7-dev/company/editProject.md)<br>→ Ведёт на экран: [Проект](projectCard.md), [Дела](projectList.md), [Ещё о проекте](projectMore.md) |
| <a id="name"></a>Имя `u7DevUi/projects/editProject/name` | Новое имя; прежнее останется занятым. | input: { name: string, reason: string } | → Вызывает UC: [Изменить проект](../../u7-dev/company/editProject.md)<br>→ Ведёт на экран: [Проект](projectCard.md), [Дела](projectList.md), [Ещё о проекте](projectMore.md) |
| <a id="result"></a>Результат `u7DevUi/projects/editProject/result` | Что получится в итоге. | input: { result: string, reason: string } | → Вызывает UC: [Изменить проект](../../u7-dev/company/editProject.md)<br>→ Ведёт на экран: [Проект](projectCard.md), [Дела](projectList.md), [Ещё о проекте](projectMore.md) |
| <a id="toProject"></a>К проекту `u7DevUi/projects/editProject/toProject` | Ничего не менять и вернуться на карточку проекта. |  | → Ведёт на экран: [Проект](projectCard.md) |

## Свойства

- `examples`: ordered, own, lifted, closed, stranger, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `order` | "priority" \| "since" \| "due" | нет | Порядок проектов; нет — по приоритету |
| `closed` | boolean | нет | Показывать ли и закрытые проекты; нет — только открытые |
| `projectId` | string (uuid) | да | Идентификатор проекта |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `canEdit` | boolean | нет | Может ли человек менять этот проект; нет — не узнали |
| `project` | object (поля — в Def, отпечаток a725) | нет | Проект сейчас; нет — не прочитать |

### `notes`

```json
[{"name":"changed","label":"Готово, изменил.","description":"Правка записана."},{"name":"same","label":"Так уже и записано.","description":"Новое не отличается от нынешнего."},{"name":"dueNamed","label":"Пока ты писал, срок поменял кто-то другой. Твой не записан: нажми «Изменить» и назови его с причиной.","description":"Срок назвали, а может, и сняли, пока человек называл его впервые."},{"name":"closed","label":"Проект уже закрыт, изменить его нельзя.","description":"Проект закрыли, пока человек писал."},{"name":"projectGone","label":"Проект теперь не у нашей компании, ничего не записано.","description":"Проект передали, пока человек писал."},{"name":"changeUnknown","label":"Не знаю, записалось ли. Подожди полминуты и открой проект снова.","description":"open-polis не ответил: записана ли правка, неизвестно."}]
```
