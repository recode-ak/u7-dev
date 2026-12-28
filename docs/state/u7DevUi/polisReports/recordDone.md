<!-- dmg-core docs gen — не править -->

# Записать сделанное

Вид: Сторис (`story`) · id: `u7DevUi/polisReports/recordDone`

Человек сам пишет, что сделал без поручения, видит свои записи, исправляет и стирает.

## Вход

- Старт: [Сделано мной](myReports.md)
- Вход приложения [Бот компании u7-dev](../../index.md#u7DevBot) (`done`) → [Сделано мной](myReports.md)
- Действие [Сделано мной](../reception/welcome.md#done) на экране [Старт](../reception/welcome.md) → [Сделано мной](myReports.md)

## Переходы

- [Сделано мной](myReports.md) → [Записать сделанное](newReport.md) (Записать сделанное), [Запись](report.md) (Открыть)
- [Записать сделанное](newReport.md) → [Запись](report.md) (Записать)
- [Запись](report.md) → [Сделано мной](myReports.md) (К записям)

## Связи

- → Включает: [Сделано мной](myReports.md), [Записать сделанное](newReport.md), [Запись](report.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Ведёт в сторис: [Знакомство с компанией](../reception/meetCompany.md)

## Свойства

- `callers`: user
- `goal`: чтобы сделанное видели все, даже если его никто не поручал

### `outcomes`

```json
[{"name":"left","label":"В начало","description":"Человек ушёл к началу.","exits":[{"screen":"u7DevUi/polisReports/myReports","exit":"left"},{"screen":"u7DevUi/polisReports/newReport","exit":"left"},{"screen":"u7DevUi/polisReports/report","exit":"left"}],"after":"home"}]
```
