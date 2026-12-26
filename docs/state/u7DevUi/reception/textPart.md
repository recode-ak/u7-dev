<!-- dmg-core docs gen — не править -->

# Текст

Вид: Экран (`screen`) · id: `u7DevUi/reception/textPart`

Руководитель смотрит текст, меняет его или возвращает прежний.

Код: `platform/ui/src/reception/edit-texts/text-part.screen.ts`, `frontend/reception/logic/src/edit-texts/text-part.scode.ts`, `frontend/reception/chat/src/edit-texts/text-part.view.ts`

## Связи

- → Читает UC: [Тексты компании](../../u7-dev/company/getCompanyTexts.md)
- ← Включает: [Правка текстов](editTexts.md)
- ← Ведёт на экран: [Как мы работаем](textList.md#howWeWork), [Руководитель](textList.md#invitation), [Хочу заказать](textList.md#order), [Обсудить заказ](textList.md#orderContact), [Работать у нас](textList.md#work), [Обсудить работу](textList.md#workContact), [Изменить](textPart.md#edit), [Вернуть прежний](textPart.md#restore)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 2 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="edit"></a>Изменить `u7DevUi/reception/textPart/edit` | Новый текст одним сообщением; люди видят его сразу. | input: { text: string } | → Вызывает UC: [Изменить текст](../../u7-dev/company/editText.md)<br>→ Ведёт на экран: [Текст](textPart.md) |
| <a id="restore"></a>Вернуть прежний `u7DevUi/reception/textPart/restore` | Меняет текст и прежний местами. |  | → Вызывает UC: [Вернуть прежний текст](../../u7-dev/company/restoreText.md)<br>→ Ведёт на экран: [Текст](textPart.md) |

## Свойства

- `examples`: page, starting, empty, unreachable, closed

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `part` | "invitation" \| "order" \| "orderContact" \| "work" \| "workContact" \| "howWeWork" | да | Часть «Приёмной» |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `part` | "invitation" \| "order" \| "orderContact" \| "work" \| "workContact" \| "howWeWork" | да | Часть «Приёмной» |
| `text` | string | нет | Текст, как его видят люди; нет — не заполнен |
| `nickBelow` | boolean | да | Ставит ли бот под этим текстом ник руководителя сам |
| `unreachable` | boolean | да | Свой текст контактов, а в нём ни ника, ни телефона, ни ссылки |
| `restorable` | boolean | да | Есть ли прежний текст |
| `canEdit` | boolean | да | Руководитель ли это |

### `notes`

```json
[{"name":"edited","label":"Готово, люди уже видят новый текст.","description":"Новый текст записан."},{"name":"restored","label":"Готово, вернул как было.","description":"Прежний текст снова на месте."}]
```
