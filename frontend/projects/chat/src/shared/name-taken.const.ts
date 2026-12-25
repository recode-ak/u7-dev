import { ProjectErrors } from '@u7-dev/domain/projects/contract';

/** Имя занято — словами бота: и когда заводят, и когда меняют. */
export const NAME_TAKEN = {
  [ProjectErrors.NAME_TAKEN.code]:
    'Такое имя уже есть или было у другого проекта. Придумай другое.',
};
