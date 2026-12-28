<!-- dmg-core docs gen — не править -->

# Поручение закрыто

Вид: Уведомление (`notification`) · id: `u7DevUi/polisTasks/taskSettled`

Поручение выполнили или от него отказались все.

## Получатели

Кому: Тому, кто поручил

из payload события, поля `authorId`

## Связи

- → Ведёт на экран: [Поручение](task.md)
- → Уведомляется событием: [Задача закрыта](../../u7-dev/projects/events.md#task/settled) (внешний модуль)
- → Читает UC: [Задача](../../u7-dev/projects/getTask.md) (внешний модуль)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)

## Свойства

- `examples`: done

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `head` | string | да | Чем кончилось |
| `text` | string | да | Что было поручено |
| `facts` | object[] (поля — в Def, отпечаток 5f27) | да | Сведения о задаче, по порядку показа |

### `linkLabels`

```json
{"u7DevUi/polisTasks/task":"К задаче"}
```
