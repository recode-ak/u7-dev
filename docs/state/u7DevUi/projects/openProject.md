<!-- dmg-core docs gen — не править -->

# Проект из задачи

Вид: Сторис (`story`) · id: `u7DevUi/projects/openProject`

Человек открывает проект, о цели которого его задача.

Код: `platform/ui/src/projects/open-project/open-project.story.ts`

## Вход

- Старт: [Проект](projectCard.md)
- Действие [Открыть дело](currentDeeds.md#open) на экране [Текущие](currentDeeds.md) → [Проект](projectCard.md)
- Действие [Заказчик](editProject.md#customer) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Срок](editProject.md#due) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Срок](editProject.md#dueAgain) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Срок](editProject.md#firstDue) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Имя](editProject.md#name) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Результат](editProject.md#result) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [К проекту](editProject.md#toProject) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [К цели](goalCard.md#toGoal) на экране [Цель](goalCard.md) → [Проект](projectCard.md)
- Действие [К проекту](goalCard.md#toProject) на экране [Цель](goalCard.md) → [Проект](projectCard.md)
- Действие [К цели](goalList.md#toGoal) на экране [Все цели](goalList.md) → [Проект](projectCard.md)
- Действие [К проекту](goalList.md#toProject) на экране [Все цели](goalList.md) → [Проект](projectCard.md)
- Действие [Начать](newProject.md#start) на экране [Новый проект](newProject.md) → [Проект](projectCard.md)
- Действие [Открыть проект](projectList.md#open) на экране [Дела](projectList.md) → [Проект](projectCard.md)
- Действие [К проекту](projectMore.md#toProject) на экране [Ещё о проекте](projectMore.md) → [Проект](projectCard.md)
- Действие [К цели](taskCard.md#toGoal) на экране [Задача](taskCard.md) → [Проект](projectCard.md)
- Действие [К проекту](taskCard.md#toProject) на экране [Задача](taskCard.md) → [Проект](projectCard.md)
- Действие [К цели](wholeTree.md#toGoal) на экране [Всё дерево](wholeTree.md) → [Проект](projectCard.md)
- Действие [К проекту](wholeTree.md#toProject) на экране [Всё дерево](wholeTree.md) → [Проект](projectCard.md)
- Вариант [К проекту](index.md#acceptGoalTask/project) на экране [На мне](../polisTasks/myTasks.md) → [Проект](projectCard.md)
- Вариант [К проекту](index.md#reworkGoalTask/project) на экране [На мне](../polisTasks/myTasks.md) → [Проект](projectCard.md)

## Переходы

- [Проект](projectCard.md) → [Текущие](currentDeeds.md) (К «Текущим»), [Итоги дней](daySummaries.md) (Итоги дней), [Цель](goalCard.md) (Открыть дело), [Новый проект](newProject.md) (Завести проект), [Проект](projectCard.md) (К началу списка, Ещё целей), [Дела](projectList.md) (Все дела), [Ещё о проекте](projectMore.md) (Ещё о проекте), [Задача](taskCard.md) (Открыть дело), [Всё дерево](wholeTree.md) (Всё дерево), [Хочу заказать](../reception/haveTask.md) (Хочу заказать)

## Связи

- → Включает: [Проект](projectCard.md)
- → Ведёт в сторис: [Дела компании](seeProjects.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)

## Свойства

- `callers`: user
- `goal`: чтобы, решая о цели, видеть весь проект и чего он ждёт
