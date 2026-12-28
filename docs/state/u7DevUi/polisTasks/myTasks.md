<!-- dmg-core docs gen — не править -->

# На мне

Вид: Экран (`screen`) · id: `u7DevUi/polisTasks/myTasks`

Что ждёт человека: задачи приложения и поручения в полисах, где оно хозяин.

## Связи

- → Перехватывает ошибку: `dmg-core/SERVICE_REFUSED`, `dmg-core/SERVICE_UNAVAILABLE`
- → Ставит место: [Вид задачи](index.md#taskKind) (at: card.case)
- → Читает UC: [Список полисов](../../u7-dev/polis/listPolises.md) (внешний модуль), [Задачи человека](../../u7-dev/projects/listPersonTasks.md) (внешний модуль)
- ← Открывает экран: [На мне](../../index.md#u7DevBot/enter-tasks)
- ← Вход: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Включает: [На мне](viewMyTasks.md)
- ← Ведёт на экран: [На мне](../reception/welcome.md#tasks)
- ← Ведёт на экран: [Новая задача](taskOpened.md)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 7 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="all"></a>На мне `u7DevUi/polisTasks/myTasks/all` | Задачи по ссылке нет — к остальным. |  |  |
| <a id="authored"></a>Я поручил `u7DevUi/polisTasks/myTasks/authored` | Что человек поручил другим. |  | → Ведёт на экран: [Я поручил](authoredTasks.md) |
| <a id="give"></a>Поставить задачу `u7DevUi/polisTasks/myTasks/give` | Поручить новое дело. |  | → Ведёт на экран: [Поставить задачу](newTask.md) |
| <a id="leave"></a>В начало `u7DevUi/polisTasks/myTasks/leave` | Уйти к началу приложения. | back: true |  |
| <a id="next"></a>След. » `u7DevUi/polisTasks/myTasks/next` | Следующая задача. |  |  |
| <a id="open"></a>Открыть `u7DevUi/polisTasks/myTasks/open` | Поручение целиком и что с ним можно сделать. |  | → Ведёт на экран: [Поручение](task.md) |
| <a id="previous"></a>« Пред. `u7DevUi/polisTasks/myTasks/previous` | Предыдущая задача. |  |  |

## Свойства

- `examples`: case, errand, offered, gone, empty

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `page` | integer | нет | Страница с нуля; нет — первая |
| `task` | string (uuid) | нет | Открыть на этой задаче; её уже нет — так и сказать, другую не показывать |
| `kind` | string | нет | Открыть на задаче этого вида; нужен и `key` |
| `key` | string | нет | Ключ задачи этого вида |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `total` | integer | да | Сколько задач в показе |
| `page` | integer | да | Номер показанной с нуля |
| `gone` | boolean | да | Задачи, на которую вела ссылка, уже нет |
| `more` | boolean | да | Есть и не вошедшие в показ |
| `card` | object \| object (поля — в Def, отпечаток 89ed) | нет | Задача; нет — ничего не ждёт |

### `exits`

```json
[{"name":"left","label":"В начало","description":"Человек ушёл к началу."}]
```
