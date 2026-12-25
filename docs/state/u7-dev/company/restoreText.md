<!-- dmg-core docs gen — не править -->

# Вернуть прежний текст

Вид: UC (`useCase`) · id: `u7-dev/company/restoreText` · открыт человеку

Руководитель меняет местами текст части и прежний: повтор возвращает как было.

Код: `platform/domain/src/company/company/uc/restore-text.uc.ts`, `backend/company/src/company/uc/restore-text.uc.ts`

## Связи

- → Вызывает UC: [Компания](../polis/getPolis.md) (внешний модуль)
- → Публикует: [Возвращён прежний текст](events.md#company/textRestored)
- → Отказывает ошибкой: [Возвращать нечего: этот текст ещё не меняли](errors.md#company/COMPANY_NOTHING_TO_RESTORE), [Компании нет](../polis/errors.md#polis/POLIS_NOT_FOUND) (внешний модуль)
- → Работает с агрегатом: [Компания](company.md)
- ← Вызывает UC: [Вернуть прежний](../../u7DevUi/reception/textPart.md#restore)

## Свойства

- `type`: command
- `callers`: user
- `policy`: `canEditTexts` — Руководитель компании; отказ: «Править тексты может только руководитель компании.»

### `input`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `companyId` | string (uuid) | да | Идентификатор сущности |
| `part` | "invitation" \| "order" \| "orderContact" \| "work" \| "workContact" \| "howWeWork" | да | Часть «Приёмной» |

### `output`

_Полей нет._
