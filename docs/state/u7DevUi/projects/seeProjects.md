<!-- dmg-core docs gen — не править -->

# Проекты компании

Вид: Сторис (`story`) · id: `u7DevUi/projects/seeProjects`

Человек смотрит проекты компании, их части и что сделано за неделю.

Код: `platform/ui/src/projects/see-projects/see-projects.story.ts`

## Вход

- Старт: [Проекты](projectList.md)
- Действие [Проекты](../reception/welcome.md#projects) на экране [Старт](../reception/welcome.md) → [Проекты](projectList.md)

## Переходы

- [Проект](projectCard.md) → [Что сделано](projectWork.md) (Что сделано)
- [Проекты](projectList.md) → [Проект](projectCard.md) (Открыть проект)
- [Что сделано](projectWork.md) → [Что сделано](projectWork.md) (За неделю, За вчера)

## Связи

- → Включает: [Проект](projectCard.md), [Проекты](projectList.md), [Что сделано](projectWork.md)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)
- ← Ведёт в сторис: [Знакомство с компанией](../reception/meetCompany.md)

## Свойства

- `callers`: guest, user
- `goal`: чтобы видеть, где проект, и никого об этом не расспрашивать
