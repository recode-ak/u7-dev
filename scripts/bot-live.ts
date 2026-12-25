/**
 * `bun run bot:live [reception | projects | stages | all]` — скрипт панели живого прогона с
 * кейсом раздела (без имени — «Приёмная»): его вставляют во вкладку web
 * Telegram с открытым чатом тестового бота.
 */

import { liveWalk } from 'dmg-ui/tg-bot/live';
import type { ChatCase } from 'dmg-ui/tg-bot/testing';
import { projectsCase } from '../runners/bot/src/dev/projects-case';
import { receptionCase } from '../runners/bot/src/dev/reception-case';
import { stagesCase } from '../runners/bot/src/dev/stages-case';

const CASES = new Map<string, ChatCase>([
  ['reception', receptionCase],
  ['projects', projectsCase],
  ['stages', stagesCase],
  [
    'all',
    {
      title: 'Приёмная и Проекты',
      version: receptionCase.version * 100 + projectsCase.version,
      steps: [...receptionCase.steps, ...projectsCase.steps],
    },
  ],
]);
const name = process.argv[2] ?? 'reception';
const found = CASES.get(name);
if (found === undefined) {
  throw new Error(`кейса «${name}» нет: ${[...CASES.keys()].join(', ')}`);
}
console.log(liveWalk(found));
