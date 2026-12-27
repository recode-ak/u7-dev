<!-- dmg-core docs gen — не править -->

# Изменить запись о компании

Вид: UC (`useCase`) · id: `u7-dev/company/editRecord` · открыт человеку

Руководитель меняет описание компании или слова о том, как у нас получают Голос. Записывает open-polis, прежнее остаётся в его истории.

Код: `platform/domain/src/company/company/uc/edit-record.uc.ts`, `backend/company/src/company/uc/edit-record.uc.ts`

## Связи

- → Вызывает UC: [Изменить описание компании](../polis/describePolis.md) (внешний модуль), [Полис](../polis/getPolis.md) (внешний модуль), [Записать путь к голосу](../polis/setVoicePath.md) (внешний модуль)
- → Отказывает ошибкой: [Сейчас не записать, и ничего не записано. Попробуй ещё раз чуть позже.](errors.md#company/COMPANY_NOT_SENT), [Полис закрыт](../polis/errors.md#polis/POLIS_CLOSED) (внешний модуль), [Описание уже такое](../polis/errors.md#polis/POLIS_DESCRIPTION_SAME) (внешний модуль), [Полиса нет](../polis/errors.md#polis/POLIS_NOT_FOUND) (внешний модуль), [Полис ведёт другое приложение](../polis/errors.md#polis/POLIS_OWNER_APP_OTHER) (внешний модуль), [Путь к голосу уже такой](../polis/errors.md#polis/POLIS_VOICE_PATH_SAME) (внешний модуль)
- → Работает с агрегатом: [Компания](company.md)
- ← Вызывает UC: [Изменить](../../u7DevUi/reception/companyRecord.md#edit)

## Свойства

- `type`: command
- `callers`: user
- `policy`: `canEditTexts` — Руководитель компании; отказ: «Править тексты может только руководитель компании.»

### `input`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `companyId` | string (uuid) | да | Идентификатор сущности |
| `part` | "description" \| "voicePath" | да | Запись о компании |
| `text` | string | да | Новый текст |

### `output`

_Полей нет._
