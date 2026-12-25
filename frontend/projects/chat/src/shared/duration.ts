/** «40 мин», «2 ч», «1 ч 5 мин». */
export const duration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [
    ...(hours > 0 ? [`${hours} ч`] : []),
    ...(rest > 0 || hours === 0 ? [`${rest} мин`] : []),
  ].join(' ');
};
