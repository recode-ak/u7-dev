import { expect, it } from 'bun:test';
import { join } from 'node:path';
import { useTempDir } from 'dmg-core/testing';

// Точка входа целиком: процесс без токена. Токена нет — в Telegram не ходит.

const dir = useTempDir('bot-main-');

it('BOT_TOKEN не задан — одна строка с именем переменной, код 3', () => {
  const proc = Bun.spawnSync(['bun', join(import.meta.dir, 'main.ts')], {
    env: { ...process.env, APP_DATA_DIR: dir().path, BOT_TOKEN: '' },
  });

  expect(proc.exitCode).toBe(3);
  expect(proc.stderr.toString()).toBe('BOT_TOKEN: не задан токен бота\n');
  expect(proc.stdout.toString()).toBe('');
}, 30_000);
