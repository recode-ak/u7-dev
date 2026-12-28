<!-- dmg-core docs gen — не править -->

# Отказ от поручения

Вид: Уведомление (`notification`) · id: `u7DevUi/polisTasks/taskRefused`

Один из списка отказался, задача ждёт остальных.

## Получатели

Кому: Тому, кто поручил

из payload события, поля `authorId`

## Связи

- → Ведёт на экран: [Поручение](task.md)
- → Уведомляется событием: [От поручения отказался один из списка](../../u7-dev/projects/events.md#task/refused) (внешний модуль)
- → Читает UC: [Задача](../../u7-dev/projects/getTask.md) (внешний модуль)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)

## Свойства

- `examples`: one

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `text` | string | да | Что было поручено |
| `who` | string | да | Кто отказался |

### `linkLabels`

```json
{"u7DevUi/polisTasks/task":"К задаче"}
```
