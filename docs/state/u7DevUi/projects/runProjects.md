<!-- dmg-core docs gen — не править -->

# Ведение проектов

Вид: Сторис (`story`) · id: `u7DevUi/projects/runProjects`

Координатор заводит проект, он же или тот, кто проект ведёт, меняет договорённость.

Код: `platform/ui/src/projects/run-projects/run-projects.story.ts`

## Вход

- Старт: [Новый проект](newProject.md)
- Действие [Когда собирают](daySummaries.md#times) на экране [Итоги дней](daySummaries.md) → [Когда собирают итоги](summaryTimes.md)
- Действие [Когда собирают](weekReports.md#times) на экране [Итоги недель](weekReports.md) → [Когда собирают итоги](summaryTimes.md)
- Действие [Проекты](../reception/aboutCompany.md#projects) на экране [О компании](../reception/aboutCompany.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/haveTask.md#projects) на экране [Хочу заказать](../reception/haveTask.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/lobby.md#projects) на экране [Приёмная](../reception/lobby.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/welcome.md#projects) на экране [Старт](../reception/welcome.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/workWithUs.md#projects) на экране [Работать у нас](../reception/workWithUs.md) → [Проект](projectCard.md)
- Вариант [К проекту](index.md#acceptGoalTask/project) на экране [На мне](../polisTasks/myTasks.md) → [Проект](projectCard.md)
- Вариант [К проекту](index.md#reworkGoalTask/project) на экране [На мне](../polisTasks/myTasks.md) → [Проект](projectCard.md)

## Переходы

- [Что меняем?](editProject.md) → [Проект](projectCard.md) (Заказчик, Срок, Имя, Результат), [Проекты](projectList.md) (Заказчик, Срок, Имя, Результат)
- [Цель](goalCard.md) → [Цель](goalCard.md) (Принять, Вернуть, Цели внутри, След. », К внешней цели, « Пред.), [Все цели](goalList.md) (Все цели), [Опции](goalOptions.md) (Опции), [История изменений](projectHistory.md) (История), [Проекты](projectList.md) (Принять, Вернуть)
- [Все цели](goalList.md) → [Цель](goalCard.md) (Открыть цель)
- [Опции](goalOptions.md) → [Цель](goalCard.md) (По сроку, Скрыть закрытые, По плану, По приоритету, Показать закрытые)
- [Новый проект](newProject.md) → [Проект](projectCard.md) (Начать), [Проекты](projectList.md) (Начать)
- [Проект](projectCard.md) → [Итоги дней](daySummaries.md) (Итоги дней), [Что меняем?](editProject.md) (Изменить), [Цель](goalCard.md) (Цели), [Новый проект](newProject.md) (Завести проект), [Проект](projectCard.md) (След. », « Пред.), [История изменений](projectHistory.md) (История), [Проекты](projectList.md) (Все проекты), [Опции](projectOptions.md) (Опции), [Работы по датам](projectWork.md) (Работы), [Хочу заказать](../reception/haveTask.md) (Хочу заказать)
- [Проекты](projectList.md) → [Новый проект](newProject.md) (Завести проект), [Проект](projectCard.md) (Открыть проект), [Хочу заказать](../reception/haveTask.md) (Хочу заказать)
- [Опции](projectOptions.md) → [Проект](projectCard.md) (По сроку, Скрыть закрытые, По приоритету, Показать закрытые, Как заводили), [Когда собирают итоги](summaryTimes.md) (Когда собирают итоги)
- [Когда собирают итоги](summaryTimes.md) → [Когда собирают итоги](summaryTimes.md) (Час итога дня, День и час недели)

## Связи

- → Включает: [Что меняем?](editProject.md), [Цель](goalCard.md), [Все цели](goalList.md), [Опции](goalOptions.md), [Новый проект](newProject.md), [Проект](projectCard.md), [Проекты](projectList.md), [Опции](projectOptions.md), [Когда собирают итоги](summaryTimes.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Ведёт в сторис: [Проекты компании](seeProjects.md)

## Свойства

- `callers`: user
- `goal`: чтобы договорённость сразу была там, где её видят заказчик и команда
