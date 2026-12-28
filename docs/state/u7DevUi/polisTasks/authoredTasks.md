<!-- dmg-core docs gen — не править -->

# Я поручил

Вид: Экран (`screen`) · id: `u7DevUi/polisTasks/authoredTasks`

Поручения человека в полисах, где приложение — хозяин: открытые и закрытые, с исходом.

## Связи

- → Перехватывает ошибку: `dmg-core/SERVICE_REFUSED`, `dmg-core/SERVICE_UNAVAILABLE`
- → Читает UC: [Список полисов](../../u7-dev/polis/listPolises.md) (внешний модуль), [Что человек поручил](../../u7-dev/projects/listAuthoredTasks.md) (внешний модуль)
- ← Открывает экран: [Я поручил](../../index.md#u7DevBot/enter-authored)
- ← Вход: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Включает: [Я поручил](viewAuthoredTasks.md)
- ← Ведёт на экран: [Я поручил](myTasks.md#authored), [Я поручил](../reception/welcome.md#authored)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 5 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="give"></a>Поставить задачу `u7DevUi/polisTasks/authoredTasks/give` | Поручить новое дело. |  | → Ведёт на экран: [Поставить задачу](newTask.md) |
| <a id="leave"></a>В начало `u7DevUi/polisTasks/authoredTasks/leave` | Уйти к началу приложения. |  |  |
| <a id="next"></a>След. » `u7DevUi/polisTasks/authoredTasks/next` | Следующая страница. |  |  |
| <a id="open"></a>Открыть `u7DevUi/polisTasks/authoredTasks/open` | Поручение целиком. | input: { taskId: string (uuid) } | → Ведёт на экран: [Поручение](task.md) |
| <a id="previous"></a>« Пред. `u7DevUi/polisTasks/authoredTasks/previous` | Предыдущая страница. |  |  |

## Свойства

- `examples`: some, empty

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `page` | integer | нет | Страница с нуля; нет — первая |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `opened` | integer | да | Сколько открыто |
| `closed` | integer | да | Сколько закрыто |
| `page` | integer | да | Страница с нуля |
| `last` | integer | да | Последняя страница |
| `tasks` | object[] (поля — в Def, отпечаток d312) | да | Поручения этой страницы |

### `exits`

```json
[{"name":"left","label":"В начало","description":"Человек ушёл к началу."}]
```
