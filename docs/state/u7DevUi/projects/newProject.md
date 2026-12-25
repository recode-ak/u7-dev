<!-- dmg-core docs gen — не править -->

# Новый проект

Вид: Экран (`screen`) · id: `u7DevUi/projects/newProject`

Координатор заводит проект и сам его ведёт.

Код: `platform/ui/src/projects/run-projects/new-project.screen.ts`, `frontend/projects/logic/src/run-projects/new-project.scode.ts`, `frontend/projects/chat/src/run-projects/new-project.view.ts`

## Связи

- → Перехватывает ошибку: `dmg-core/SERVICE_UNAVAILABLE`, [Имя занято](../../u7-dev/projects/errors.md#project/PROJECT_NAME_TAKEN) (внешний модуль) (field: name)
- → Читает UC: [Права на проекты](../../u7-dev/company/getProjectRights.md)
- ← Включает: [Ведение проектов](runProjects.md)
- ← Ведёт на экран: [Завести проект](projectCard.md#start), [Завести проект](projectList.md#start)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 1 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="start"></a>Начать `u7DevUi/projects/newProject/start` | Имя, результат, заказчик и срок по шагам. | input: { name: string, result: string, customer: string, due: string (date) } | → Вызывает UC: [Завести проект](../../u7-dev/company/startProject.md)<br>→ Ведёт на экран: [Проект](projectCard.md), [Проекты](projectList.md) |

## Свойства

- `primary`: start
- `examples`: coordinator, stranger, silent

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `canStart` | boolean | нет | Может ли человек заводить; нет — не узнали |

### `notes`

```json
[{"name":"started","label":"Готово, проект уже видят все. Ведёшь его ты.","description":"Проект записан."},{"name":"startUnknown","label":"Не знаю, записалось ли. Подожди полминуты и открой «Все проекты»: если нового там нет, заведи ещё раз.","description":"open-polis не ответил: записан ли проект, неизвестно."}]
```
