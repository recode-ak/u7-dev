import { StoryDef } from 'dmg-ui';
import { MyRecordScreenDef } from './my-record.screen';
import { WelcomeScreenDef } from './welcome.screen';
// gen:imports

/**
 * Знакомство с компанией. Гость — тот, кого не удалось узнать: ему — компания
 * без своей записи. Исходов нет: человек читает и уходит, когда захочет.
 */
export const MeetCompanyStoryDef = StoryDef.define({
  name: 'meetCompany',
  label: 'Знакомство с компанией',
  description:
    'Человек узнаёт, что это за компания и что о нём записано, ничего не прося.',
  callers: ['guest', 'user'],
  goal: 'чтобы понять, кто эти люди и можно ли к ним идти',
  start: WelcomeScreenDef,
  screens: [
    WelcomeScreenDef,
    MyRecordScreenDef,
    // gen:screens
  ],
  outcomes: {},
});
