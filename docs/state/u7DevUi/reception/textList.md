<!-- dmg-core docs gen — не править -->

# Править тексты

Вид: Экран (`screen`) · id: `u7DevUi/reception/textList`

Руководитель выбирает, что поменять в «Приёмной».

Код: `platform/ui/src/reception/edit-texts/text-list.screen.ts`, `frontend/reception/logic/src/edit-texts/text-list.scode.ts`, `frontend/reception/chat/src/edit-texts/text-list.view.ts`

## Связи

- → Читает UC: [Тексты компании](../../u7-dev/company/getCompanyTexts.md)
- ← Включает: [Правка текстов](editTexts.md)
- ← Ведёт на экран: [Править тексты](lobby.md#editTexts)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 6 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="howWeWork"></a>Как мы работаем `u7DevUi/reception/textList/howWeWork` | Текст о работе частями и оплате. |  | → Ведёт на экран: [Текст](textPart.md) |
| <a id="invitation"></a>Приглашение `u7DevUi/reception/textList/invitation` | Личное приглашение на странице «Руководитель». |  | → Ведёт на экран: [Текст](textPart.md) |
| <a id="order"></a>Хочу заказать `u7DevUi/reception/textList/order` | Текст страницы для заказчика. |  | → Ведёт на экран: [Текст](textPart.md) |
| <a id="phone"></a>Телефон `u7DevUi/reception/textList/phone` | Номер на страницах «Руководитель» и «Хочу заказать». |  | → Ведёт на экран: [Текст](textPart.md) |
| <a id="replyTime"></a>Срок ответа `u7DevUi/reception/textList/replyTime` | Как скоро отвечает руководитель. |  | → Ведёт на экран: [Текст](textPart.md) |
| <a id="work"></a>Работать у нас `u7DevUi/reception/textList/work` | Текст страницы для того, кто ищет работу. |  | → Ведёт на экран: [Текст](textPart.md) |

## Свойства

- `examples`: leaderEdits, notLeader

### `params`

_Полей нет._

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `canEdit` | boolean | да | Руководитель ли это: нет — менять нечего |
