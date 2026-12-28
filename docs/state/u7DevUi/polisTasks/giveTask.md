<!-- dmg-core docs gen — не править -->

# Поставить задачу

Вид: Сторис (`story`) · id: `u7DevUi/polisTasks/giveTask`

Человек поручает дело одному или предлагает нескольким.

## Вход

- Старт: [Поставить задачу](newTask.md)
- Действие [Поставить задачу](authoredTasks.md#give) на экране [Я поручил](authoredTasks.md) → [Поставить задачу](newTask.md)
- Действие [Поставить задачу](myTasks.md#give) на экране [Мои задачи](myTasks.md) → [Поставить задачу](newTask.md)

## Переходы

- [Поставить задачу](newTask.md) → [Поручение](task.md) (Поставить)

## Связи

- → Включает: [Поставить задачу](newTask.md)
- → Ведёт в сторис: [Поручение](handleTask.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Ведёт в сторис: [Я поручил](viewAuthoredTasks.md), [Мои задачи](viewMyTasks.md)

## Свойства

- `callers`: user
- `goal`: чтобы дело сделал тот, кому его поручили

### `outcomes`

```json
[{"name":"left","label":"В начало","description":"Человек ушёл к началу.","exits":[{"screen":"u7DevUi/polisTasks/newTask","exit":"left"}],"after":"home"}]
```
