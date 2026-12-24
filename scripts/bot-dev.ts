/**
 * `bun run bot:dev` — тестовый бот в dev-режиме: один аккаунт играет Сауле,
 * Нурлана и Нурболата (`/persona`). Токен — только тестового бота.
 */
import { ConsoleLogger } from 'dmg-core/app';
import { BotRunner } from '../runners/bot/src/bot-runner';
import { DevMode } from '../runners/bot/src/dev/dev-mode';

const logger = new ConsoleLogger();
const runner = new BotRunner({
  vars: process.env,
  out: (line) => console.log(line),
  err: (line) => console.error(line),
  logger,
  dev: (vars) => new DevMode(vars, logger),
});
process.once('SIGINT', () => runner.stop());
process.once('SIGTERM', () => runner.stop());
process.exitCode = await runner.run();
