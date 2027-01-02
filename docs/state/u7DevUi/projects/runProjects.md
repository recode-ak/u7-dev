<!-- dmg-core docs gen — не править -->

# Ведение проектов

Вид: Сторис (`story`) · id: `u7DevUi/projects/runProjects`

Координатор заводит проект, он же или тот, кто проект ведёт, меняет договорённость.

Код: `platform/ui/src/projects/run-projects/run-projects.story.ts`

## Вход

- Старт: [Новый проект](newProject.md)
- Действие [Все дела](closedDeeds.md#all) на экране [Закрытые](closedDeeds.md) → [Дела](projectList.md)
- Действие [Открыть дело](closedDeeds.md#open) на экране [Закрытые](closedDeeds.md) → [Цель](goalCard.md)
- Действие [К цели](closedDeeds.md#toGoal) на экране [Закрытые](closedDeeds.md) → [Цель](goalCard.md)
- Действие [К цели](closedDeeds.md#toGoal) на экране [Закрытые](closedDeeds.md) → [Проект](projectCard.md)
- Действие [К проекту](closedDeeds.md#toProject) на экране [Закрытые](closedDeeds.md) → [Проект](projectCard.md)
- Действие [Все дела](currentDeeds.md#all) на экране [Текущие](currentDeeds.md) → [Дела](projectList.md)
- Действие [Открыть дело](currentDeeds.md#open) на экране [Текущие](currentDeeds.md) → [Цель](goalCard.md)
- Действие [Открыть дело](currentDeeds.md#open) на экране [Текущие](currentDeeds.md) → [Проект](projectCard.md)
- Действие [Когда собирают](daySummaries.md#times) на экране [Итоги дней](daySummaries.md) → [Когда собирают итоги](summaryTimes.md)
- Действие [Все дела](taskCard.md#all) на экране [Задача](taskCard.md) → [Дела](projectList.md)
- Действие [К цели](taskCard.md#toGoal) на экране [Задача](taskCard.md) → [Цель](goalCard.md)
- Действие [К цели](taskCard.md#toGoal) на экране [Задача](taskCard.md) → [Проект](projectCard.md)
- Действие [К проекту](taskCard.md#toProject) на экране [Задача](taskCard.md) → [Проект](projectCard.md)
- Действие [Все дела](waitingDeeds.md#all) на экране [Кого ждут дела](waitingDeeds.md) → [Дела](projectList.md)
- Действие [Открыть дело](waitingDeeds.md#open) на экране [Кого ждут дела](waitingDeeds.md) → [Цель](goalCard.md)
- Действие [Когда собирают](weekReports.md#times) на экране [Итоги недель](weekReports.md) → [Когда собирают итоги](summaryTimes.md)
- Действие [Дела](../reception/aboutCompany.md#projects) на экране [О компании](../reception/aboutCompany.md) → [Дела](projectList.md)
- Действие [Дела](../reception/haveTask.md#projects) на экране [Хочу заказать](../reception/haveTask.md) → [Дела](projectList.md)
- Действие [Дела](../reception/lobby.md#projects) на экране [Приёмная](../reception/lobby.md) → [Дела](projectList.md)
- Действие [Дела](../reception/welcome.md#projects) на экране [Старт](../reception/welcome.md) → [Дела](projectList.md)
- Действие [Дела](../reception/workWithUs.md#projects) на экране [Работать у нас](../reception/workWithUs.md) → [Дела](projectList.md)
- Вариант [К проекту](index.md#acceptGoalTask/project) на экране [На мне](../polisTasks/myTasks.md) → [Проект](projectCard.md)
- Вариант [К проекту](index.md#reworkGoalTask/project) на экране [На мне](../polisTasks/myTasks.md) → [Проект](projectCard.md)

## Переходы

- [Что меняем?](editProject.md) → [Проект](projectCard.md) (Заказчик, Срок, Имя, Результат, К проекту), [Дела](projectList.md) (Заказчик, Срок, Имя, Результат), [Ещё о проекте](projectMore.md) (Заказчик, Срок, Имя, Результат)
- [Цель](goalCard.md) → [Закрытые](closedDeeds.md) (Закрытые), [Цель](goalCard.md) (Принять, К началу списка, Вернуть, Ещё дела, Открыть дело, К цели), [Проект](projectCard.md) (К цели, К проекту), [История изменений](projectHistory.md) (История), [Дела](projectList.md) (Принять, Все дела, Вернуть), [Задача](taskCard.md) (Открыть дело)
- [Все цели](goalList.md) → [Цель](goalCard.md) (Открыть цель, К цели), [Все цели](goalList.md) (К началу списка, Ещё целей), [Опции](goalOptions.md) (Опции), [Проект](projectCard.md) (К цели, К проекту), [Дела](projectList.md) (Все дела)
- [Опции](goalOptions.md) → [Все цели](goalList.md) (По сроку, Скрыть закрытые, По плану, По приоритету, Показать закрытые)
- [Новый проект](newProject.md) → [Проект](projectCard.md) (Начать), [Дела](projectList.md) (Начать)
- [Проект](projectCard.md) → [Закрытые](closedDeeds.md) (Закрытые), [Текущие](currentDeeds.md) (К «Текущим»), [Цель](goalCard.md) (Открыть дело), [Новый проект](newProject.md) (Завести проект), [Проект](projectCard.md) (К началу списка, Ещё дела), [Дела](projectList.md) (Все дела), [Ещё о проекте](projectMore.md) (Ещё о проекте), [Задача](taskCard.md) (Открыть дело), [Хочу заказать](../reception/haveTask.md) (Хочу заказать)
- [Дела](projectList.md) → [Текущие](currentDeeds.md) (Открыть дело), [Цель](goalCard.md) (Открыть дело), [Новый проект](newProject.md) (Завести проект), [Проект](projectCard.md) (Открыть дело), [Дела](projectList.md) (К началу списка, Ещё дела), [Опции](projectOptions.md) (Опции), [Задача](taskCard.md) (Открыть дело), [Кого ждут дела](waitingDeeds.md) (Кого ждут дела), [Хочу заказать](../reception/haveTask.md) (Хочу заказать)
- [Ещё о проекте](projectMore.md) → [Итоги дней](daySummaries.md) (Итоги дней), [Что меняем?](editProject.md) (Изменить), [Все цели](goalList.md) (Все цели), [Проект](projectCard.md) (К проекту), [История изменений](projectHistory.md) (История), [Дела](projectList.md) (Все дела), [Работы по датам](projectWork.md) (Работы)
- [Опции](projectOptions.md) → [Дела](projectList.md) (По сроку, Скрыть закрытые, По приоритету, Показать закрытые, Как заводили), [Когда собирают итоги](summaryTimes.md) (Когда собирают итоги)
- [Когда собирают итоги](summaryTimes.md) → [Когда собирают итоги](summaryTimes.md) (Час итога дня, День и час недели)

## Связи

- → Включает: [Что меняем?](editProject.md), [Цель](goalCard.md), [Все цели](goalList.md), [Опции](goalOptions.md), [Новый проект](newProject.md), [Проект](projectCard.md), [Дела](projectList.md), [Ещё о проекте](projectMore.md), [Опции](projectOptions.md), [Когда собирают итоги](summaryTimes.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Ведёт в сторис: [Дела компании](seeProjects.md)

## Свойства

- `callers`: user
- `goal`: чтобы договорённость сразу была там, где её видят заказчик и команда
