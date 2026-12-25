<!-- dmg-core docs gen — не править -->

# Проекты компании

Вид: Сторис (`story`) · id: `u7DevUi/projects/seeProjects`

Человек смотрит проекты компании, их части, что сделано за неделю и что меняли.

Код: `platform/ui/src/projects/see-projects/see-projects.story.ts`

## Вход

- Старт: [Проект](projectCard.md)
- Действие [Заказчик](editProject.md#customer) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Срок](editProject.md#due) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Срок](editProject.md#firstDue) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Имя](editProject.md#name) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Результат](editProject.md#result) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Начать](newProject.md#start) на экране [Новый проект](newProject.md) → [Проект](projectCard.md)
- Действие [Начать](newProject.md#start) на экране [Новый проект](newProject.md) → [Проекты](projectList.md)
- Действие [Проекты](../reception/aboutCompany.md#projects) на экране [О компании](../reception/aboutCompany.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/haveTask.md#projects) на экране [Хочу заказать](../reception/haveTask.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/lobby.md#projects) на экране [Приёмная](../reception/lobby.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/welcome.md#projects) на экране [Старт](../reception/welcome.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/workWithUs.md#projects) на экране [Работать у нас](../reception/workWithUs.md) → [Проект](projectCard.md)

## Переходы

- [Проект](projectCard.md) → [Что меняем?](editProject.md) (Изменить), [Новый проект](newProject.md) (Завести проект), [Проект](projectCard.md) (След. », « Пред.), [История изменений](projectHistory.md) (История изменений), [Проекты](projectList.md) (Все проекты), [Работы по датам](projectWork.md) (Работы по датам), [Обсудить заказ](../reception/orderContact.md) (Обсудить заказ)
- [История изменений](projectHistory.md) → [История изменений](projectHistory.md) (« Пред., След. »)
- [Проекты](projectList.md) → [Новый проект](newProject.md) (Завести проект), [Проект](projectCard.md) (Открыть проект), [Обсудить заказ](../reception/orderContact.md) (Обсудить заказ)
- [Работы по датам](projectWork.md) → [Работы по датам](projectWork.md) (Выбрать дни, За неделю, За вчера)

## Связи

- → Включает: [Проект](projectCard.md), [История изменений](projectHistory.md), [Проекты](projectList.md), [Работы по датам](projectWork.md)
- → Ведёт в сторис: [Ведение проектов](runProjects.md), [Обсудить заказ](../reception/discussOrder.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Ведёт в сторис: [Знакомство с компанией](../reception/meetCompany.md)

## Свойства

- `callers`: guest, user
- `goal`: чтобы видеть, где проект, и никого об этом не расспрашивать
