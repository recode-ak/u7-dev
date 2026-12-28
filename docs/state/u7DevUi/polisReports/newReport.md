<!-- dmg-core docs gen — не править -->

# Записать сделанное

Вид: Экран (`screen`) · id: `u7DevUi/polisReports/newReport`

Что человек сделал сам, без поручения: где, когда и что.

## Связи

- → Перехватывает ошибку: `dmg-core/ACCESS_DENIED` (form: true), `dmg-core/REQUEST_CONFLICT`, `dmg-core/SERVICE_UNAVAILABLE` (form: true), [Полиса нет](../../u7-dev/polis/errors.md#polis/POLIS_NOT_FOUND) (внешний модуль) (form: true), [Полис ведёт другое приложение](../../u7-dev/polis/errors.md#polis/POLIS_OWNER_APP_OTHER) (внешний модуль) (form: true), [У проекта свой полис](../../u7-dev/projects/errors.md#project/PROJECT_HAS_OWN_POLIS) (внешний модуль) (form: true), [Проекта нет](../../u7-dev/projects/errors.md#project/PROJECT_NOT_FOUND) (внешний модуль) (form: true), [День позже годного](../../u7-dev/reports/errors.md#report/REPORT_DAY_LATE) (внешний модуль) (form: true), [Отчёт стёрт](../../u7-dev/reports/errors.md#report/REPORT_ERASED) (внешний модуль) (form: true), [Цель стоит в другом полисе](../../u7-dev/reports/errors.md#report/REPORT_GOAL_ELSEWHERE) (внешний модуль) (form: true), [Id занят другим отчётом](../../u7-dev/reports/errors.md#report/REPORT_ID_TAKEN) (внешний модуль) (form: true)
- → Читает UC: [Полис](../../u7-dev/polis/getPolis.md) (внешний модуль), [Участия человека](../../u7-dev/polis/listPersonParticipations.md) (внешний модуль), [Список полисов](../../u7-dev/polis/listPolises.md) (внешний модуль), [Проекты компании](../../u7-dev/projects/listProjects.md) (внешний модуль)
- ← Включает: [Записать сделанное](recordDone.md)
- ← Ведёт на экран: [Записать сделанное](myReports.md#write)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 8 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="leave"></a>В начало `u7DevUi/polisReports/newReport/leave` | Уйти к началу приложения. |  |  |
| <a id="next"></a>След. » `u7DevUi/polisReports/newReport/next` | Следующая страница. |  |  |
| <a id="otherDay"></a>Другой день `u7DevUi/polisReports/newReport/otherDay` | Любой прошедший день. | input: { day: string (date) } |  |
| <a id="otherPlace"></a>Другое место `u7DevUi/polisReports/newReport/otherPlace` | Выбрать полис и цель заново. |  |  |
| <a id="pickDay"></a>Когда `u7DevUi/polisReports/newReport/pickDay` | Сегодня или вчера. | input: { day: string (date) } |  |
| <a id="pickPlace"></a>Выбрать `u7DevUi/polisReports/newReport/pickPlace` | Где сделано: полис, а потом цель в нём. | input: { placeId: string (uuid) } |  |
| <a id="previous"></a>« Пред. `u7DevUi/polisReports/newReport/previous` | Предыдущая страница. |  |  |
| <a id="write"></a>Записать `u7DevUi/polisReports/newReport/write` | Написать, что сделано, и отправить. | input: { text: string } | → Вызывает UC: [Написать отчёт о своей работе](../../u7-dev/reports/writeReport.md) (внешний модуль)<br>→ Ведёт на экран: [Запись](report.md) |

## Свойства

- `examples`: where, ready, nowhere

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `reportId` | string (uuid) | да | Идентификатор будущей записи |
| `day` | string (date) | да | За какой день, ГГГГ-ММ-ДД |
| `polisId` | string (uuid) | нет | Где сделано; нет — выбрать, а единственный — сразу |
| `placeId` | string (uuid) | нет | К чему запись: цель, а id полиса — без цели; нет — выбрать, а целей нет — сразу без цели |
| `page` | integer | нет | Страница с нуля; нет — первая |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `polis` | object (поля — в Def, отпечаток 7efd) | нет | Где сделано; нет — ещё не выбран |
| `place` | object (поля — в Def, отпечаток 63a2) | нет | Место выбрано до конца; нет — ещё выбирают |
| `places` | object[] (поля — в Def, отпечаток 31c0) | да | Из чего выбрать на этой странице; выбрано — пусто |
| `when` | string | да | За какой день, словами |
| `early` | boolean | да | Этот день у человека ещё не наступил |
| `unlisted` | boolean | да | День давний: в «Сделано мной» записи не будет |
| `days` | object[] (поля — в Def, отпечаток 3b06) | да | Сегодня и вчера; место ещё не выбрано — пусто |
| `page` | integer | да | Страница с нуля |
| `last` | integer | да | Последняя страница |

### `exits`

```json
[{"name":"left","label":"В начало","description":"Человек ушёл к началу."}]
```

### `notes`

```json
[{"name":"future","label":"Этот день ещё не наступил, день прежний.","description":"Человек назвал завтра или позже; день не сменился."},{"name":"written","label":"Записано.","description":"Новая запись есть, открыта она сама."},{"name":"recorded","label":"Прошлая отправка уже принята.","description":"Ответ потерялся, человек изменил написанное; открыта сама запись."},{"name":"running","label":"Прошлая отправка ещё идёт. Проверь чуть позже, записалась ли.","description":"Первая попытка ещё не закончилась; id записи прежний."}]
```
