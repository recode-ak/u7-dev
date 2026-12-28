<!-- dmg-core docs gen — не править -->

# Я поручил

Вид: Сторис (`story`) · id: `u7DevUi/polisTasks/viewAuthoredTasks`

Человек смотрит, что стало с его поручениями.

## Вход

- Старт: [Я поручил](authoredTasks.md)
- Вход приложения [Бот компании u7-dev](../../index.md#u7DevBot) (`authored`) → [Я поручил](authoredTasks.md)
- Действие [Я поручил](myTasks.md#authored) на экране [Мои задачи](myTasks.md) → [Я поручил](authoredTasks.md)
- Действие [Я поручил](../reception/welcome.md#authored) на экране [Старт](../reception/welcome.md) → [Я поручил](authoredTasks.md)

## Переходы

- [Я поручил](authoredTasks.md) → [Поставить задачу](newTask.md) (Поставить задачу), [Поручение](task.md) (Открыть)

## Связи

- → Включает: [Я поручил](authoredTasks.md)
- → Ведёт в сторис: [Поставить задачу](giveTask.md), [Поручение](handleTask.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Ведёт в сторис: [Мои задачи](viewMyTasks.md), [Знакомство с компанией](../reception/meetCompany.md)

## Свойства

- `callers`: user
- `goal`: чтобы знать, что из порученного сделано

### `outcomes`

```json
[{"name":"left","label":"В начало","description":"Человек ушёл к началу.","exits":[{"screen":"u7DevUi/polisTasks/authoredTasks","exit":"left"}],"after":"home"}]
```
