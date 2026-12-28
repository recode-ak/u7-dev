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
| Экран | 10 |
| Действие экрана | 43 |
| Вклад | 2 |
| Вариант вклада | 5 |

## Сторис

| Узел | Описание | Свойства |
|---|---|---|
| [Ведение проектов](runProjects.md) `runProjects` | Координатор заводит проект, он же или тот, кто проект ведёт, меняет договорённость. | callers: user; goal: чтобы договорённость сразу была там, где её видят заказчик и команда; start: u7DevUi/projects/newProject |
| [Проекты компании](seeProjects.md) `seeProjects` | Человек смотрит проекты компании, их стадии, что сделано за неделю и что меняли. | callers: user; goal: чтобы видеть, где проект, и никого об этом не расспрашивать; start: u7DevUi/projects/projectCard |

## Экран

| Узел | Описание | Свойства |
|---|---|---|
| [Что меняем?](editProject.md) `editProject` | Координатор или тот, кто ведёт проект, меняет в нём одно поле. | examples: ordered, own, lifted, closed, stranger, silent |
| [Новый проект](newProject.md) `newProject` | Координатор заводит проект и сам его ведёт. | primary: start; examples: coordinator, stranger, silent |
| [Проект](projectCard.md) `projectCard` | Результат, заказчик, кто ведёт, срок и сколько стадий принято. | examples: going, mine, moved, fresh, completed, stopped, dueDropped, projectSilent, noProjects, noneForMember, firstToStart |
| [История изменений](projectHistory.md) `projectHistory` | Записи проекта: день, кто, что изменилось и почему. | examples: agreement, parts, wordy, silent |
| [Проекты](projectList.md) `projectList` | Все проекты компании, и закрытые тоже. | examples: several, noProjects, seenByMember, projectsSilent |
| [Опции](projectOptions.md) `projectOptions` | В каком порядке листать проекты и показывать ли закрытые. | examples: usual, changed |
| [Работы по датам](projectWork.md) `projectWork` | Сделанное по темам, помехи и время людей и агентов. | examples: chosenDays, busyWeek, manyTopics, quietWeek, noRecords, pastMidnight, freshToday, agentsOnly, workSilent |
| [Стадия](stageCard.md) `stageCard` | Что обещали, что готово и где посмотреть; координатор принимает или возвращает. | examples: toDecide, own, seen, returned, accepted, unfinished, allAccepted, none, silent |
| [Все стадии](stageList.md) `stageList` | Стадии проекта и что с каждой. | examples: several, none, silent |
| [Опции](stageOptions.md) `stageOptions` | В каком порядке листать стадии и показывать ли принятые. | examples: usual, changed |

