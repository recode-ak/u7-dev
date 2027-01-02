import { StoryDef } from 'dmg-ui';
import { SeeProjectsStoryDef } from '../see-projects/see-projects.story';
import { ProjectCardScreenDef } from '../shared/project-card.screen';
// gen:imports

/** Проект открывают сразу, мимо «Дел»: так ведут задачи о его целях. */
export const OpenProjectStoryDef = StoryDef.define({
  name: 'openProject',
  label: 'Проект из задачи',
  description: 'Человек открывает проект, о цели которого его задача.',
  callers: ['user'],
  goal: 'чтобы, решая о цели, видеть весь проект и чего он ждёт',
  start: ProjectCardScreenDef,
  screens: [
    ProjectCardScreenDef,
    // gen:screens
  ],
  leads: () => [SeeProjectsStoryDef],
  outcomes: {},
});
