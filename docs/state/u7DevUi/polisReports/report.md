<!-- dmg-core docs gen — не править -->

# Запись

Вид: Экран (`screen`) · id: `u7DevUi/polisReports/report`

Что человек записал о сделанном: за какой день, где и что.

## Связи

- → Перехватывает ошибку: `dmg-core/ACCESS_DENIED`, `dmg-core/REQUEST_CONFLICT`, `dmg-core/SERVICE_UNAVAILABLE` (form: true), [Отчёт стёрт](../../u7-dev/reports/errors.md#report/REPORT_ERASED) (внешний модуль), [Ничего не изменилось](../../u7-dev/reports/errors.md#report/REPORT_NOTHING_CHANGED) (внешний модуль), [Отчёта нет](../../u7-dev/reports/errors.md#report/REPORT_NOT_FOUND) (внешний модуль)
- → Читает UC: [Список полисов](../../u7-dev/polis/listPolises.md) (внешний модуль), [Что сделал человек за дни](../../u7-dev/reports/listPersonReports.md) (внешний модуль)
- ← Включает: [Записать сделанное](recordDone.md)
- ← Ведёт на экран: [Открыть](myReports.md#open), [Записать](newReport.md#write)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 4 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="erase"></a>Стереть `u7DevUi/polisReports/report/erase` | Убрать слова, и прежние тоже; след остаётся. | confirm: Стереть запись?; confirmDescription: Текст не вернуть, и прежний тоже. Останется след: за какой день, где и что запись стёрта. В собранном итоге дня пересказ останется | → Вызывает UC: [Стереть отчёт](../../u7-dev/reports/eraseReport.md) (внешний модуль) |
| <a id="leave"></a>В начало `u7DevUi/polisReports/report/leave` | Уйти к началу приложения. |  |  |
| <a id="list"></a>К записям `u7DevUi/polisReports/report/list` | Все свои записи. | back: true | → Ведёт на экран: [Сделано мной](myReports.md) |
| <a id="revise"></a>Исправить текст `u7DevUi/polisReports/report/revise` | Написать иначе, прежние слова остаются в polis. | input: { text: string } | → Вызывает UC: [Исправить отчёт](../../u7-dev/reports/reviseReport.md) (внешний модуль) |

## Свойства

- `examples`: some, erased

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `reportId` | string (uuid) | да | Идентификатор записи |
| `day` | string (date) | да | День записи, ГГГГ-ММ-ДД: одной записи операции не отдают |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `when` | string | да | За какой день, словами |
| `where` | string | да | Полис и цель словами |
| `words` | string | нет | Что сделано; нет — запись стёрта |

### `exits`

```json
[{"name":"left","label":"В начало","description":"Человек ушёл к началу."}]
```

### `notes`

```json
[{"name":"erased","label":"Запись уже стёрли.","description":"Стёрта в другом окне; экран свежий."},{"name":"same","label":"Запись уже такая.","description":"Прислан тот же текст, или прошлая правка прошла."},{"name":"notYours","label":"Исправить и стереть запись может только тот, кто её написал.","description":"Записал её кто-то другой."},{"name":"recorded","label":"Прошлая отправка уже принята.","description":"Ответ потерялся, человек изменил текст; на экране записанный."},{"name":"running","label":"Прошлая отправка ещё идёт. Проверь чуть позже, записалась ли.","description":"Первая попытка с тем же текстом ещё не закончилась."},{"name":"lost","label":"Ответ на «Стереть» не пришёл. Если запись ещё на месте, повтори.","description":"polis не ответил на стирание: прошло ли, неизвестно."}]
```
