<!-- dmg-core docs gen — не править -->

# Изменить текст

Вид: UC (`useCase`) · id: `u7-dev/company/editText` · открыт человеку

Руководитель записывает новый текст части «Приёмной»: люди видят его сразу.

Код: `platform/domain/src/company/company/uc/edit-text.uc.ts`, `backend/company/src/company/uc/edit-text.uc.ts`

## Связи

- → Вызывает UC: [Компания](../polis/getPolis.md) (внешний модуль)
- → Публикует: [Текст изменён](events.md#company/textEdited)
- → Отказывает ошибкой: [Не похоже на номер: нужен плюс и цифры, например +70000000000](errors.md#company/COMPANY_BAD_PHONE), [Компании нет](../polis/errors.md#polis/POLIS_NOT_FOUND) (внешний модуль)
- → Работает с агрегатом: [Компания](company.md)
- ← Вызывает UC: [Изменить](../../u7DevUi/reception/textPart.md#edit), [Изменить](../../u7DevUi/reception/textPart.md#editPhone)

## Свойства

- `type`: command
- `callers`: user
- `policy`: `canEditTexts` — Руководитель компании; отказ: «Править тексты может только руководитель компании.»

### `input`

| Поле | Тип | Обязательное | Описание | Метка |
|---|---|---|---|---|
| `companyId` | string (uuid) | да | Идентификатор сущности |  |
| `part` | "invitation" \| "phone" \| "replyTime" \| "order" \| "work" \| "howWeWork" | да | Часть «Приёмной» |  |
| `text` | string | да | Текст | чувствительное |

### `output`

_Полей нет._