## Вклад

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="acceptStageTask"></a>Принять стадию `u7DevUi/projects/acceptStageTask` | Сданная стадия ждёт решения того, кто её принимает. | key: projects.acceptStage; data: { projectId: string (uuid), project: string, ordered: boolean, stage: integer, name: string, result: string, check: string, ready: string, where: string } | → Вкладывает в место: [Вид задачи](../polisTasks/index.md#taskKind)<br>→ Читает UC: [Права на проекты](../../u7-dev/company/getProjectRights.md), [Проект](../../u7-dev/projects/getProject.md) (внешний модуль) |
| <a id="reworkStageTask"></a>Доделать стадию `u7DevUi/projects/reworkStageTask` | Стадию вернули: менеджеру проекта — что доделать. | key: projects.reworkStage; data: { projectId: string (uuid), project: string, name: string, remark: string } | → Вкладывает в место: [Вид задачи](../polisTasks/index.md#taskKind)<br>→ Читает UC: [Проект](../../u7-dev/projects/getProject.md) (внешний модуль) |

## Вариант вклада

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="acceptStageTask/accept"></a>Принять `u7DevUi/projects/acceptStageTask/accept` | Кто проверил, не спрашиваем: заказчика нет или назван принимающий. | input: { words: string }; confirm: Принять стадию?; confirmDescription: Отменить приёмку нельзя: доделка будет новой стадией.; kind: press; effect: стадия принята, отменить нельзя; done: Готово, стадия «{name}» принята. | → Перехватывает ошибку: `dmg-core/ACCESS_DENIED`, `dmg-core/SERVICE_UNAVAILABLE`, [Проект закрыт](../../u7-dev/projects/errors.md#project/PROJECT_CLOSED) (внешний модуль), [Проекта нет](../../u7-dev/projects/errors.md#project/PROJECT_NOT_FOUND) (внешний модуль), [Стадии нет](../../u7-dev/projects/errors.md#project/PROJECT_STAGE_NOT_FOUND) (внешний модуль), [Стадия не в том состоянии](../../u7-dev/projects/errors.md#project/PROJECT_STAGE_WRONG_STATE) (внешний модуль)<br>→ Вызывает UC: [Принять стадию](../../u7-dev/company/acceptStage.md) |
| <a id="acceptStageTask/acceptOrdered"></a>Принять `u7DevUi/projects/acceptStageTask/acceptOrdered` | Проект на заказ: ещё и кто проверил. | input: { basis: "customer" \| "own", words: string }; confirm: Принять стадию?; confirmDescription: Отменить приёмку нельзя: доделка будет новой стадией.; kind: press; effect: стадия принята, отменить нельзя; done: Готово, стадия «{name}» принята. | → Перехватывает ошибку: `dmg-core/ACCESS_DENIED`, `dmg-core/SERVICE_UNAVAILABLE`, [Принимающий говорит сам](../../u7-dev/projects/errors.md#project/PROJECT_ACCEPTOR_DECIDES) (внешний модуль), [Проект закрыт](../../u7-dev/projects/errors.md#project/PROJECT_CLOSED) (внешний модуль), [У проекта нет заказчика](../../u7-dev/projects/errors.md#project/PROJECT_CUSTOMER_ABSENT) (внешний модуль), [Проекта нет](../../u7-dev/projects/errors.md#project/PROJECT_NOT_FOUND) (внешний модуль), [Стадии нет](../../u7-dev/projects/errors.md#project/PROJECT_STAGE_NOT_FOUND) (внешний модуль), [Стадия не в том состоянии](../../u7-dev/projects/errors.md#project/PROJECT_STAGE_WRONG_STATE) (внешний модуль)<br>→ Вызывает UC: [Принять стадию](../../u7-dev/company/acceptStage.md) |
| <a id="acceptStageTask/giveBack"></a>Вернуть `u7DevUi/projects/acceptStageTask/giveBack` | Не готово: стадия снова в работе. | input: { words: string }; kind: press; effect: стадия снова в работе; done: Готово, стадия «{name}» снова в работе. | → Перехватывает ошибку: `dmg-core/ACCESS_DENIED`, `dmg-core/SERVICE_UNAVAILABLE`, [Проект закрыт](../../u7-dev/projects/errors.md#project/PROJECT_CLOSED) (внешний модуль), [Проекта нет](../../u7-dev/projects/errors.md#project/PROJECT_NOT_FOUND) (внешний модуль), [Стадии нет](../../u7-dev/projects/errors.md#project/PROJECT_STAGE_NOT_FOUND) (внешний модуль), [Стадия не в том состоянии](../../u7-dev/projects/errors.md#project/PROJECT_STAGE_WRONG_STATE) (внешний модуль)<br>→ Вызывает UC: [Вернуть стадию](../../u7-dev/company/returnStage.md) |
| <a id="acceptStageTask/project"></a>К проекту `u7DevUi/projects/acceptStageTask/project` | Карточка проекта, где эта стадия. | kind: go; effect: посмотреть проект целиком | → Ведёт на экран: [Проект](projectCard.md) |
| <a id="reworkStageTask/project"></a>К проекту `u7DevUi/projects/reworkStageTask/project` | Карточка проекта, где эта стадия. | kind: go; effect: посмотреть проект целиком | → Ведёт на экран: [Проект](projectCard.md) |
