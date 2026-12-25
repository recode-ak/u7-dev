import * as v from 'valibot';

/** В каком порядке листают проекты и показывают список. */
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
    v.description('Листать ли и закрытые проекты; нет — только открытые'),
  ),
};
