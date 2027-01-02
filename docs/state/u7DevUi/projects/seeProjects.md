<!-- dmg-core docs gen — не править -->

# Проекты компании

Вид: Сторис (`story`) · id: `u7DevUi/projects/seeProjects`

Человек смотрит проекты компании, цели и задачи внутри них, что сделано за неделю и за день и что меняли.

Код: `platform/ui/src/projects/see-projects/see-projects.story.ts`

## Вход

- Старт: [Проект](projectCard.md)
- Уведомление [Итог дня](daySummary.md), событие [Пора сказать об итоге дня](../../u7-dev/company/events.md#company/summaryAnnounced) → [Итоги дней](daySummaries.md)
- Уведомление [Итог недели](weekReport.md), событие [Пора сказать об итоге недели](../../u7-dev/company/events.md#company/weekAnnounced) → [Итоги дней](daySummaries.md)
- Уведомление [Итог недели](weekReport.md), событие [Пора сказать об итоге недели](../../u7-dev/company/events.md#company/weekAnnounced) → [Итоги недель](weekReports.md)
- Действие [Заказчик](editProject.md#customer) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Заказчик](editProject.md#customer) на экране [Что меняем?](editProject.md) → [Проекты](projectList.md)
- Действие [Срок](editProject.md#due) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Срок](editProject.md#due) на экране [Что меняем?](editProject.md) → [Проекты](projectList.md)
- Действие [Срок](editProject.md#dueAgain) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Срок](editProject.md#dueAgain) на экране [Что меняем?](editProject.md) → [Проекты](projectList.md)
- Действие [Срок](editProject.md#firstDue) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Срок](editProject.md#firstDue) на экране [Что меняем?](editProject.md) → [Проекты](projectList.md)
- Действие [Имя](editProject.md#name) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Имя](editProject.md#name) на экране [Что меняем?](editProject.md) → [Проекты](projectList.md)
- Действие [Результат](editProject.md#result) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Результат](editProject.md#result) на экране [Что меняем?](editProject.md) → [Проекты](projectList.md)
- Действие [К проекту](editProject.md#toProject) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Начать](newProject.md#start) на экране [Новый проект](newProject.md) → [Проект](projectCard.md)
- Действие [Начать](newProject.md#start) на экране [Новый проект](newProject.md) → [Проекты](projectList.md)
- Действие [Проекты](../reception/aboutCompany.md#projects) на экране [О компании](../reception/aboutCompany.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/haveTask.md#projects) на экране [Хочу заказать](../reception/haveTask.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/lobby.md#projects) на экране [Приёмная](../reception/lobby.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/welcome.md#projects) на экране [Старт](../reception/welcome.md) → [Проект](projectCard.md)
- Действие [Проекты](../reception/workWithUs.md#projects) на экране [Работать у нас](../reception/workWithUs.md) → [Проект](projectCard.md)
- Вариант [К проекту](index.md#acceptGoalTask/project) на экране [На мне](../polisTasks/myTasks.md) → [Проект](projectCard.md)
- Вариант [К проекту](index.md#reworkGoalTask/project) на экране [На мне](../polisTasks/myTasks.md) → [Проект](projectCard.md)

## Переходы

- [Итоги дней](daySummaries.md) → [Итоги дней](daySummaries.md) (Итог компании, Итог подразделения, « Раньше, Позже », Итог проекта, На уровень выше), [Итоги внутри](reportParts.md) (Выбрать цель, Выбрать проект), [Когда собирают итоги](summaryTimes.md) (Когда собирают), [Итоги недель](weekReports.md) (По неделям)
- [Цель](goalCard.md) → [Цель](goalCard.md) (Принять, К началу списка, Вернуть, Ещё дела, Открыть дело, К цели), [Все цели](goalList.md) (Все цели), [Проект](projectCard.md) (К проекту), [История изменений](projectHistory.md) (История), [Проекты](projectList.md) (Принять, Все дела, Вернуть), [Задача](taskCard.md) (Открыть дело)
- [Все цели](goalList.md) → [Цель](goalCard.md) (Открыть цель, К цели), [Все цели](goalList.md) (К началу списка, Ещё целей), [Опции](goalOptions.md) (Опции), [Проект](projectCard.md) (К проекту), [Проекты](projectList.md) (Все дела)
- [Опции](goalOptions.md) → [Все цели](goalList.md) (По сроку, Скрыть закрытые, По плану, По приоритету, Показать закрытые)
- [Проект](projectCard.md) → [Итоги дней](daySummaries.md) (Итоги дней), [Цель](goalCard.md) (Открыть дело), [Новый проект](newProject.md) (Завести проект), [Проект](projectCard.md) (К началу списка, Ещё целей), [Проекты](projectList.md) (Все дела), [Ещё о проекте](projectMore.md) (Ещё о проекте), [Задача](taskCard.md) (Открыть дело), [Хочу заказать](../reception/haveTask.md) (Хочу заказать)
- [История изменений](projectHistory.md) → [История изменений](projectHistory.md) (« Пред., След. »)
- [Проекты](projectList.md) → [Новый проект](newProject.md) (Завести проект), [Проект](projectCard.md) (Открыть проект), [Хочу заказать](../reception/haveTask.md) (Хочу заказать)
- [Ещё о проекте](projectMore.md) → [Что меняем?](editProject.md) (Изменить), [Все цели](goalList.md) (Все цели), [Проект](projectCard.md) (К проекту), [История изменений](projectHistory.md) (История), [Проекты](projectList.md) (Все дела), [Опции](projectOptions.md) (Опции), [Работы по датам](projectWork.md) (Работы)
- [Опции](projectOptions.md) → [Проект](projectCard.md) (По сроку, Скрыть закрытые, По приоритету, Показать закрытые, Как заводили), [Когда собирают итоги](summaryTimes.md) (Когда собирают итоги)
- [Работы по датам](projectWork.md) → [Работы по датам](projectWork.md) (Выбрать дни, За неделю, За вчера)
- [Итоги внутри](reportParts.md) → [Итоги дней](daySummaries.md) (Открыть итог), [Итоги недель](weekReports.md) (Открыть итог)
- [Когда собирают итоги](summaryTimes.md) → [Когда собирают итоги](summaryTimes.md) (Час итога дня, День и час недели)
- [Задача](taskCard.md) → [Поручение](../polisTasks/task.md) (Действия), [Цель](goalCard.md) (К цели), [Проект](projectCard.md) (К цели, К проекту), [Проекты](projectList.md) (Все дела)
- [Итоги недель](weekReports.md) → [Итоги дней](daySummaries.md) (По дням), [Итоги внутри](reportParts.md) (Выбрать цель, Выбрать проект), [Когда собирают итоги](summaryTimes.md) (Когда собирают), [Итоги недель](weekReports.md) (Итог компании, Итог подразделения, « Раньше, Позже », Итог проекта, На уровень выше)

## Связи

- → Включает: [Итоги дней](daySummaries.md), [Цель](goalCard.md), [Все цели](goalList.md), [Опции](goalOptions.md), [Проект](projectCard.md), [История изменений](projectHistory.md), [Проекты](projectList.md), [Ещё о проекте](projectMore.md), [Опции](projectOptions.md), [Работы по датам](projectWork.md), [Итоги внутри](reportParts.md), [Когда собирают итоги](summaryTimes.md), [Задача](taskCard.md), [Итоги недель](weekReports.md)
- → Ведёт в сторис: [Поручение](../polisTasks/handleTask.md), [Ведение проектов](runProjects.md), [Обсудить заказ](../reception/discussOrder.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Ведёт в сторис: [Знакомство с компанией](../reception/meetCompany.md)

## Свойства

- `callers`: user
- `goal`: чтобы видеть, где проект, и никого об этом не расспрашивать
