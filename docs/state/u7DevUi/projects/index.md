<!-- dmg-core docs gen — не править -->

# Проекты

Карта графа: что есть и кто с кем связан. Логики внутри узлов (ветвления, порядок проверок), значений (сроки, лимиты), текстов интерфейса, вызовов вне графа (скрипты) и тестов здесь нет — они в коде, путь — строка «Код:».

Вид: UI-модуль (`uiModule`) · id: `u7DevUi/projects`

Показывает, чем компания занята и что уже сделано; координатор заводит и меняет здесь проекты.

Код: `platform/ui/src/projects/projects.ui-module.ts`

## Состав

| Вид | Узлов |
|---|---|
| Сторис | 2 |
| Экран | 6 |
| Действие экрана | 22 |

## Сторис

| Узел | Описание | Свойства |
|---|---|---|
| [Ведение проектов](runProjects.md) `runProjects` | Координатор заводит проект, он же или тот, кто проект ведёт, меняет договорённость. | callers: user; goal: чтобы договорённость сразу была там, где её видят заказчик и команда; start: u7DevUi/projects/newProject |
| [Проекты компании](seeProjects.md) `seeProjects` | Человек смотрит проекты компании, их части, что сделано за неделю и что меняли. | callers: guest, user; goal: чтобы видеть, где проект, и никого об этом не расспрашивать; start: u7DevUi/projects/projectCard |

## Экран

| Узел | Описание | Свойства |
|---|---|---|
| [Что меняем?](editProject.md) `editProject` | Координатор или тот, кто ведёт проект, меняет в нём одно поле. | examples: ordered, own, closed, stranger, silent |
| [Новый проект](newProject.md) `newProject` | Координатор заводит проект и сам его ведёт. | primary: start; examples: coordinator, stranger, silent |
| [Проект](projectCard.md) `projectCard` | Результат, заказчик, кто ведёт, срок и части проекта. | examples: going, mine, moved, fresh, completed, stopped, dueDropped, projectSilent, noProjects, noneForMember, firstToStart |
| [История изменений](projectHistory.md) `projectHistory` | Записи проекта: день, кто, что изменилось и почему. | examples: agreement, parts, wordy, silent |
| [Проекты](projectList.md) `projectList` | Проекты компании: открытые сверху, законченные ниже. | examples: several, noProjects, seenByMember, projectsSilent |
| [Работы по датам](projectWork.md) `projectWork` | Сделанное по темам, помехи и время людей и агентов. | examples: chosenDays, busyWeek, manyTopics, quietWeek, noRecords, pastMidnight, freshToday, agentsOnly, workSilent |

## Свойства

- `section`: true
