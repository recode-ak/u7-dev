<!-- dmg-core docs gen — не править -->

# Тексты компании

Вид: UC (`useCase`) · id: `u7-dev/company/getCompanyTexts` · открыт человеку

Что компания говорит о себе в «Приёмной». Личное прежнего руководителя не отдаёт; open-polis молчит — отдаёт последнее записанное.

Код: `platform/domain/src/company/company/uc/get-company-texts.uc.ts`, `backend/company/src/company/uc/get-company-texts.uc.ts`

## Связи

- → Вызывает UC: [Компания](../polis/getPolis.md) (внешний модуль)
- → Работает с агрегатом: [Компания](company.md)
- ← Читает UC: [Хочу заказать](../../u7DevUi/reception/haveTask.md), [Как мы работаем](../../u7DevUi/reception/howWeWork.md), [Руководитель](../../u7DevUi/reception/leader.md), [Обсудить заказ](../../u7DevUi/reception/orderContact.md), [Править тексты](../../u7DevUi/reception/textList.md), [Текст](../../u7DevUi/reception/textPart.md), [Обсудить работу](../../u7DevUi/reception/workContact.md), [Работать у нас](../../u7DevUi/reception/workWithUs.md)

## Свойства

- `type`: query
- `callers`: guest, user, system
- `policy`: без ограничений

### `input`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `companyId` | string (uuid) | да | Идентификатор сущности |

### `output`

| Поле | Тип | Обязательное | Описание | Метка |
|---|---|---|---|---|
| `invitation` | string | нет | Приглашение руководителя; нет — нынешний руководитель не заполнил | чувствительное |
| `phone` | string | нет | Телефон руководителя; нет — нынешний руководитель не заполнил | чувствительное |
| `replyTime` | string | нет | Как скоро отвечает руководитель; нет — нынешний руководитель не заполнил | чувствительное |
| `order` | string | да | Текст | чувствительное |
| `work` | string | да | Текст | чувствительное |
| `howWeWork` | string | да | Текст | чувствительное |
| `restorable` | "invitation" \| "phone" \| "replyTime" \| "order" \| "work" \| "howWeWork"[] | да | Части, у которых есть прежний текст |  |
| `canEdit` | boolean | да | Может ли вызывающий править тексты |  |
