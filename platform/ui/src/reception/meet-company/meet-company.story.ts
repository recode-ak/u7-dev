import { StoryDef } from 'dmg-ui';
import {
  RecordDoneStoryDef,
  ViewAuthoredTasksStoryDef,
  ViewMyTasksStoryDef,
} from 'open-polis/tasks-ui';
import { SeeProjectsStoryDef } from '../../projects/see-projects/see-projects.story';
import { EditTextsStoryDef } from '../edit-texts/edit-texts.story';
import { HaveTaskScreenDef } from '../shared/have-task.screen';
import { OrderContactScreenDef } from '../shared/order-contact.screen';
import { AboutCompanyScreenDef } from './about-company.screen';
import { HelpScreenDef } from './help.screen';
import { HowWeWorkScreenDef } from './how-we-work.screen';
import { LeaderScreenDef } from './leader.screen';
import { LobbyScreenDef } from './lobby.screen';
import { WelcomeScreenDef } from './welcome.screen';
import { WorkContactScreenDef } from './work-contact.screen';
import { WorkWithUsScreenDef } from './work-with-us.screen';
// gen:imports

/**
 * Знакомство с компанией. Гость — тот, кого не удалось узнать: ему — компания
 * без своей записи. Исходов нет: человек читает и уходит, когда захочет.
 */
export const MeetCompanyStoryDef = StoryDef.define({
  name: 'meetCompany',
  label: 'Знакомство с компанией',
  description:
    'Человек узнаёт, что это за компания, как она работает и как с ней связаться.',
  callers: ['guest', 'user'],
  goal: 'чтобы понять, кто эти люди и можно ли к ним идти',
  start: WelcomeScreenDef,
  screens: [
    WelcomeScreenDef,
    LobbyScreenDef,
    AboutCompanyScreenDef,
    HaveTaskScreenDef,
    WorkWithUsScreenDef,
    HowWeWorkScreenDef,
    LeaderScreenDef,
    OrderContactScreenDef,
    WorkContactScreenDef,
    HelpScreenDef,
    // gen:screens
  ],
  leads: () => [
    EditTextsStoryDef,
    SeeProjectsStoryDef,
    ViewMyTasksStoryDef,
    ViewAuthoredTasksStoryDef,
    RecordDoneStoryDef,
  ],
  outcomes: {},
});
