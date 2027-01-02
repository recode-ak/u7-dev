import * as v from 'valibot';

/** В каком порядке проекты стоят в списке. */
export const ProjectOrder = v.pipe(
  v.picklist(['priority', 'since', 'due']),
  v.description('По приоритету, в порядке заведения или по сроку'),
);

/** Настройки просмотра: едут в адресе, пока смотрят проекты. */
export const ProjectsPlace = {
  order: v.pipe(
    v.optional(ProjectOrder),
    v.description('Порядок проектов; нет — по приоритету'),
  ),
  closed: v.pipe(
    v.optional(v.boolean()),
    v.description('Показывать ли и закрытые проекты; нет — только открытые'),
  ),
};

/**
 * Те же настройки там, где у списка целей свои: едут мимо него, чтобы «Дела»
 * открылись такими, какими их оставили.
 */
export const ProjectsView = {
  projectsOrder: v.pipe(
    v.optional(ProjectOrder),
    v.description('Порядок проектов в «Делах»; нет — по приоритету'),
  ),
  projectsClosed: v.pipe(
    v.optional(v.boolean()),
    v.description('Видны ли в «Делах» закрытые проекты; нет — только открытые'),
  ),
};
