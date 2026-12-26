<!-- dmg-core docs gen — не править -->

# Запись о компании

Вид: Экран (`screen`) · id: `u7DevUi/reception/companyRecord`

Руководитель смотрит описание компании или слова о Голосе и меняет их.

Код: `platform/ui/src/reception/edit-texts/company-record.screen.ts`, `frontend/reception/logic/src/edit-texts/company-record.scode.ts`, `frontend/reception/chat/src/edit-texts/company-record.view.ts`

## Связи

- → Перехватывает ошибку: `dmg-core/SERVICE_UNAVAILABLE`, [Описание уже такое](../../u7-dev/polis/errors.md#polis/POLIS_DESCRIPTION_SAME) (внешний модуль), [Путь к голосу уже такой](../../u7-dev/polis/errors.md#polis/POLIS_VOICE_PATH_SAME) (внешний модуль)
- → Читает UC: [Тексты компании](../../u7-dev/company/getCompanyTexts.md), [Полис](../../u7-dev/polis/getPolis.md) (внешний модуль)
- ← Включает: [Правка текстов](editTexts.md)
- ← Ведёт на экран: [Изменить](companyRecord.md#edit), [Описание компании](textList.md#description), [Слова о Голосе](textList.md#voicePath)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 1 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="edit"></a>Изменить `u7DevUi/reception/companyRecord/edit` | Новый текст одним сообщением; люди видят его сразу. | input: { text: string } | → Вызывает UC: [Изменить запись о компании](../../u7-dev/company/editRecord.md)<br>→ Ведёт на экран: [Запись о компании](companyRecord.md) |

## Свойства

- `examples`: description, empty, closed, emptyClosed, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `part` | "description" \| "voicePath" | да | Запись о компании |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `part` | "description" \| "voicePath" | да | Запись о компании |
| `readable` | boolean | да | Прочитана ли компания; нет — open-polis молчит |
| `text` | string | нет | Текст сейчас; нет — не записан или не прочитан |
| `canEdit` | boolean | да | Руководитель ли это |

### `notes`

```json
[{"name":"edited","label":"Готово, люди уже видят новый текст.","description":"Новый текст записан."},{"name":"same","label":"Так уже и записано.","description":"Новый текст не отличается от нынешнего."},{"name":"editUnknown","label":"Не знаю, записалось ли. Ниже — то, что записано сейчас. Нового текста там нет — подожди полминуты и открой страницу снова.","description":"open-polis не ответил: записан ли текст, неизвестно."}]
```
