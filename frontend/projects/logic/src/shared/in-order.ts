/** Открытые сверху, внутри — в порядке заведения: так и список, и листание. */
export const inOrder = <P extends { readonly state: string }>(
  projects: readonly P[],
): readonly P[] => [
  ...projects.filter(({ state }) => state === 'open'),
  ...projects.filter(({ state }) => state !== 'open'),
];
