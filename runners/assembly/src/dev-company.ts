import { OUR_APP } from '@u7-dev/domain/company/contract';
import { company } from 'open-polis/connect';

/** Выдуманные: настоящих uuid людей и компании в коде нет. */
const POLIS_ID = 'bdbc5bb8-0c23-45cf-b998-b0407465d224';
const LEADER_ID = '420a6266-4724-486c-a750-a7cade1aa05d';

/**
 * u7-dev для разработки без сервиса open-polis. Имя, описание
 * и слова о голосе — владельца (agora R-105, R-117).
 */
export const devCompany = (polisId = POLIS_ID) =>
  company({
    polisId,
    ownerApp: OUR_APP,
    name: 'u7-dev',
    description: `Мы делаем приложения в Уральске, в первую очередь для местных компаний и города.

Стремимся выстроить доверительные отношения и с заказчиками, и с сотрудниками. Наше кредо: «Качество за разумные деньги».`,
    voicePath:
      'Как работает компания, решает не только руководитель: у сотрудников есть Голос — право влиять на решения.\n\nТак что какой станет компания, зависит и от тебя. Ждём тех, кто думает своей головой и берётся за дело сам.',
    leader: { personId: LEADER_ID, name: 'Нурболат' },
  });
