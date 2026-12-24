<!-- dmg-core docs gen — не править -->

# Проекты

Карта графа: что есть и кто с кем связан. Логики внутри узлов (ветвления, порядок проверок), значений (сроки, лимиты), текстов интерфейса, вызовов вне графа (скрипты) и тестов здесь нет — они в коде, путь — строка «Код:».

Вид: UI-модуль (`uiModule`) · id: `u7DevUi/projects`

Показывает, чем компания занята и что уже сделано.

Код: `platform/ui/src/projects/projects.ui-module.ts`

## Состав

| Вид | Узлов |
|---|---|
| Сторис | 1 |
| Экран | 3 |
| Действие экрана | 4 |

## Сторис

| Узел | Описание | Свойства |
|---|---|---|
| [Проекты компании](seeProjects.md) `seeProjects` | Человек смотрит проекты компании, их части и что сделано за неделю. | callers: guest, user; goal: чтобы видеть, где проект, и никого об этом не расспрашивать; start: u7DevUi/projects/projectList |

## Экран

| Узел | Описание | Свойства |
|---|---|---|
| [Проект](projectCard.md) `projectCard` | Результат, заказчик, кто ведёт, срок и части проекта. | examples: going, moved, fresh, completed, stopped, dueDropped, projectSilent |
| [Проекты](projectList.md) `projectList` | Проекты компании: открытые сверху, законченные ниже. | examples: several, noProjects, projectsSilent |
| [Что сделано](projectWork.md) `projectWork` | Сделанное по темам, помехи и время людей и агентов. | examples: busyWeek, manyTopics, quietWeek, notStarted, pastMidnight, freshToday, agentsOnly, workSilent |

## Свойства

- `section`: true
