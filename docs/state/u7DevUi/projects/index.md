<!-- dmg-core docs gen — не править -->

# Дела

Карта графа: что есть и кто с кем связан. Логики внутри узлов (ветвления, порядок проверок), значений (сроки, лимиты), текстов интерфейса, вызовов вне графа (скрипты) и тестов здесь нет — они в коде, путь — строка «Код:».

Вид: UI-модуль (`uiModule`) · id: `u7DevUi/projects`

Показывает, чем компания занята и что уже сделано; координатор заводит и меняет здесь проекты.

Код: `platform/ui/src/projects/projects.ui-module.ts`

## Состав

| Вид | Узлов |
|---|---|
| Сторис | 3 |
| Экран | 19 |
| Уведомление | 2 |
| Действие экрана | 110 |
| Вклад | 2 |
| Вариант вклада | 5 |

## Сторис

| Узел | Описание | Свойства |
|---|---|---|
| [Проект из задачи](openProject.md) `openProject` | Человек открывает проект, о цели которого его задача. | callers: user; goal: чтобы, решая о цели, видеть весь проект и чего он ждёт; start: u7DevUi/projects/projectCard |
| [Ведение проектов](runProjects.md) `runProjects` | Координатор заводит проект, он же или тот, кто проект ведёт, меняет договорённость. | callers: user; goal: чтобы договорённость сразу была там, где её видят заказчик и команда; start: u7DevUi/projects/newProject |
| [Дела компании](seeProjects.md) `seeProjects` | Человек смотрит проекты компании, цели и задачи внутри них, что сделано за неделю и за день и что меняли. | callers: user; goal: чтобы видеть, где проект, и никого об этом не расспрашивать; start: u7DevUi/projects/projectList |

## Экран

| Узел | Описание | Свойства |
|---|---|---|
| [Текущие](currentDeeds.md) `currentDeeds` | Открытые цели и задачи компании вне проектов, давние первыми. | examples: several, nextPage, none, silent |
| [Итоги дней](daySummaries.md) `daySummaries` | Итог одного дня — что сделано, кто, что мешает, срок и сколько принято; соседние дни листают. | examples: project, company, listed, twice, oldest, newest, first, quiet, unknownTime, silent, goalTasks, agentLeft, agentTopics, accepted, acceptedEarlier, goalTopics, yours, submitted, nested, ownCompany, currentLeft, unknownStep, companyDeeds, insideProject, insideGoal, insideDepartment, insideUpper, innerProjects, missing, noData |
| [Что меняем?](editProject.md) `editProject` | Координатор или тот, кто ведёт проект, меняет в нём одно поле. | examples: ordered, own, lifted, closed, stranger, silent |
| [Цель](goalCard.md) `goalCard` | Что обещали, что готово, какие цели и задачи внутри; принимающий принимает или возвращает. | examples: toDecide, own, seen, byAgent, byAgentUnknown, returned, withGoals, decideMany, lastPage, unread, inside, inCurrent, accepted, done, unfinished, none, silent |
| [Все цели](goalList.md) `goalList` | Цели прямо внутри проекта или цели и что с каждой. | examples: several, nextPage, inGoal, inCurrent, hidden, none, silent |
| [Опции](goalOptions.md) `goalOptions` | В каком порядке показывать цели и видны ли закрытые. | examples: usual, changed |
| [Новый проект](newProject.md) `newProject` | Координатор заводит проект и сам его ведёт. | primary: start; examples: coordinator, stranger, silent |
| [Проект](projectCard.md) `projectCard` | Результат, заказчик, кто ведёт, срок, открытые цели и задачи со словом, чей ход. | examples: going, firstPage, nextPage, moved, fresh, outside, outsideDone, outsideStopped, allDone, completed, stopped, dueDropped, goalsSilent, tasksSilent, projectSilent, noProjects, noneForMember, firstToStart |
| [История изменений](projectHistory.md) `projectHistory` | Записи проекта или цели: день, кто, что изменилось и почему. | examples: agreement, goal, byAgent, goalClosed, parts, wordy, silent |
| [Дела](projectList.md) `projectList` | Кого ждут дела, что есть вне проектов и проекты компании со счётом целей; закрытые — когда их включили или открытых нет. | examples: several, awaited, oneAwaited, partly, placesSilent, withClosed, nextPage, noProjects, seenByMember, silent, projectsSilent |
| [Ещё о проекте](projectMore.md) `projectMore` | Отсюда смотрят работы, историю и все цели, меняют проект. | examples: mine, others, outside, silent |
| [Опции](projectOptions.md) `projectOptions` | В каком порядке показывать проекты и видны ли закрытые. | examples: usual, changed |
| [Работы по датам](projectWork.md) `projectWork` | Сделанное по темам, помехи и время людей и агентов. | examples: chosenDays, busyWeek, manyTopics, namedAsGoal, quietWeek, noRecords, pastMidnight, freshToday, agentsOnly, workSilent |
| [Итоги внутри](reportParts.md) `reportParts` | Проекты или цели из открытого итога; за каждой строкой — её итог за тот же день или ту же неделю. | examples: projects, goals, week, none, silent |
| [Когда собирают итоги](summaryTimes.md) `summaryTimes` | Во сколько собирают итог дня, в какой день и час — итог недели; организатор меняет их здесь. | examples: organizer, member, gathering, unknownRight, silent |
| [Задача](taskCard.md) `taskCard` | Где стоит задача, кто её делает, кто и когда поставил. | examples: offered, mine, given, seen, deep, inProject, inCurrent, deepInCurrent, apart, closed, unread, gone, silent |
| [Кого ждут дела](waitingDeeds.md) `waitingDeeds` | Сданные цели и ничьи задачи всей компании: что ждёт читателя, что никто не взял, что примут другие. | examples: several, nextPage, none, goalsSilent, tasksSilent, placesSilent, silent |
| [Итоги недель](weekReports.md) `weekReports` | Итог одной недели — о компании, проекте или цели: что сделано, что стоит и что мешает; соседние недели листают. | examples: company, project, companyDeeds, projectDeeds, goalDeeds, quietDeeds, rowless, insideDepartment, insideUpper, innerProjects, missing, countOnly, waiting, gathering, quiet, noData, untold, recordsOnly, empty, silent |
| [Всё дерево](wholeTree.md) `wholeTree` | Открытые цели и задачи проекта на любой глубине, по плану и с номерами. | examples: threeSteps, nextPage, outside, none, completed, outsideStopped, projectSilent, projectSilentEmpty, goalsSilent, tasksSilent, silent |

