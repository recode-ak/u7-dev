#!/usr/bin/env bun
/**
 * Точка входа бота: `process` — только здесь (ARC-09).
 *
 *   APP_DATA_DIR=data BOT_TOKEN=… bun runners/bot/src/main.ts
 */

import { BotRunner } from './bot-runner';

const runner = new BotRunner({
  vars: process.env,
  out: (line) => console.log(line),
  err: (line) => console.error(line),
});
process.once('SIGINT', () => runner.stop());
process.once('SIGTERM', () => runner.stop());
process.exitCode = await runner.run();
