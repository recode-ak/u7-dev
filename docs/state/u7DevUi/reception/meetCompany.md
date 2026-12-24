<!-- dmg-core docs gen — не править -->

# Знакомство с компанией

Вид: Сторис (`story`) · id: `u7DevUi/reception/meetCompany`

Человек узнаёт, что это за компания, как она работает и как написать руководителю.

Код: `platform/ui/src/reception/meet-company/meet-company.story.ts`

## Вход

- Старт: [Старт](welcome.md)
- Вход приложения [Бот компании u7-dev](../../index.md#u7DevBot) (`start`) → [Старт](welcome.md)

## Переходы

- [О компании](aboutCompany.md) → [Руководитель](leader.md) (Руководитель)
- [Хочу заказать](haveTask.md) → [Как мы работаем](howWeWork.md) (Как мы работаем), [Руководитель](leader.md) (Руководитель)
- [Помощь](help.md) → [Руководитель](leader.md) (Руководитель)
- [Как мы работаем](howWeWork.md) → [Руководитель](leader.md) (Руководитель)
- [Приёмная](lobby.md) → [О компании](aboutCompany.md) (О компании), [Хочу заказать](haveTask.md) (Хочу заказать), [Как мы работаем](howWeWork.md) (Как мы работаем), [Руководитель](leader.md) (Руководитель), [Править тексты](textList.md) (Править тексты), [Работать у нас](workWithUs.md) (Работать у нас)
- [Старт](welcome.md) → [Проекты](../projects/projectList.md) (Проекты), [Помощь](help.md) (Помощь), [Приёмная](lobby.md) (Приёмная)
- [Работать у нас](workWithUs.md) → [О компании](aboutCompany.md) (О компании), [Руководитель](leader.md) (Руководитель)

## Связи

- → Включает: [О компании](aboutCompany.md), [Хочу заказать](haveTask.md), [Помощь](help.md), [Как мы работаем](howWeWork.md), [Руководитель](leader.md), [Приёмная](lobby.md), [Старт](welcome.md), [Работать у нас](workWithUs.md)
- → Ведёт в сторис: [Проекты компании](../projects/seeProjects.md), [Правка текстов](editTexts.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)

## Свойства

- `callers`: guest, user
- `goal`: чтобы понять, кто эти люди и можно ли к ним идти
