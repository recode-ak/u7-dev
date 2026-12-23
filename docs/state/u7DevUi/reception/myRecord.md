<!-- dmg-core docs gen — не править -->

# Что о вас записано

Вид: Экран (`screen`) · id: `u7DevUi/reception/myRecord`

Имя, Telegram, часовой пояс и день записи — всё, что общий список людей хранит о человеке.

Код: `platform/ui/src/reception/meet-company/my-record.screen.ts`, `frontend/reception/logic/src/meet-company/my-record.scode.ts`, `frontend/reception/chat/src/meet-company/my-record.view.ts`

## Связи

- → Перехватывает ошибку: `dmg-core/SERVICE_UNAVAILABLE`
- → Читает UC: [Люди по списку uuid](../../u7-dev/user/getUsersByIds.md) (внешний модуль)
- ← Включает: [Знакомство с компанией](meetCompany.md)
- ← Ведёт на экран: [Что обо мне записано](welcome.md#record)

## Свойства

- `examples`: outsider, member, placeUnknown

### `params`

_Полей нет._

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `name` | string | нет | Имя; нет — человек не назвался |
| `timeZone` | string | нет | Часовой пояс; нет — не задан |
| `since` | integer | да | Время Когда человека записали |
| `place` | "leader" \| "member" \| "none" | нет | Место в компании; нет — сейчас не узнать |
