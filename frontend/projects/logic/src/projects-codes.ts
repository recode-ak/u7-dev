import {
  EditProjectScreenDef,
  NewProjectScreenDef,
  ProjectCardScreenDef,
  ProjectHistoryScreenDef,
  ProjectListScreenDef,
  ProjectsUiModuleDef,
  ProjectWorkScreenDef,
} from '@u7-dev/ui';
import { CodeLoader, CodeLoaders } from 'dmg-ui';
import type { ProjectsSource } from './shared/projects-source.types';
// gen:imports

/** Реестр кода раздела «Проекты»; чего платформа коду не передаёт, даёт раннер. */
export const projectsCodes = (source: ProjectsSource): CodeLoaders =>
  CodeLoaders.of(ProjectsUiModuleDef, [
    CodeLoader.screen(
      ProjectListScreenDef,
      async () =>
        new (await import('./shared/project-list.scode')).ProjectListScreenCode(
          source,
        ),
    ),
    CodeLoader.screen(
      ProjectCardScreenDef,
      async () =>
        new (await import('./shared/project-card.scode')).ProjectCardScreenCode(
          source,
        ),
    ),
    CodeLoader.screen(
      ProjectWorkScreenDef,
      async () =>
        new (
          await import('./see-projects/project-work.scode')
        ).ProjectWorkScreenCode(source),
    ),
    CodeLoader.screen(
      NewProjectScreenDef,
      async () =>
        new (
          await import('./run-projects/new-project.scode')
        ).NewProjectScreenCode(source),
    ),
    CodeLoader.screen(
      EditProjectScreenDef,
      async () =>
        new (
          await import('./run-projects/edit-project.scode')
        ).EditProjectScreenCode(source),
    ),
    CodeLoader.screen(
      ProjectHistoryScreenDef,
      async () =>
        new (
          await import('./see-projects/project-history.scode')
        ).ProjectHistoryScreenCode(source),
    ),
    // gen:codes
  ]);
