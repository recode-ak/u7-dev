<!-- dmg-core docs gen — не править -->

# Сделано мной

Вид: Экран (`screen`) · id: `u7DevUi/polisReports/myReports`

Записи, которые человек написал сам, в полисах, где приложение — хозяин: за последние 30 дней, новые выше. Поручений и работы с агентом здесь нет.

## Связи

- → Перехватывает ошибку: `dmg-core/SERVICE_REFUSED`, `dmg-core/SERVICE_UNAVAILABLE`
- → Читает UC: [Список полисов](../../u7-dev/polis/listPolises.md) (внешний модуль), [Что сделал человек за дни](../../u7-dev/reports/listPersonReports.md) (внешний модуль)
- ← Открывает экран: [Сделано мной](../../index.md#u7DevBot/enter-done)
- ← Вход: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Включает: [Записать сделанное](recordDone.md)
- ← Ведёт на экран: [К записям](report.md#list), [Сделано мной](../reception/welcome.md#done)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 5 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="leave"></a>В начало `u7DevUi/polisReports/myReports/leave` | Уйти к началу приложения. |  |  |
| <a id="next"></a>След. » `u7DevUi/polisReports/myReports/next` | Следующая страница. |  |  |
| <a id="open"></a>Открыть `u7DevUi/polisReports/myReports/open` | Запись целиком. | input: { reportId: string (uuid) } | → Ведёт на экран: [Запись](report.md) |
| <a id="previous"></a>« Пред. `u7DevUi/polisReports/myReports/previous` | Предыдущая страница. |  |  |
| <a id="write"></a>Записать сделанное `u7DevUi/polisReports/myReports/write` | Новая запись, пока что за сегодня. |  | → Ведёт на экран: [Записать сделанное](newReport.md) |

## Свойства

- `examples`: some, empty

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `page` | integer | нет | Страница с нуля; нет — первая |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `page` | integer | да | Страница с нуля |
| `last` | integer | да | Последняя страница |
| `reports` | object[] (поля — в Def, отпечаток 5cd3) | да | Записи этой страницы |

### `exits`

```json
[{"name":"left","label":"В начало","description":"Человек ушёл к началу."}]
```