## Уведомление

| Узел | Описание | Свойства |
|---|---|---|
| [Итог дня](daySummary.md) `daySummary` | Что сделано в компании за день и что мешает. | audience: Организаторам компании, и руководителю; examples: usual, blocked, clear, deeds, unread |
| [Итог недели](weekReport.md) `weekReport` | Что сделано за неделю по проектам компании и что мешает. | audience: Организаторам компании, и руководителю; examples: usual, carried, deeds, unread |

## Вклад

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="acceptGoalTask"></a>Принять цель `u7DevUi/projects/acceptGoalTask` | Сданная цель ждёт решения того, кто её принимает. | key: projects.acceptGoal; data: { projectId: string (uuid), topId: string (uuid), project: string, name: string, ordered: boolean, result: string, check: string, ready: string, where: string, agentFor: string, agentForUnknown: true }; examples: byPerson, byAgent, byAgentUnknown | → Вкладывает в место: [Вид задачи](../polisTasks/index.md#taskKind)<br>→ Читает UC: [Права на проекты](../../u7-dev/company/getProjectRights.md), [Проект](../../u7-dev/projects/getProject.md) (внешний модуль) |
| <a id="reworkGoalTask"></a>Доделать цель `u7DevUi/projects/reworkGoalTask` | Цель вернули: тому, кто её ведёт, — что доделать. | key: projects.reworkGoal; data: { topId: string (uuid), project: string, name: string, remark: string } | → Вкладывает в место: [Вид задачи](../polisTasks/index.md#taskKind)<br>→ Читает UC: [Проект](../../u7-dev/projects/getProject.md) (внешний модуль) |

## Вариант вклада

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="acceptGoalTask/accept"></a>Принять `u7DevUi/projects/acceptGoalTask/accept` | Кто проверил, не спрашиваем: заказчика нет или назван принимающий. | input: { words: string }; confirm: Принять цель?; confirmDescription: Отменить приёмку нельзя: доделка будет новой целью.; kind: press; effect: цель принята, отменить нельзя; done: Готово, цель «{name}» принята. | → Перехватывает ошибку: `dmg-core/ACCESS_DENIED`, `dmg-core/SERVICE_UNAVAILABLE`, [Проект закрыт](../../u7-dev/projects/errors.md#project/PROJECT_CLOSED) (внешний модуль), [Вложенная цель не в том состоянии](../../u7-dev/projects/errors.md#project/PROJECT_GOAL_WRONG_STATE) (внешний модуль), [Внутри дела ещё открыто](../../u7-dev/projects/errors.md#project/PROJECT_INSIDE_OPEN) (внешний модуль), [Проекта нет](../../u7-dev/projects/errors.md#project/PROJECT_NOT_FOUND) (внешний модуль), [Цель верхняя](../../u7-dev/projects/errors.md#project/PROJECT_NOT_NESTED) (внешний модуль)<br>→ Вызывает UC: [Принять цель](../../u7-dev/company/acceptGoal.md) |
| <a id="acceptGoalTask/acceptOrdered"></a>Принять `u7DevUi/projects/acceptGoalTask/acceptOrdered` | Проект на заказ: ещё и кто проверил. | input: { basis: "customer" \| "own", words: string }; confirm: Принять цель?; confirmDescription: Отменить приёмку нельзя: доделка будет новой целью.; kind: press; effect: цель принята, отменить нельзя; done: Готово, цель «{name}» принята. | → Перехватывает ошибку: `dmg-core/ACCESS_DENIED`, `dmg-core/SERVICE_UNAVAILABLE`, [Принимающий говорит сам](../../u7-dev/projects/errors.md#project/PROJECT_ACCEPTOR_DECIDES) (внешний модуль), [Проект закрыт](../../u7-dev/projects/errors.md#project/PROJECT_CLOSED) (внешний модуль), [У проекта нет заказчика](../../u7-dev/projects/errors.md#project/PROJECT_CUSTOMER_ABSENT) (внешний модуль), [Вложенная цель не в том состоянии](../../u7-dev/projects/errors.md#project/PROJECT_GOAL_WRONG_STATE) (внешний модуль), [Внутри дела ещё открыто](../../u7-dev/projects/errors.md#project/PROJECT_INSIDE_OPEN) (внешний модуль), [Проекта нет](../../u7-dev/projects/errors.md#project/PROJECT_NOT_FOUND) (внешний модуль), [Цель верхняя](../../u7-dev/projects/errors.md#project/PROJECT_NOT_NESTED) (внешний модуль)<br>→ Вызывает UC: [Принять цель](../../u7-dev/company/acceptGoal.md) |
| <a id="acceptGoalTask/giveBack"></a>Вернуть `u7DevUi/projects/acceptGoalTask/giveBack` | Не готово: цель снова в работе. | input: { words: string }; kind: press; effect: цель снова в работе; done: Готово, цель «{name}» снова в работе. | → Перехватывает ошибку: `dmg-core/ACCESS_DENIED`, `dmg-core/SERVICE_UNAVAILABLE`, [Проект закрыт](../../u7-dev/projects/errors.md#project/PROJECT_CLOSED) (внешний модуль), [Вложенная цель не в том состоянии](../../u7-dev/projects/errors.md#project/PROJECT_GOAL_WRONG_STATE) (внешний модуль), [Проекта нет](../../u7-dev/projects/errors.md#project/PROJECT_NOT_FOUND) (внешний модуль), [Цель верхняя](../../u7-dev/projects/errors.md#project/PROJECT_NOT_NESTED) (внешний модуль)<br>→ Вызывает UC: [Вернуть цель](../../u7-dev/company/returnGoal.md) |
| <a id="acceptGoalTask/project"></a>К проекту `u7DevUi/projects/acceptGoalTask/project` | Карточка проекта, где эта цель. | kind: go; effect: посмотреть проект целиком | → Ведёт на экран: [Проект](projectCard.md) |
| <a id="reworkGoalTask/project"></a>К проекту `u7DevUi/projects/reworkGoalTask/project` | Карточка проекта, где эта цель. | kind: go; effect: посмотреть проект целиком | → Ведёт на экран: [Проект](projectCard.md) |
