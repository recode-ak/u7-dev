import { refusalCode } from '@u7-dev/kernel';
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
  if (found.error.code !== CoreErrors.SERVICE_UNAVAILABLE.code) {
    logger.error('projects', `${what}: не прочитано`, {
      code: refusalCode(found.error),
    });
  }
  return undefined;
};
