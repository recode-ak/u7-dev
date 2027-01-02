<!-- dmg-core docs gen — не править -->

# Поручение

Вид: Сторис (`story`) · id: `u7DevUi/polisTasks/handleTask`

Человек смотрит поручение и решает: взять, выполнить, отказаться, отменить.

## Вход

- Старт: [Поручение](task.md)
- Уведомление [Новая задача](taskOpened.md), событие [Задача досталась человеку](../../u7-dev/projects/events.md#task/opened) (внешний модуль) → [Поручение](task.md)
- Уведомление [Отказ от поручения](taskRefused.md), событие [От поручения отказался один из списка](../../u7-dev/projects/events.md#task/refused) (внешний модуль) → [Поручение](task.md)
- Уведомление [Поручение закрыто](taskSettled.md), событие [Задача закрыта](../../u7-dev/projects/events.md#task/settled) (внешний модуль) → [Поручение](task.md)
- Действие [Открыть](authoredTasks.md#open) на экране [Я поручил](authoredTasks.md) → [Поручение](task.md)
- Действие [Открыть](myTasks.md#open) на экране [На мне](myTasks.md) → [Поручение](task.md)
- Действие [Поставить](newTask.md#give) на экране [Поставить задачу](newTask.md) → [Поручение](task.md)
- Действие [Действия](../projects/taskCard.md#act) на экране [Задача](../projects/taskCard.md) → [Поручение](task.md)

## Связи

- → Включает: [Поручение](task.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Ведёт в сторис: [Поставить задачу](giveTask.md), [Я поручил](viewAuthoredTasks.md), [На мне](viewMyTasks.md), [Проекты компании](../projects/seeProjects.md)

## Свойства

- `callers`: user
- `goal`: чтобы дело сдвинулось и это видели все

### `outcomes`

```json
[{"name":"left","label":"В начало","description":"Человек ушёл к началу.","exits":[{"screen":"u7DevUi/polisTasks/task","exit":"left"}],"after":"home"}]
```
