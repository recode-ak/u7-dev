<!-- dmg-core docs gen — не править -->

# Поручение

Вид: Экран (`screen`) · id: `u7DevUi/polisTasks/task`

Что поручено, кому, к какому дню и чем кончилось.

## Связи

- → Перехватывает ошибку: `dmg-core/ACCESS_DENIED`, `dmg-core/SERVICE_UNAVAILABLE` (field: reason), [Полиса нет](../../u7-dev/polis/errors.md#polis/POLIS_NOT_FOUND) (внешний модуль), [Полис ведёт другое приложение](../../u7-dev/polis/errors.md#polis/POLIS_OWNER_APP_OTHER) (внешний модуль), [От задачи уже отказался](../../u7-dev/projects/errors.md#task/TASK_ALREADY_DECLINED) (внешний модуль), [Задача закрыта](../../u7-dev/projects/errors.md#task/TASK_CLOSED) (внешний модуль), [Задачи нет](../../u7-dev/projects/errors.md#task/TASK_NOT_FOUND) (внешний модуль), [Задача приложения](../../u7-dev/projects/errors.md#task/TASK_OF_APP) (внешний модуль), [Задачу уже делают](../../u7-dev/projects/errors.md#task/TASK_TAKEN) (внешний модуль)
- → Читает UC: [Список полисов](../../u7-dev/polis/listPolises.md) (внешний модуль), [Задача](../../u7-dev/projects/getTask.md) (внешний модуль)
- ← Включает: [Поручение](handleTask.md)
- ← Ведёт на экран: [Открыть](authoredTasks.md#open), [Открыть](myTasks.md#open), [Поставить](newTask.md#give)
- ← Ведёт на экран: [Новая задача](taskOpened.md), [Отказ от поручения](taskRefused.md), [Поручение закрыто](taskSettled.md)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 6 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="cancel"></a>Отменить `u7DevUi/polisTasks/task/cancel` | Автор отменяет задачу и говорит почему. | input: { reason: string } | → Вызывает UC: [Отменить задачу](../../u7-dev/projects/cancelTask.md) (внешний модуль) |
| <a id="complete"></a>Выполнено `u7DevUi/polisTasks/task/complete` | Исполнитель закрывает задачу сделанной. | confirm: Задача выполнена?; confirmDescription: Она закроется, открыть её снова нельзя. | → Вызывает UC: [Выполнить задачу](../../u7-dev/projects/completeTask.md) (внешний модуль) |
| <a id="decline"></a>Отказаться `u7DevUi/polisTasks/task/decline` | Отказывается единственный, и задача закрывается. | input: { reason: string } | → Вызывает UC: [Отказаться от задачи](../../u7-dev/projects/declineTask.md) (внешний модуль) |
| <a id="declineListed"></a>Отказаться `u7DevUi/polisTasks/task/declineListed` | Отказывается один из списка, задача ждёт остальных. | input: { reason: string } | → Вызывает UC: [Отказаться от задачи](../../u7-dev/projects/declineTask.md) (внешний модуль) |
| <a id="leave"></a>В начало `u7DevUi/polisTasks/task/leave` | Уйти к началу приложения. |  |  |
| <a id="take"></a>Беру `u7DevUi/polisTasks/task/take` | Человек из списка берёт задачу себе. |  | → Вызывает UC: [Взять задачу](../../u7-dev/projects/takeTask.md) (внешний модуль) |

## Свойства

- `examples`: active, vacant

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `taskId` | string (uuid) | да | Идентификатор задачи |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `text` | string | да | Что сделать |
| `state` | string | да | Состояние словами |
| `facts` | object[] (поля — в Def, отпечаток 5f27) | да | Сведения о задаче, по порядку показа |
| `vacant` | boolean | да | Открыта, а делать некому |
| `does` | boolean | да | Человек её делает |
| `asked` | boolean | да | Человеку предложили, и он не отказался |
| `gave` | boolean | да | Человек её поставил, и она открыта |
| `last` | boolean | да | Откажется — задача закроется: больше она никому не предложена |

### `exits`

```json
[{"name":"left","label":"В начало","description":"Человек ушёл к началу."}]
```

### `notes`

```json
[{"name":"closed","label":"Задачу уже закрыли.","description":"Кто-то закрыл раньше; экран свежий."},{"name":"taken","label":"Задачу уже делают.","description":"Её взяли или поручили раньше; экран свежий."},{"name":"declined","label":"От этой задачи уже был отказ.","description":"Прошлый отказ прошёл; экран свежий."},{"name":"elsewhere","label":"Эту задачу ведут в другом приложении.","description":"Полис ведёт другое приложение: отсюда её не изменить."},{"name":"ofApp","label":"Эту задачу закроет само приложение.","description":"Задачу открыло приложение: люди её не меняют."},{"name":"notYours","label":"Тебе её уже не изменить: задачу передали другим или ты там больше не состоишь.","description":"Права на действие у человека больше нет."}]
```
