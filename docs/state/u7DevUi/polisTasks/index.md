<!-- dmg-core docs gen — не править -->

# Задачи

Карта графа: что есть и кто с кем связан. Логики внутри узлов (ветвления, порядок проверок), значений (сроки, лимиты), текстов интерфейса, вызовов вне графа (скрипты) и тестов здесь нет — они в коде, путь — строка «Код:».

Вид: UI-модуль (`uiModule`) · id: `u7DevUi/polisTasks`

Что ждёт человека, что он поручил и уведомления о том и другом.

## Состав

| Вид | Узлов |
|---|---|
| Сторис | 4 |
| Экран | 4 |
| Уведомление | 3 |
| Действие экрана | 27 |
| Место | 1 |

## Сторис

| Узел | Описание | Свойства |
|---|---|---|
| [Поставить задачу](giveTask.md) `giveTask` | Человек поручает дело одному или предлагает нескольким. | callers: user; goal: чтобы дело сделал тот, кому его поручили; start: u7DevUi/polisTasks/newTask |
| [Поручение](handleTask.md) `handleTask` | Человек смотрит поручение и решает: взять, выполнить, отказаться, отменить. | callers: user; goal: чтобы дело сдвинулось и это видели все; start: u7DevUi/polisTasks/task |
| [Я поручил](viewAuthoredTasks.md) `viewAuthoredTasks` | Человек смотрит, что стало с его поручениями. | callers: user; goal: чтобы знать, что из порученного сделано; start: u7DevUi/polisTasks/authoredTasks |
| [На мне](viewMyTasks.md) `viewMyTasks` | Человек разбирает задачи, которые ждут его. | callers: user; goal: чтобы не упустить то, что ждёт меня; start: u7DevUi/polisTasks/myTasks |

## Экран

| Узел | Описание | Свойства |
|---|---|---|
| [Я поручил](authoredTasks.md) `authoredTasks` | Поручения человека в полисах, где приложение — хозяин: открытые и закрытые, с исходом. | examples: some, empty |
| [На мне](myTasks.md) `myTasks` | Что ждёт человека: задачи приложения и поручения в полисах, где оно хозяин. | examples: case, errand, offered, gone, empty |
| [Поставить задачу](newTask.md) `newTask` | Поручить одному или предложить нескольким. | examples: where, whom, nowhere |
| [Поручение](task.md) `task` | Что поручено, кому, к какому дню и чем кончилось. | examples: active, vacant, done |

## Уведомление

| Узел | Описание | Свойства |
|---|---|---|
| [Новая задача](taskOpened.md) `taskOpened` | Человеку досталось поручение или задача приложения. | audience: Тому, кому досталась задача; examples: errand, case |
| [Отказ от поручения](taskRefused.md) `taskRefused` | Один из списка отказался, задача ждёт остальных. | audience: Тому, кто поручил; examples: one |
| [Поручение закрыто](taskSettled.md) `taskSettled` | Поручение выполнили или от него отказались все. | audience: Тому, кто поручил; examples: done |

## Место

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="taskKind"></a>Вид задачи `u7DevUi/polisTasks/taskKind` | Карточка задачи приложения на экране «На мне». | given: { key: string, refs: object, since: integer, expiresAt: integer }; take: {  }; variants: any | ← Ставит место: [На мне](myTasks.md) (at: card.case), [Новая задача](taskOpened.md) (at: case)<br>← Вкладывает в место: [Принять стадию](../projects/index.md#acceptStageTask), [Доделать стадию](../projects/index.md#reworkStageTask) |

## Свойства

- `section`: true
- `suppliedBy`: open-polis
