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

## Переходы

- [Что меняем?](editProject.md) → [Проект](projectCard.md) (Заказчик, Срок, Имя, Результат)
- [Новый проект](newProject.md) → [Проект](projectCard.md) (Начать), [Проекты](projectList.md) (Начать)
- [Проект](projectCard.md) → [Что меняем?](editProject.md) (Изменить), [Новый проект](newProject.md) (Завести проект), [Проект](projectCard.md) (След. », « Пред.), [История изменений](projectHistory.md) (История изменений), [Проекты](projectList.md) (Все проекты), [Работы по датам](projectWork.md) (Работы по датам), [Обсудить заказ](../reception/orderContact.md) (Обсудить заказ)
- [Проекты](projectList.md) → [Новый проект](newProject.md) (Завести проект), [Проект](projectCard.md) (Открыть проект), [Обсудить заказ](../reception/orderContact.md) (Обсудить заказ)

## Связи

- → Включает: [Что меняем?](editProject.md), [Новый проект](newProject.md), [Проект](projectCard.md), [Проекты](projectList.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Ведёт в сторис: [Проекты компании](seeProjects.md)

## Свойства

- `callers`: user
- `goal`: чтобы договорённость сразу была там, где её видят заказчик и команда
