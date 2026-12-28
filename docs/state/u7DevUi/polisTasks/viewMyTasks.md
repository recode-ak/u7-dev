<!-- dmg-core docs gen — не править -->

# На мне

Вид: Сторис (`story`) · id: `u7DevUi/polisTasks/viewMyTasks`

Человек разбирает задачи, которые ждут его.

## Вход

- Старт: [На мне](myTasks.md)
- Вход приложения [Бот компании u7-dev](../../index.md#u7DevBot) (`tasks`) → [На мне](myTasks.md)
- Уведомление [Новая задача](taskOpened.md), событие [Задача досталась человеку](../../u7-dev/projects/events.md#task/opened) (внешний модуль) → [На мне](myTasks.md)
- Действие [На мне](../reception/welcome.md#tasks) на экране [Старт](../reception/welcome.md) → [На мне](myTasks.md)

## Переходы

- [На мне](myTasks.md) → [Я поручил](authoredTasks.md) (Я поручил), [Поставить задачу](newTask.md) (Поставить задачу), [Поручение](task.md) (Открыть), [Проект](../projects/projectCard.md) (К проекту)

## Связи

- → Включает: [На мне](myTasks.md)
- → Ведёт в сторис: [Поставить задачу](giveTask.md), [Поручение](handleTask.md), [Я поручил](viewAuthoredTasks.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Ведёт в сторис: [Знакомство с компанией](../reception/meetCompany.md)

## Свойства

- `callers`: user
- `goal`: чтобы не упустить то, что ждёт меня

### `outcomes`

```json
[{"name":"left","label":"В начало","description":"Человек ушёл к началу.","exits":[{"screen":"u7DevUi/polisTasks/myTasks","exit":"left"}],"after":"home"}]
```
