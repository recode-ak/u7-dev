/**
 * `bun run bot:live` — скрипт панели живого прогона с кейсом «Приёмной»: его
 * вставляют во вкладку web Telegram с открытым чатом тестового бота.
 */
import { liveWalk } from 'dmg-ui/tg-bot/live';
import { receptionCase } from '../runners/bot/src/dev/reception-case';

console.log(liveWalk(receptionCase));
