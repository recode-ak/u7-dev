import { U7DevAppDef } from '@u7-dev/domain';
import { UiSetDef } from 'dmg-ui';
import { ReportsUiModuleDef, TasksUiModuleDef } from 'open-polis/tasks-ui';
import { ProjectsUiModuleDef } from './projects/projects.ui-module';
import { ReceptionUiModuleDef } from './reception/reception.ui-module';

/** Набор UI компании: разделы поверх приложения `u7-dev`. */
export const U7DevUiSetDef = UiSetDef.define({
  name: 'u7DevUi',
  label: 'UI u7-dev',
  description: 'Разделы, с которыми человек встречается в канале компании.',
  app: U7DevAppDef,
  modules: [
    ReceptionUiModuleDef,
    ProjectsUiModuleDef,
    TasksUiModuleDef,
    ReportsUiModuleDef,
  ],
});
