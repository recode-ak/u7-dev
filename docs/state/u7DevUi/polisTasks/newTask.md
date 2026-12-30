<!-- dmg-core docs gen — не править -->

# Поставить задачу

Вид: Экран (`screen`) · id: `u7DevUi/polisTasks/newTask`

Поручить одному или предложить нескольким.

## Связи

- → Перехватывает ошибку: `dmg-core/ACCESS_DENIED` (form: true), `dmg-core/REQUEST_CONFLICT`, `dmg-core/SERVICE_UNAVAILABLE` (form: true), [Полис закрыт](../../u7-dev/polis/errors.md#polis/POLIS_CLOSED) (внешний модуль) (form: true), [Полиса нет](../../u7-dev/polis/errors.md#polis/POLIS_NOT_FOUND) (внешний модуль) (form: true), [Полис ведёт другое приложение](../../u7-dev/polis/errors.md#polis/POLIS_OWNER_APP_OTHER) (внешний модуль) (form: true), [Id занят](../../u7-dev/projects/errors.md#task/TASK_ID_TAKEN) (внешний модуль) (form: true), [Не сказано, кому поручить](../../u7-dev/projects/errors.md#task/TASK_PEOPLE_ABSENT) (внешний модуль) (form: true), [Человека нет в полисе](../../u7-dev/projects/errors.md#task/TASK_PERSON_NOT_HERE) (внешний модуль) (form: true)
- → Читает UC: [Участники полиса](../../u7-dev/polis/getParticipants.md) (внешний модуль), [Полис](../../u7-dev/polis/getPolis.md) (внешний модуль), [Список полисов](../../u7-dev/polis/listPolises.md) (внешний модуль)
- ← Включает: [Поставить задачу](giveTask.md)
- ← Ведёт на экран: [Поставить задачу](authoredTasks.md#give), [Поставить задачу](myTasks.md#give)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 6 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="give"></a>Поставить `u7DevUi/polisTasks/newTask/give` | Написать, что сделать, и поставить задачу. | input: { text: string, due: string (date) } | → Вызывает UC: [Поставить задачу](../../u7-dev/projects/createTask.md) (внешний модуль)<br>→ Ведёт на экран: [Поручение](task.md) |
| <a id="leave"></a>В начало `u7DevUi/polisTasks/newTask/leave` | Уйти к началу приложения. |  |  |
| <a id="next"></a>След. » `u7DevUi/polisTasks/newTask/next` | Следующая страница. |  |  |
| <a id="pickPerson"></a>Отметить `u7DevUi/polisTasks/newTask/pickPerson` | Отметить человека или снять отметку. | input: { personId: string (uuid) } |  |
| <a id="pickPolis"></a>Выбрать `u7DevUi/polisTasks/newTask/pickPolis` | Где поставить задачу. | input: { polisId: string (uuid) } |  |
| <a id="previous"></a>« Пред. `u7DevUi/polisTasks/newTask/previous` | Предыдущая страница. |  |  |

## Свойства

- `examples`: where, whom, nowhere

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `polisId` | string (uuid) | нет | Где поставить; нет — выбрать, а единственный — сразу |
| `people` | string (uuid)[] | нет | Кто отмечен; нет — никто |
| `taskId` | string (uuid) | нет | Id будущей задачи; нет — ещё никого не отмечали |
| `page` | integer | нет | Страница с нуля; нет — первая |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `polis` | object (поля — в Def, отпечаток 7efd) | нет | Где ставим; нет — ещё не выбран |
| `polises` | object[] (поля — в Def, отпечаток 54ed) | да | Откуда выбрать; полис уже есть — пусто |
| `people` | object[] (поля — в Def, отпечаток 0277) | да | Люди этой страницы |
| `chosen` | object[] (поля — в Def, отпечаток 0277) | да | Все отмеченные, и с других страниц |
| `page` | integer | да | Страница с нуля |
| `last` | integer | да | Последняя страница |

### `exits`

```json
[{"name":"left","label":"В начало","description":"Человек ушёл к началу."}]
```

### `notes`

```json
[{"name":"given","label":"Задача поставлена.","description":"Новое поручение записано."},{"name":"recorded","label":"Прошлая отправка уже принята.","description":"Ответ потерялся, человек изменил написанное; открыта сама задача."},{"name":"running","label":"Прошлая отправка ещё идёт. Проверь чуть позже, записалась ли.","description":"Первая попытка ещё не закончилась; id задачи прежний."}]
```
