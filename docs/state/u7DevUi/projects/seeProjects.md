<!-- dmg-core docs gen — не править -->

# Дела компании

Вид: Сторис (`story`) · id: `u7DevUi/projects/seeProjects`

Человек смотрит проекты компании, цели и задачи внутри них, что сделано за неделю и за день и что меняли.

Код: `platform/ui/src/projects/see-projects/see-projects.story.ts`

## Вход

- Старт: [Дела](projectList.md)
- Уведомление [Итог дня](daySummary.md), событие [Пора сказать об итоге дня](../../u7-dev/company/events.md#company/summaryAnnounced) → [Итоги дней](daySummaries.md)
- Уведомление [Итог недели](weekReport.md), событие [Пора сказать об итоге недели](../../u7-dev/company/events.md#company/weekAnnounced) → [Итоги дней](daySummaries.md)
- Уведомление [Итог недели](weekReport.md), событие [Пора сказать об итоге недели](../../u7-dev/company/events.md#company/weekAnnounced) → [Итоги недель](weekReports.md)
- Действие [Заказчик](editProject.md#customer) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Заказчик](editProject.md#customer) на экране [Что меняем?](editProject.md) → [Дела](projectList.md)
- Действие [Заказчик](editProject.md#customer) на экране [Что меняем?](editProject.md) → [Ещё о проекте](projectMore.md)
- Действие [Срок](editProject.md#due) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Срок](editProject.md#due) на экране [Что меняем?](editProject.md) → [Дела](projectList.md)
- Действие [Срок](editProject.md#due) на экране [Что меняем?](editProject.md) → [Ещё о проекте](projectMore.md)
- Действие [Срок](editProject.md#dueAgain) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Срок](editProject.md#dueAgain) на экране [Что меняем?](editProject.md) → [Дела](projectList.md)
- Действие [Срок](editProject.md#dueAgain) на экране [Что меняем?](editProject.md) → [Ещё о проекте](projectMore.md)
- Действие [Срок](editProject.md#firstDue) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Срок](editProject.md#firstDue) на экране [Что меняем?](editProject.md) → [Дела](projectList.md)
- Действие [Срок](editProject.md#firstDue) на экране [Что меняем?](editProject.md) → [Ещё о проекте](projectMore.md)
- Действие [Имя](editProject.md#name) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Имя](editProject.md#name) на экране [Что меняем?](editProject.md) → [Дела](projectList.md)
- Действие [Имя](editProject.md#name) на экране [Что меняем?](editProject.md) → [Ещё о проекте](projectMore.md)
- Действие [Результат](editProject.md#result) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Результат](editProject.md#result) на экране [Что меняем?](editProject.md) → [Дела](projectList.md)
- Действие [Результат](editProject.md#result) на экране [Что меняем?](editProject.md) → [Ещё о проекте](projectMore.md)
- Действие [К проекту](editProject.md#toProject) на экране [Что меняем?](editProject.md) → [Проект](projectCard.md)
- Действие [Начать](newProject.md#start) на экране [Новый проект](newProject.md) → [Проект](projectCard.md)
- Действие [Начать](newProject.md#start) на экране [Новый проект](newProject.md) → [Дела](projectList.md)
- Действие [Дела](../reception/aboutCompany.md#projects) на экране [О компании](../reception/aboutCompany.md) → [Дела](projectList.md)
- Действие [Дела](../reception/haveTask.md#projects) на экране [Хочу заказать](../reception/haveTask.md) → [Дела](projectList.md)
- Действие [Дела](../reception/lobby.md#projects) на экране [Приёмная](../reception/lobby.md) → [Дела](projectList.md)
- Действие [Дела](../reception/welcome.md#projects) на экране [Старт](../reception/welcome.md) → [Дела](projectList.md)
- Действие [Дела](../reception/workWithUs.md#projects) на экране [Работать у нас](../reception/workWithUs.md) → [Дела](projectList.md)
- Вариант [К проекту](index.md#acceptGoalTask/project) на экране [На мне](../polisTasks/myTasks.md) → [Проект](projectCard.md)
- Вариант [К проекту](index.md#reworkGoalTask/project) на экране [На мне](../polisTasks/myTasks.md) → [Проект](projectCard.md)

## Переходы

- [Закрытые](closedDeeds.md) → [Закрытые](closedDeeds.md) (К началу списка, Ещё дела), [Цель](goalCard.md) (Открыть дело, К цели), [Проект](projectCard.md) (К цели, К проекту), [Дела](projectList.md) (Все дела), [Задача](taskCard.md) (Открыть дело)
- [Текущие](currentDeeds.md) → [Текущие](currentDeeds.md) (К началу списка, Ещё дела), [Цель](goalCard.md) (Открыть дело), [Проект](projectCard.md) (Открыть дело), [Дела](projectList.md) (Все дела), [Задача](taskCard.md) (Открыть дело)
- [Итоги дней](daySummaries.md) → [Текущие](currentDeeds.md) (Текущие), [Итоги дней](daySummaries.md) (Итог компании, Итог подразделения, « Раньше, Позже », Итог проекта, На уровень выше), [Итоги внутри](reportParts.md) (Выбрать цель, Выбрать проект), [Когда собирают итоги](summaryTimes.md) (Когда собирают), [Итоги недель](weekReports.md) (По неделям)
- [Цель](goalCard.md) → [Закрытые](closedDeeds.md) (Закрытые), [Цель](goalCard.md) (Принять, К началу списка, Вернуть, Ещё дела, Открыть дело, К цели), [Проект](projectCard.md) (К цели, К проекту), [История изменений](projectHistory.md) (История), [Дела](projectList.md) (Принять, Все дела, Вернуть), [Задача](taskCard.md) (Открыть дело)
- [Все цели](goalList.md) → [Цель](goalCard.md) (Открыть цель, К цели), [Все цели](goalList.md) (К началу списка, Ещё целей), [Опции](goalOptions.md) (Опции), [Проект](projectCard.md) (К цели, К проекту), [Дела](projectList.md) (Все дела)
- [Опции](goalOptions.md) → [Все цели](goalList.md) (По сроку, Скрыть закрытые, По плану, По приоритету, Показать закрытые)
- [Проект](projectCard.md) → [Закрытые](closedDeeds.md) (Закрытые), [Текущие](currentDeeds.md) (К «Текущим»), [Цель](goalCard.md) (Открыть дело), [Новый проект](newProject.md) (Завести проект), [Проект](projectCard.md) (К началу списка, Ещё дела), [Дела](projectList.md) (Все дела), [Ещё о проекте](projectMore.md) (Ещё о проекте), [Задача](taskCard.md) (Открыть дело), [Хочу заказать](../reception/haveTask.md) (Хочу заказать)
- [История изменений](projectHistory.md) → [История изменений](projectHistory.md) (« Пред., След. »)
- [Дела](projectList.md) → [Текущие](currentDeeds.md) (Открыть дело), [Цель](goalCard.md) (Открыть дело), [Новый проект](newProject.md) (Завести проект), [Проект](projectCard.md) (Открыть дело), [Дела](projectList.md) (К началу списка, Ещё дела), [Опции](projectOptions.md) (Опции), [Задача](taskCard.md) (Открыть дело), [Кого ждут дела](waitingDeeds.md) (Кого ждут дела), [Хочу заказать](../reception/haveTask.md) (Хочу заказать)
- [Ещё о проекте](projectMore.md) → [Итоги дней](daySummaries.md) (Итоги дней), [Что меняем?](editProject.md) (Изменить), [Все цели](goalList.md) (Все цели), [Проект](projectCard.md) (К проекту), [История изменений](projectHistory.md) (История), [Дела](projectList.md) (Все дела), [Работы по датам](projectWork.md) (Работы)
- [Опции](projectOptions.md) → [Дела](projectList.md) (По сроку, Скрыть закрытые, По приоритету, Показать закрытые, Как заводили), [Когда собирают итоги](summaryTimes.md) (Когда собирают итоги)
- [Работы по датам](projectWork.md) → [Работы по датам](projectWork.md) (Выбрать дни, За неделю, За вчера)
- [Итоги внутри](reportParts.md) → [Итоги дней](daySummaries.md) (Открыть итог), [Итоги недель](weekReports.md) (Открыть итог)
- [Когда собирают итоги](summaryTimes.md) → [Когда собирают итоги](summaryTimes.md) (Час итога дня, День и час недели)
- [Задача](taskCard.md) → [Поручение](../polisTasks/task.md) (Действия), [Текущие](currentDeeds.md) (К «Текущим»), [Цель](goalCard.md) (К цели), [Проект](projectCard.md) (К цели, К проекту), [Дела](projectList.md) (Все дела)
- [Кого ждут дела](waitingDeeds.md) → [Цель](goalCard.md) (Открыть дело), [Дела](projectList.md) (Все дела), [Задача](taskCard.md) (Открыть дело), [Кого ждут дела](waitingDeeds.md) (К началу списка, Ещё дела)
- [Итоги недель](weekReports.md) → [Текущие](currentDeeds.md) (Текущие), [Итоги дней](daySummaries.md) (По дням), [Итоги внутри](reportParts.md) (Выбрать цель, Выбрать проект), [Когда собирают итоги](summaryTimes.md) (Когда собирают), [Итоги недель](weekReports.md) (Итог компании, Итог подразделения, « Раньше, Позже », Итог проекта, На уровень выше)

## Связи

- → Включает: [Закрытые](closedDeeds.md), [Текущие](currentDeeds.md), [Итоги дней](daySummaries.md), [Цель](goalCard.md), [Все цели](goalList.md), [Опции](goalOptions.md), [Проект](projectCard.md), [История изменений](projectHistory.md), [Дела](projectList.md), [Ещё о проекте](projectMore.md), [Опции](projectOptions.md), [Работы по датам](projectWork.md), [Итоги внутри](reportParts.md), [Когда собирают итоги](summaryTimes.md), [Задача](taskCard.md), [Кого ждут дела](waitingDeeds.md), [Итоги недель](weekReports.md)
- → Ведёт в сторис: [Поручение](../polisTasks/handleTask.md), [Ведение проектов](runProjects.md), [Обсудить заказ](../reception/discussOrder.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Ведёт в сторис: [Проект из задачи](openProject.md), [Знакомство с компанией](../reception/meetCompany.md)

## Свойства

- `callers`: user
- `goal`: чтобы видеть, где проект, и никого об этом не расспрашивать
