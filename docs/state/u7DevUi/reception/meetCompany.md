<!-- dmg-core docs gen — не править -->

# Знакомство с компанией

Вид: Сторис (`story`) · id: `u7DevUi/reception/meetCompany`

Человек узнаёт, что это за компания и что о нём записано, ничего не прося.

Код: `platform/ui/src/reception/meet-company/meet-company.story.ts`

## Вход

- Старт: [Старт](welcome.md)
- Вход приложения [Бот компании u7-dev](../../index.md#u7DevBot) (`start`) → [Старт](welcome.md)

## Переходы

- [Старт](welcome.md) → [Что о тебе записано](myRecord.md) (Что обо мне записано)

## Связи

- → Включает: [Что о тебе записано](myRecord.md), [Старт](welcome.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)

## Свойства

- `callers`: guest, user
- `goal`: чтобы понять, кто эти люди и можно ли к ним идти
