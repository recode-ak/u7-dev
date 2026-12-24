/**
 * `bun run bot:live [reception | projects]` — скрипт панели живого прогона с
 * кейсом раздела (без имени — «Приёмная»): его вставляют во вкладку web
 * Telegram с открытым чатом тестового бота.
 */
import { liveWalk } from 'dmg-ui/tg-bot/live';
import { projectsCase } from '../runners/bot/src/dev/projects-case';
import { receptionCase } from '../runners/bot/src/dev/reception-case';

const CASES = new Map([
  ['reception', receptionCase],
  ['projects', projectsCase],
]);
const name = process.argv[2] ?? 'reception';
const found = CASES.get(name);
if (found === undefined) {
  throw new Error(`кейса «${name}» нет: ${[...CASES.keys()].join(', ')}`);
}
console.log(liveWalk(found));
