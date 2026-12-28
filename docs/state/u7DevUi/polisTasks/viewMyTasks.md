<!-- dmg-core docs gen — не править -->

# Мои задачи

Вид: Сторис (`story`) · id: `u7DevUi/polisTasks/viewMyTasks`

Человек разбирает задачи, которые ждут его.

## Вход

- Старт: [Мои задачи](myTasks.md)
- Вход приложения [Бот компании u7-dev](../../index.md#u7DevBot) (`tasks`) → [Мои задачи](myTasks.md)
- Уведомление [Новая задача](taskOpened.md), событие [Задача досталась человеку](../../u7-dev/projects/events.md#task/opened) (внешний модуль) → [Мои задачи](myTasks.md)
- Действие [Мои задачи](../reception/welcome.md#tasks) на экране [Старт](../reception/welcome.md) → [Мои задачи](myTasks.md)

## Переходы

- [Мои задачи](myTasks.md) → [Я поручил](authoredTasks.md) (Я поручил), [Поставить задачу](newTask.md) (Поставить задачу), [Поручение](task.md) (Открыть), [Проект](../projects/projectCard.md) (К проекту)

## Связи

- → Включает: [Мои задачи](myTasks.md)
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
