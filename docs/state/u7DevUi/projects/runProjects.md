<!-- dmg-core docs gen — не править -->

# Ведение проектов

Вид: Сторис (`story`) · id: `u7DevUi/projects/runProjects`

Координатор заводит проект, он же или тот, кто проект ведёт, меняет договорённость.

Код: `platform/ui/src/projects/run-projects/run-projects.story.ts`

## Вход

- Старт: [Новый проект](newProject.md)
- Действие [Когда собирают](daySummaries.md#times) на экране [Итоги дней](daySummaries.md) → [Когда собирают итоги](summaryTimes.md)
- Действие [Все дела](taskCard.md#all) на экране [Задача](taskCard.md) → [Проекты](projectList.md)
- Действие [К цели](taskCard.md#toGoal) на экране [Задача](taskCard.md) → [Цель](goalCard.md)
- Действие [К цели](taskCard.md#toGoal) на экране [Задача](taskCard.md) → [Проект](projectCard.md)
- Действие [К проекту](taskCard.md#toProject) на экране [Задача](taskCard.md) → [Проект](projectCard.md)
- Действие [Когда собирают](weekReports.md#times) на экране [Итоги недель](weekReports.md) → [Когда собирают итоги](summaryTimes.md)
- Действие [Проекты](../reception/aboutCompany.md#projects) на экране [О компании](../reception/aboutCompany.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/haveTask.md#projects) на экране [Хочу заказать](../reception/haveTask.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/lobby.md#projects) на экране [Приёмная](../reception/lobby.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/welcome.md#projects) на экране [Старт](../reception/welcome.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/workWithUs.md#projects) на экране [Работать у нас](../reception/workWithUs.md) → [Проект](projectCard.md)
- Вариант [К проекту](index.md#acceptGoalTask/project) на экране [На мне](../polisTasks/myTasks.md) → [Проект](projectCard.md)
- Вариант [К проекту](index.md#reworkGoalTask/project) на экране [На мне](../polisTasks/myTasks.md) → [Проект](projectCard.md)

## Переходы

- [Что меняем?](editProject.md) → [Проект](projectCard.md) (Заказчик, Срок, Имя, Результат, К проекту), [Проекты](projectList.md) (Заказчик, Срок, Имя, Результат)
- [Цель](goalCard.md) → [Цель](goalCard.md) (Принять, К началу списка, Вернуть, Ещё дела, Открыть дело, К цели), [Все цели](goalList.md) (Все цели), [Проект](projectCard.md) (К проекту), [История изменений](projectHistory.md) (История), [Проекты](projectList.md) (Принять, Все дела, Вернуть), [Задача](taskCard.md) (Открыть дело)
- [Все цели](goalList.md) → [Цель](goalCard.md) (Открыть цель, К цели), [Все цели](goalList.md) (К началу списка, Ещё целей), [Опции](goalOptions.md) (Опции), [Проект](projectCard.md) (К проекту), [Проекты](projectList.md) (Все дела)
- [Опции](goalOptions.md) → [Все цели](goalList.md) (По сроку, Скрыть закрытые, По плану, По приоритету, Показать закрытые)
- [Новый проект](newProject.md) → [Проект](projectCard.md) (Начать), [Проекты](projectList.md) (Начать)
- [Проект](projectCard.md) → [Итоги дней](daySummaries.md) (Итоги дней), [Цель](goalCard.md) (Открыть дело), [Новый проект](newProject.md) (Завести проект), [Проект](projectCard.md) (К началу списка, Ещё целей), [Проекты](projectList.md) (Все дела), [Ещё о проекте](projectMore.md) (Ещё о проекте), [Задача](taskCard.md) (Открыть дело), [Хочу заказать](../reception/haveTask.md) (Хочу заказать)
- [Проекты](projectList.md) → [Новый проект](newProject.md) (Завести проект), [Проект](projectCard.md) (Открыть проект), [Хочу заказать](../reception/haveTask.md) (Хочу заказать)
- [Ещё о проекте](projectMore.md) → [Что меняем?](editProject.md) (Изменить), [Все цели](goalList.md) (Все цели), [Проект](projectCard.md) (К проекту), [История изменений](projectHistory.md) (История), [Проекты](projectList.md) (Все дела), [Опции](projectOptions.md) (Опции), [Работы по датам](projectWork.md) (Работы)
- [Опции](projectOptions.md) → [Проект](projectCard.md) (По сроку, Скрыть закрытые, По приоритету, Показать закрытые, Как заводили), [Когда собирают итоги](summaryTimes.md) (Когда собирают итоги)
- [Когда собирают итоги](summaryTimes.md) → [Когда собирают итоги](summaryTimes.md) (Час итога дня, День и час недели)

## Связи

- → Включает: [Что меняем?](editProject.md), [Цель](goalCard.md), [Все цели](goalList.md), [Опции](goalOptions.md), [Новый проект](newProject.md), [Проект](projectCard.md), [Проекты](projectList.md), [Ещё о проекте](projectMore.md), [Опции](projectOptions.md), [Когда собирают итоги](summaryTimes.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Ведёт в сторис: [Проекты компании](seeProjects.md)

## Свойства

- `callers`: user
- `goal`: чтобы договорённость сразу была там, где её видят заказчик и команда
