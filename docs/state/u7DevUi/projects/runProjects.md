<!-- dmg-core docs gen — не править -->

# Ведение проектов

Вид: Сторис (`story`) · id: `u7DevUi/projects/runProjects`

Координатор заводит проект, он же или тот, кто проект ведёт, меняет договорённость.

Код: `platform/ui/src/projects/run-projects/run-projects.story.ts`

## Вход

- Старт: [Новый проект](newProject.md)
- Действие [Проекты](../reception/aboutCompany.md#projects) на экране [О компании](../reception/aboutCompany.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/haveTask.md#projects) на экране [Хочу заказать](../reception/haveTask.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/lobby.md#projects) на экране [Приёмная](../reception/lobby.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/welcome.md#projects) на экране [Старт](../reception/welcome.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/workWithUs.md#projects) на экране [Работать у нас](../reception/workWithUs.md) → [Проект](projectCard.md)
- Вариант [К проекту](index.md#acceptStageTask/project) на экране [Мои задачи](../polisTasks/myTasks.md) → [Проект](projectCard.md)
- Вариант [К проекту](index.md#reworkStageTask/project) на экране [Мои задачи](../polisTasks/myTasks.md) → [Проект](projectCard.md)

## Переходы

- [Что меняем?](editProject.md) → [Проект](projectCard.md) (Заказчик, Срок, Имя, Результат), [Проекты](projectList.md) (Заказчик, Срок, Имя, Результат)
- [Новый проект](newProject.md) → [Проект](projectCard.md) (Начать), [Проекты](projectList.md) (Начать)
- [Проект](projectCard.md) → [Что меняем?](editProject.md) (Изменить), [Новый проект](newProject.md) (Завести проект), [Проект](projectCard.md) (След. », « Пред.), [История изменений](projectHistory.md) (История), [Проекты](projectList.md) (Все проекты), [Опции](projectOptions.md) (Опции), [Работы по датам](projectWork.md) (Работы), [Стадия](stageCard.md) (Стадии), [Хочу заказать](../reception/haveTask.md) (Хочу заказать)
- [Проекты](projectList.md) → [Новый проект](newProject.md) (Завести проект), [Проект](projectCard.md) (Открыть проект), [Хочу заказать](../reception/haveTask.md) (Хочу заказать)
- [Опции](projectOptions.md) → [Проект](projectCard.md) (По сроку, Скрыть закрытые, По приоритету, Показать закрытые, Как заводили)
- [Стадия](stageCard.md) → [Проекты](projectList.md) (Принять, Вернуть), [Стадия](stageCard.md) (Принять, Вернуть, След. », « Пред.), [Все стадии](stageList.md) (Все стадии), [Опции](stageOptions.md) (Опции)
- [Все стадии](stageList.md) → [Стадия](stageCard.md) (Открыть стадию)
- [Опции](stageOptions.md) → [Стадия](stageCard.md) (По сроку, Скрыть принятые, По плану, По приоритету, Показать принятые)

## Связи

- → Включает: [Что меняем?](editProject.md), [Новый проект](newProject.md), [Проект](projectCard.md), [Проекты](projectList.md), [Опции](projectOptions.md), [Стадия](stageCard.md), [Все стадии](stageList.md), [Опции](stageOptions.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Ведёт в сторис: [Проекты компании](seeProjects.md)

## Свойства

- `callers`: user
- `goal`: чтобы договорённость сразу была там, где её видят заказчик и команда
