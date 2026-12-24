import { CoreErrors, type DomainError, type Result } from 'dmg-core';
import type { ProjectsSource } from './projects-source.types';

/**
 * Ответ open-polis; отказ — `undefined`: экран скажет, что сейчас не
 * открывается. Молчание сервиса записал транспорт, любой другой отказ —
 * ошибка: неверный uuid в настройке или разошедшийся договор.
 */
export const answered = <T>(
  { logger }: ProjectsSource,
  what: string,
  found: Result<T, DomainError>,
): T | undefined => {
  if (found.ok) return found.value;
  const { code } = found.error;
  if (code !== CoreErrors.SERVICE_UNAVAILABLE.code) {
    logger.error('projects', `${what}: не прочитано`, { code });
  }
  return undefined;
};
